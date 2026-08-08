const requireAuth = require('../middlewares/requireAuth');
const express = require('express');
const router = express.Router();
const Destination = require('../models/Destination');

/**
 * @swagger
 * /destinations:
 *   get:
 *     summary: Get all destinations
 *     tags: [Destinations]
 *     responses:
 *       200:
 *         description: List of destinations
 */
router.get('/', async (req, res, next) => {
  try {
    const destinations = await Destination.find();
    res.json(destinations);
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /destinations/{id}:
 *   get:
 *     summary: Get a destination by ID
 *     tags: [Destinations]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Destination object
 *       404:
 *         description: Destination not found
 */
router.get('/:id', async (req, res, next) => {
  try {
    const destination = await Destination.findById(req.params.id);
    if (!destination) {
      const error = new Error('Destination not found');
      error.customStatus = 404;
      return next(error);
    }
    res.json(destination);
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /destinations:
 *   post:
 *     summary: Create a new destination
 *     tags: [Destinations]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - country
 *               - city
 *               - basePricePerNight
 *             properties:
 *               name:
 *                 type: string
 *               country:
 *                 type: string
 *               city:
 *                 type: string
 *               description:
 *                 type: string
 *               basePricePerNight:
 *                 type: number
 *               ratingAverage:
 *                 type: number
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *               imageUrls:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Created destination
 *       400:
 *         description: Validation error
 */
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const destination = new Destination(req.body);
    await destination.save();
    res.status(201).json(destination);
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /destinations/{id}:
 *   put:
 *     summary: Update a destination by ID
 *     tags: [Destinations]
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
 *             properties:
 *               name:
 *                 type: string
 *               country:
 *                 type: string
 *               city:
 *                 type: string
 *               description:
 *                 type: string
 *               basePricePerNight:
 *                 type: number
 *               ratingAverage:
 *                 type: number
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *               imageUrls:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Updated destination
 *       400:
 *         description: Validation error
 *       404:
 *         description: Destination not found
 */
router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    const destination = await Destination.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!destination) {
      const error = new Error('Destination not found');
      error.customStatus = 404;
      return next(error);
    }
    res.json(destination);
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /destinations/{id}:
 *   delete:
 *     summary: Delete a destination by ID
 *     tags: [Destinations]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Destination deleted
 *       404:
 *         description: Destination not found
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const destination = await Destination.findByIdAndDelete(req.params.id);
    if (!destination) {
      const error = new Error('Destination not found');
      error.customStatus = 404;
      return next(error);
    }
    res.json({ message: 'Destination deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;