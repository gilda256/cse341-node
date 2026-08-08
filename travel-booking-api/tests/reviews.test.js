jest.mock('../models/Review', () => ({
  find: jest.fn(),
  findById: jest.fn(),
}));

const request = require('supertest');
const Review = require('../models/Review');
const app = require('../server');

describe('GET /reviews', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return all reviews', async () => {
    const mockReviews = [
      {
        _id: '1',
        destinationId: 'd1',
        userId: 'u1',
        rating: 5,
        comment: 'Great place',
      },
      {
        _id: '2',
        destinationId: 'd2',
        userId: 'u2',
        rating: 4,
        comment: 'Nice trip',
      },
    ];

    Review.find.mockResolvedValue(mockReviews);

    const res = await request(app).get('/reviews');

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(mockReviews);
    expect(Review.find).toHaveBeenCalledTimes(1);
  });

  it('should return one review by id', async () => {
    const mockReview = {
      _id: '1',
      destinationId: 'd1',
      userId: 'u1',
      rating: 5,
      comment: 'Great place',
    };

    Review.findById.mockResolvedValue(mockReview);

    const res = await request(app).get('/reviews/1');

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(mockReview);
    expect(Review.findById).toHaveBeenCalledWith('1');
  });
});