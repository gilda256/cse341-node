jest.mock('../models/Destination', () => ({
  find: jest.fn(),
  findById: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  findByIdAndDelete: jest.fn(),
}));

const request = require('supertest');
const Destination = require('../models/Destination');
const app = require('../server');

describe('GET /destinations', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return all destinations', async () => {
    const mockDestinations = [
      {
        _id: '1',
        name: 'Paris',
        country: 'France',
        city: 'Paris',
        basePricePerNight: 120,
      },
      {
        _id: '2',
        name: 'Tokyo',
        country: 'Japan',
        city: 'Tokyo',
        basePricePerNight: 150,
      },
    ];

    Destination.find.mockResolvedValue(mockDestinations);

    const res = await request(app).get('/destinations');

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(mockDestinations);
    expect(Destination.find).toHaveBeenCalledTimes(1);
  });

  it('should reject creating a destination without authentication', async () => {
    const res = await request(app)
      .post('/destinations')
      .send({
        name: 'Paris',
        country: 'France',
        city: 'Paris',
        basePricePerNight: 120,
      });

    expect(res.statusCode).toBe(401);
    expect(res.body).toEqual({
      error: 'Authentication required',
    });
  });

  it('should return one destination by id', async () => {
    const mockDestination = {
      _id: '1',
      name: 'Paris',
      country: 'France',
      city: 'Paris',
      basePricePerNight: 120,
    };

    Destination.findById.mockResolvedValue(mockDestination);

    const res = await request(app).get('/destinations/1');

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(mockDestination);
    expect(Destination.findById).toHaveBeenCalledWith('1');
  });
});