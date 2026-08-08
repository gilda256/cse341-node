jest.mock('../models/Booking', () => ({
  find: jest.fn(),
  findById: jest.fn(),
}));

const request = require('supertest');
const Booking = require('../models/Booking');
const app = require('../server');

describe('GET /bookings', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return all bookings', async () => {
    const mockBookings = [
      { _id: '1', userId: 'u1', destinationId: 'd1' },
      { _id: '2', userId: 'u2', destinationId: 'd2' },
    ];

    Booking.find.mockReturnValue({
      populate: jest.fn().mockResolvedValue(mockBookings),
    });

    const res = await request(app).get('/bookings');

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(mockBookings);
    expect(Booking.find).toHaveBeenCalledTimes(1);
  });

  it('should return one booking by id', async () => {
    const mockBooking = {
      _id: '1',
      userId: 'u1',
      destinationId: 'd1',
    };

    Booking.findById.mockReturnValue({
      populate: jest.fn().mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockBooking),
      }),
    });

    const res = await request(app).get('/bookings/1');

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(mockBooking);
    expect(Booking.findById).toHaveBeenCalledWith('1');
  });

  it('should reject creating a booking without authentication', async () => {
    const res = await request(app)
      .post('/bookings')
      .send({
        userId: 'user-id',
        destinationId: 'destination-id',
        startDate: '2026-08-10',
        endDate: '2026-08-15',
        guestsCount: 2,
        totalPrice: 500,
        status: 'pending',
      });

    expect(res.statusCode).toBe(401);
    expect(res.body).toEqual({
      error: 'Authentication required',
    });
  });
});