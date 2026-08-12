const express = require('express');
const router = express.Router();
const Review = require('../models/Review');

function isValidPostReviewData(body) {
  const {
    destinationId,
    userId,
    rating,
    comment,
  } = body;

  return (
    typeof destinationId === 'string' &&
    destinationId.trim() !== '' &&
    typeof userId === 'string' &&
    userId.trim() !== '' &&
    typeof rating === 'number' &&
    rating >= 1 &&
    rating <= 5 &&
    typeof comment === 'string' &&
    comment.trim() !== '' &&
    comment.length <= 1000
  );
}

function isValidPutReviewData(body) {
  const { rating, comment } = body;

  return (
    typeof rating === 'number' &&
    rating >= 1 &&
    rating <= 5 &&
    typeof comment === 'string' &&
    comment.trim() !== '' &&
    comment.length <= 1000
  );
}

/**
 * @swagger
 * /reviews:
 *   get:
 *     summary: Get all reviews
 *     tags: [Reviews]
 *     responses:
 *       200:
 *         description: List of reviews
 *       500:
 *         description: Server error
 */
router.get('/', async (req, res, next) => {
  try {
    const reviews = await Review.find();
    res.status(200).json(reviews);
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /reviews/{id}:
 *   get:
 *     summary: Get a review by ID
 *     tags: [Reviews]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Review object
 *       404:
 *         description: Review not found
 *       500:
 *         description: Server error
 */
router.get('/:id', async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      const error = new Error('Review not found');
      error.customStatus = 404;
      return next(error);
    }

    res.status(200).json(review);
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /reviews:
 *   post:
 *     summary: Create a new review
 *     tags: [Reviews]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - destinationId
 *               - userId
 *               - rating
 *               - comment
 *             properties:
 *               destinationId:
 *                 type: string
 *                 example: 64b7f5e8c12a4d0012345678
 *               userId:
 *                 type: string
 *                 example: 64b7f5e8c12a4d0087654321
 *               rating:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 5
 *                 example: 5
 *               comment:
 *                 type: string
 *                 maxLength: 1000
 *                 example: Excellent destination!
 *     responses:
 *       201:
 *         description: Review created
 *       400:
 *         description: Validation error
 *       500:
 *         description: Server error
 */
router.post('/', async (req, res, next) => {
  try {
    if (!isValidPostReviewData(req.body)) {
      return res.status(400).json({
        error:
          'destinationId, userId, rating between 1 and 5, and comment are required',
      });
    }

    const review = new Review({
      destinationId: req.body.destinationId.trim(),
      userId: req.body.userId.trim(),
      rating: req.body.rating,
      comment: req.body.comment.trim(),
    });

    await review.save();

    res.status(201).json(review);
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /reviews/{id}:
 *   put:
 *     summary: Update a review by ID
 *     tags: [Reviews]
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
 *               - rating
 *               - comment
 *             properties:
 *               rating:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 5
 *                 example: 5
 *               comment:
 *                 type: string
 *                 maxLength: 1000
 *                 example: Updated review comment
 *     responses:
 *       200:
 *         description: Updated review
 *       400:
 *         description: Validation error
 *       404:
 *         description: Review not found
 *       500:
 *         description: Server error
 */
router.put('/:id', async (req, res, next) => {
  try {
    if (!isValidPutReviewData(req.body)) {
      return res.status(400).json({
        error: 'rating between 1 and 5 and comment are required',
      });
    }

    const review = await Review.findByIdAndUpdate(
      req.params.id,
      {
        rating: req.body.rating,
        comment: req.body.comment.trim(),
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!review) {
      const error = new Error('Review not found');
      error.customStatus = 404;
      return next(error);
    }

    res.status(200).json(review);
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /reviews/{id}:
 *   delete:
 *     summary: Delete a review by ID
 *     tags: [Reviews]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Review deleted
 *       404:
 *         description: Review not found
 *       500:
 *         description: Server error
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);

    if (!review) {
      const error = new Error('Review not found');
      error.customStatus = 404;
      return next(error);
    }

    res.status(200).json({
      message: 'Review deleted',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;