const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger/swagger');
const errorHandler = require('./middlewares/errorHandler');

const destinationsRouter = require('./routes/destinations');
const bookingsRouter = require('./routes/bookings');
const usersRouter = require('./routes/users');

require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Swagger
app.use('/api-docs', ...swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
app.use('/destinations', destinationsRouter);
app.use('/bookings', bookingsRouter);
app.use('/users', usersRouter); 

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Error handler
app.use(errorHandler);

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
  });