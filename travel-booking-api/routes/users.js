const express = require('express');
const router = express.Router();
const User = require('../models/User');

function isValidUserData(body) {
  const { name, email } = body;

  return (
    typeof name === 'string' &&
    name.trim() !== '' &&
    typeof email === 'string' &&
    email.trim() !== ''
  );
}

/**
 * @swagger
 * /users:
 *   get:
 *     summary: Get all users
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: List of users
 *       500:
 *         description: Server error
 */
router.get('/', async (req, res, next) => {
  try {
    const users = await User.find();
    res.status(200).json(users);
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /users/{id}:
 *   get:
 *     summary: Get a user by ID
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User object
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.get('/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      const error = new Error('User not found');
      error.customStatus = 404;
      return next(error);
    }

    res.status(200).json(user);
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /users:
 *   post:
 *     summary: Create a new user
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *             properties:
 *               name:
 *                 type: string
 *                 example: Gilda Smith
 *               email:
 *                 type: string
 *                 example: gilda@example.com
 *     responses:
 *       201:
 *         description: Created user
 *       400:
 *         description: Validation error
 *       500:
 *         description: Server error
 */
router.post('/', async (req, res, next) => {
  try {
    if (!isValidUserData(req.body)) {
      return res.status(400).json({
        error: 'name and email are required',
      });
    }

    const user = new User({
      name: req.body.name.trim(),
      email: req.body.email.trim(),
    });

    await user.save();

    res.status(201).json(user);
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /users/{id}:
 *   put:
 *     summary: Update a user by ID
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *             properties:
 *               name:
 *                 type: string
 *                 example: Updated User
 *               email:
 *                 type: string
 *                 example: updated@example.com
 *     responses:
 *       200:
 *         description: Updated user
 *       400:
 *         description: Validation error
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.put('/:id', async (req, res, next) => {
  try {
    if (!isValidUserData(req.body)) {
      return res.status(400).json({
        error: 'name and email are required',
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        name: req.body.name.trim(),
        email: req.body.email.trim(),
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!user) {
      const error = new Error('User not found');
      error.customStatus = 404;
      return next(error);
    }

    res.status(200).json(user);
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /users/{id}:
 *   delete:
 *     summary: Delete a user by ID
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User deleted
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      const error = new Error('User not found');
      error.customStatus = 404;
      return next(error);
    }

    res.status(200).json({
      message: 'User deleted',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;