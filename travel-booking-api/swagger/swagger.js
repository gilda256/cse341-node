const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Travel Booking API',
      version: '1.0.0',
      description: 'API for managing destinations and bookings',
    },
    servers: [
      {
        url: 'https://travel-booking-api-khex.onrender.com',
        description: 'Production server',
      },
    ],
  },
  apis: ['./routes/*.js'],
};

const openapiSpecification = swaggerJsdoc(options);

module.exports = openapiSpecification;