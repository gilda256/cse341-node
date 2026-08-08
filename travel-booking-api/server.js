const express = require('express');

require('dotenv').config();

const mongoose = require('mongoose');
const cors = require('cors');

const session = require('express-session');

const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger/swagger');
const errorHandler = require('./middlewares/errorHandler');

const passport = require('./config/passport');

const destinationsRouter = require('./routes/destinations');
const bookingsRouter = require('./routes/bookings');
const usersRouter = require('./routes/users');
const reviewsRouter = require('./routes/reviews');

const authRouter = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false,
    },
  })
);

app.use(passport.initialize());
app.use(passport.session());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/auth', authRouter);
app.use('/destinations', destinationsRouter);
app.use('/bookings', bookingsRouter);
app.use('/users', usersRouter);
app.use('/reviews', reviewsRouter);


app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use(errorHandler);

if (require.main === module) {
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
}

module.exports = app;