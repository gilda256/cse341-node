const requireAuth = require('../middlewares/requireAuth');
const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');

/**
 * @swagger
 * /bookings:
 *   get:
 *     summary: Get all bookings
 *     tags: [Bookings]
 *     responses:
 *       200:
 *         description: List of bookings
 */
router.get('/', async (req, res, next) => {
  try {
    const bookings = await Booking.find().populate('userId destinationId');
    res.json(bookings);
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /bookings/{id}:
 *   get:
 *     summary: Get a booking by ID
 *     tags: [Bookings]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Booking object
 *       404:
 *         description: Booking not found
 */
router.get('/:id', async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('userId')
      .populate('destinationId');
    if (!booking) {
      const error = new Error('Booking not found');
      error.customStatus = 404;
      return next(error);
    }
    res.json(booking);
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /bookings:
 *   post:
 *     summary: Create a new booking
 *     tags: [Bookings]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - destinationId
 *               - startDate
 *               - endDate
 *               - guestsCount
 *               - totalPrice
 *               - status
 *             properties:
 *               userId:
 *                 type: string
 *               destinationId:
 *                 type: string
 *               startDate:
 *                 type: string
 *                 format: date
 *               endDate:
 *                 type: string
 *                 format: date
 *               guestsCount:
 *                 type: number
 *               totalPrice:
 *                 type: number
 *               status:
 *                 type: string
 *                 enum: [pending, confirmed, cancelled]
 *     responses:
 *       201:
 *         description: Created booking
 *       400:
 *         description: Validation error
 */
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const booking = new Booking(req.body);
    await booking.save();
    res.status(201).json(booking);
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /bookings/{id}:
 *   put:
 *     summary: Update a booking by ID
 *     tags: [Bookings]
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
 *               startDate:
 *                 type: string
 *                 format: date
 *               endDate:
 *                 type: string
 *                 format: date
 *               guestsCount:
 *                 type: number
 *               totalPrice:
 *                 type: number
 *               status:
 *                 type: string
 *                 enum: [pending, confirmed, cancelled]
 *     responses:
 *       200:
 *         description: Updated booking
 *       400:
 *         description: Validation error
 *       404:
 *         description: Booking not found
 */
router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!booking) {
      const error = new Error('Booking not found');
      error.customStatus = 404;
      return next(error);
    }
    res.json(booking);
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /bookings/{id}:
 *   delete:
 *     summary: Delete a booking by ID
 *     tags: [Bookings]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Booking deleted
 *       404:
 *         description: Booking not found
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) {
      const error = new Error('Booking not found');
      error.customStatus = 404;
      return next(error);
    }
    res.json({ message: 'Booking deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;