jest.mock('../models/User', () => ({
  find: jest.fn(),
  findById: jest.fn(),
}));

const request = require('supertest');
const User = require('../models/User');
const app = require('../server');

describe('GET /users', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return all users', async () => {
    const mockUsers = [
      { _id: '1', name: 'Alice', email: 'alice@test.com' },
      { _id: '2', name: 'Bob', email: 'bob@test.com' },
    ];

    User.find.mockResolvedValue(mockUsers);

    const res = await request(app).get('/users');

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(mockUsers);
    expect(User.find).toHaveBeenCalledTimes(1);
  });

  it('should return one user by id', async () => {
    const mockUser = { _id: '1', name: 'Alice', email: 'alice@test.com' };

    User.findById.mockResolvedValue(mockUser);

    const res = await request(app).get('/users/1');

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(mockUser);
    expect(User.findById).toHaveBeenCalledWith('1');
  });
});