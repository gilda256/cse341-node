const requireAuth = require('../middlewares/requireAuth');
const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');

function isValidBookingData(body) {
  const {
    userId,
    destinationId,
    startDate,
    endDate,
    guestsCount,
    totalPrice,
    status,
  } = body;

  const parsedStartDate = new Date(startDate);
  const parsedEndDate = new Date(endDate);

  const validDates =
    typeof startDate === 'string' &&
    typeof endDate === 'string' &&
    !Number.isNaN(parsedStartDate.getTime()) &&
    !Number.isNaN(parsedEndDate.getTime()) &&
    parsedEndDate >= parsedStartDate;

  return (
    typeof userId === 'string' &&
    userId.trim() !== '' &&
    typeof destinationId === 'string' &&
    destinationId.trim() !== '' &&
    validDates &&
    Number.isInteger(guestsCount) &&
    guestsCount >= 1 &&
    typeof totalPrice === 'number' &&
    Number.isFinite(totalPrice) &&
    totalPrice >= 0 &&
    ['pending', 'confirmed', 'cancelled'].includes(status)
  );
}

/**
 * @swagger
 * /bookings:
 *   get:
 *     summary: Get all bookings
 *     tags: [Bookings]
 *     responses:
 *       200:
 *         description: List of bookings
 *       500:
 *         description: Server error
 */
router.get('/', async (req, res, next) => {
  try {
    const bookings = await Booking.find().populate(
      'userId destinationId'
    );

    res.status(200).json(bookings);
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
 *       500:
 *         description: Server error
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

    res.status(200).json(booking);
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
 *                 example: 64b7f5e8c12a4d0087654321
 *               destinationId:
 *                 type: string
 *                 example: 64b7f5e8c12a4d0012345678
 *               startDate:
 *                 type: string
 *                 format: date-time
 *                 example: 2026-08-15T10:00:00.000Z
 *               endDate:
 *                 type: string
 *                 format: date-time
 *                 example: 2026-08-20T10:00:00.000Z
 *               guestsCount:
 *                 type: integer
 *                 minimum: 1
 *                 example: 2
 *               totalPrice:
 *                 type: number
 *                 minimum: 0
 *                 example: 750
 *               status:
 *                 type: string
 *                 enum: [pending, confirmed, cancelled]
 *                 example: pending
 *     responses:
 *       201:
 *         description: Created booking
 *       400:
 *         description: Validation error
 *       401:
 *         description: Authentication required
 *       500:
 *         description: Server error
 */
router.post('/', requireAuth, async (req, res, next) => {
  try {
    if (!isValidBookingData(req.body)) {
      return res.status(400).json({
        error:
          'userId, destinationId, valid dates, guestsCount, totalPrice, and valid status are required',
      });
    }

    const booking = new Booking({
      userId: req.body.userId.trim(),
      destinationId: req.body.destinationId.trim(),
      startDate: req.body.startDate,
      endDate: req.body.endDate,
      guestsCount: req.body.guestsCount,
      totalPrice: req.body.totalPrice,
      status: req.body.status,
    });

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
 *                 example: 64b7f5e8c12a4d0087654321
 *               destinationId:
 *                 type: string
 *                 example: 64b7f5e8c12a4d0012345678
 *               startDate:
 *                 type: string
 *                 format: date-time
 *                 example: 2026-08-15T10:00:00.000Z
 *               endDate:
 *                 type: string
 *                 format: date-time
 *                 example: 2026-08-20T10:00:00.000Z
 *               guestsCount:
 *                 type: integer
 *                 minimum: 1
 *                 example: 2
 *               totalPrice:
 *                 type: number
 *                 minimum: 0
 *                 example: 750
 *               status:
 *                 type: string
 *                 enum: [pending, confirmed, cancelled]
 *                 example: confirmed
 *     responses:
 *       200:
 *         description: Updated booking
 *       400:
 *         description: Validation error
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Booking not found
 *       500:
 *         description: Server error
 */
router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!isValidBookingData(req.body)) {
      return res.status(400).json({
        error:
          'userId, destinationId, valid dates, guestsCount, totalPrice, and valid status are required',
      });
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      {
        userId: req.body.userId.trim(),
        destinationId: req.body.destinationId.trim(),
        startDate: req.body.startDate,
        endDate: req.body.endDate,
        guestsCount: req.body.guestsCount,
        totalPrice: req.body.totalPrice,
        status: req.body.status,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!booking) {
      const error = new Error('Booking not found');
      error.customStatus = 404;
      return next(error);
    }

    res.status(200).json(booking);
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
 *       500:
 *         description: Server error
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);

    if (!booking) {
      const error = new Error('Booking not found');
      error.customStatus = 404;
      return next(error);
    }

    res.status(200).json({
      message: 'Booking deleted',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;