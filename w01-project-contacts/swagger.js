const swaggerAutogen = require('swagger-autogen')();

const doc = {
  info: {
    title: 'Contacts API',
    description: 'API for managing contacts (GET, POST, PUT, DELETE)',
  },
  host: 'cse341-node-3oy6.onrender.com',
  schemes: ['https'],
  basePath: '/contacts',  
};

const outputFile = './swagger.json';
const endpointsFiles = ['./routes/contacts.js'];

swaggerAutogen(outputFile, endpointsFiles, doc);