const express = require('express');
require('dotenv').config();
const session = require('express-session');
const passport = require('passport');
const GitHubStrategy = require('passport-github2').Strategy;

const connectToDatabase = require('./data/database');

const coursesRoutes = require('./routes/courses');
const studentsRoutes = require('./routes/students');

const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger.json');

const app = express();


// Session & Passport setup

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'dev_secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      
    },
  })
);

app.use(passport.initialize());
app.use(passport.session());

app.use(express.json());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// GitHub OAuth strategy

passport.use(
  new GitHubStrategy(
    {
      clientID: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      callbackURL: '/auth/github/callback',
    },
    (accessToken, refreshToken, profile, done) => {
      
      return done(null, profile);
    }
  )
);

passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((obj, done) => {
  done(null, obj);
});


connectToDatabase();


// OAuth routes (login/logout)

app.get('/', (req, res) => {
  if (req.user) {
    res.send(`Hello from Courses & Students API — Logged in as ${req.user.username || req.user.displayName}`);
  } else {
    res.send('Hello from Courses & Students API — Not logged in');
  }
});


app.get(
  '/login',
  passport.authenticate('github', { scope: ['user:email'] })
);


app.get(
  '/auth/github/callback',
  passport.authenticate('github', { failureRedirect: '/' }),
  (req, res) => {
    
    res.redirect('/');
  }
);


app.get('/logout', (req, res, next) => {
  req.logout(err => {
    if (err) {
      return next(err);
    }
    req.session.destroy(() => {
      res.redirect('/');
    });
  });
});


// Middleware 

function isAuthenticated(req, res, next) {
  if (req.user) {
    return next();
  }
  return res.status(401).json({ error: 'You do not have access' });
}


app.use('/courses', isAuthenticated, coursesRoutes);
app.use('/students', isAuthenticated, studentsRoutes);


// Error handling

app.use((err, req, res, next) => {
  console.error(err);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    error: err.message || 'Internal Server Error',
  });
});


// Listen

const port = process.env.PORT || 8080;

app.listen(port, () => {
  console.log(`Node running on port ${port}`);
});