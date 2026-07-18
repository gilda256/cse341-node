const swaggerAutogen = require('swagger-autogen')();

const doc = {
  info: {
    title: 'Courses & Students API',
    description: 'API for managing courses and students (GET, POST, PUT, DELETE)'
  },
  host: 'localhost:8080',
  schemes: ['http']
};

const outputFile = './swagger.json';
const endpointsFiles = ['./app.js'];

swaggerAutogen(outputFile, endpointsFiles, doc);