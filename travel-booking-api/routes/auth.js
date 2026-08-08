const express = require('express');
const passport = require('../config/passport');

const router = express.Router();

/**
 * @swagger
 * /auth/login:
 *   get:
 *     summary: Login with Google OAuth
 *     tags: [Auth]
 *     responses:
 *       302:
 *         description: Redirects to Google login
 */
router.get(
  '/login',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
  })
);

/**
 * @swagger
 * /auth/callback:
 *   get:
 *     summary: Google OAuth callback
 *     tags: [Auth]
 *     responses:
 *       302:
 *         description: Redirects after successful login
 */
router.get(
  '/callback',
  passport.authenticate('google', {
    failureRedirect: '/auth/login',
  }),
  (req, res) => {
    res.redirect('/auth/me');
  }
);

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Get the currently authenticated user
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Authenticated user
 *       401:
 *         description: User is not authenticated
 */
router.get('/me', (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({
      error: 'Authentication required',
    });
  }

  res.json(req.user);
});

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Log out the current user
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Successfully logged out
 */
router.post('/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }

    req.session.destroy((sessionError) => {
      if (sessionError) {
        return next(sessionError);
      }

      res.json({
        message: 'Logged out successfully',
      });
    });
  });
});

module.exports = router;