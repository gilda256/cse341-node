const express = require('express');
const connectToDatabase = require('./data/database');

const coursesRoutes = require('./routes/courses');
const studentsRoutes = require('./routes/students');

const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger.json');

const app = express();

app.use(express.json());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

connectToDatabase();


app.use('/courses', coursesRoutes);
app.use('/students', studentsRoutes);


app.get('/', (req, res) => {
  res.send('Hello World from Courses & Students API');
});


app.use((err, req, res, next) => {
  console.error(err);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    error: err.message || 'Internal Server Error',
  });
});

const port = process.env.PORT || 8080;

app.listen(port, () => {
  console.log(`Node running on port ${port}`);
});