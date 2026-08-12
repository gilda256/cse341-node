const requireAuth = require('../middlewares/requireAuth');
const express = require('express');
const router = express.Router();
const Destination = require('../models/Destination');

function isValidDestinationData(body) {
  const {
    name,
    country,
    city,
    description,
    basePricePerNight,
    ratingAverage,
    tags,
    imageUrls,
  } = body;

  const requiredFieldsAreValid =
    typeof name === 'string' &&
    name.trim() !== '' &&
    typeof country === 'string' &&
    country.trim() !== '' &&
    typeof city === 'string' &&
    city.trim() !== '' &&
    typeof basePricePerNight === 'number' &&
    Number.isFinite(basePricePerNight) &&
    basePricePerNight >= 0;

  if (!requiredFieldsAreValid) {
    return false;
  }

  if (
    description !== undefined &&
    (typeof description !== 'string' || description.length > 1000)
  ) {
    return false;
  }

  if (
    ratingAverage !== undefined &&
    (typeof ratingAverage !== 'number' ||
      !Number.isFinite(ratingAverage) ||
      ratingAverage < 0 ||
      ratingAverage > 5)
  ) {
    return false;
  }

  if (
    tags !== undefined &&
    (!Array.isArray(tags) || !tags.every((tag) => typeof tag === 'string'))
  ) {
    return false;
  }

  if (
    imageUrls !== undefined &&
    (!Array.isArray(imageUrls) ||
      !imageUrls.every((imageUrl) => typeof imageUrl === 'string'))
  ) {
    return false;
  }

  return true;
}

function prepareDestinationData(body) {
  const destination = {
    name: body.name.trim(),
    country: body.country.trim(),
    city: body.city.trim(),
    basePricePerNight: body.basePricePerNight,
  };

  if (body.description !== undefined) {
    destination.description = body.description.trim();
  }

  if (body.ratingAverage !== undefined) {
    destination.ratingAverage = body.ratingAverage;
  }

  if (body.tags !== undefined) {
    destination.tags = body.tags;
  }

  if (body.imageUrls !== undefined) {
    destination.imageUrls = body.imageUrls;
  }

  return destination;
}

/**
 * @swagger
 * /destinations:
 *   get:
 *     summary: Get all destinations
 *     tags: [Destinations]
 *     responses:
 *       200:
 *         description: List of destinations
 *       500:
 *         description: Server error
 */
router.get('/', async (req, res, next) => {
  try {
    const destinations = await Destination.find();
    res.status(200).json(destinations);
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
 *       500:
 *         description: Server error
 */
router.get('/:id', async (req, res, next) => {
  try {
    const destination = await Destination.findById(req.params.id);

    if (!destination) {
      const error = new Error('Destination not found');
      error.customStatus = 404;
      return next(error);
    }

    res.status(200).json(destination);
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
 *                 example: Eiffel Tower
 *               country:
 *                 type: string
 *                 example: France
 *               city:
 *                 type: string
 *                 example: Paris
 *               description:
 *                 type: string
 *                 maxLength: 1000
 *                 example: A famous landmark in Paris
 *               basePricePerNight:
 *                 type: number
 *                 minimum: 0
 *                 example: 150
 *               ratingAverage:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 5
 *                 example: 4.8
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: [landmark, sightseeing]
 *               imageUrls:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: [https://example.com/paris.jpg]
 *     responses:
 *       201:
 *         description: Created destination
 *       400:
 *         description: Validation error
 *       500:
 *         description: Server error
 */
router.post('/', requireAuth, async (req, res, next) => {
  try {
    if (!isValidDestinationData(req.body)) {
      return res.status(400).json({
        error:
          'name, country, city, and a non-negative basePricePerNight are required',
      });
    }

    const destination = new Destination(
      prepareDestinationData(req.body)
    );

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
 *             required:
 *               - name
 *               - country
 *               - city
 *               - basePricePerNight
 *             properties:
 *               name:
 *                 type: string
 *                 example: Updated Eiffel Tower
 *               country:
 *                 type: string
 *                 example: France
 *               city:
 *                 type: string
 *                 example: Paris
 *               description:
 *                 type: string
 *                 maxLength: 1000
 *                 example: Updated destination description
 *               basePricePerNight:
 *                 type: number
 *                 minimum: 0
 *                 example: 175
 *               ratingAverage:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 5
 *                 example: 4.9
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
 *       500:
 *         description: Server error
 */
router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!isValidDestinationData(req.body)) {
      return res.status(400).json({
        error:
          'name, country, city, and a non-negative basePricePerNight are required',
      });
    }

    const destination = await Destination.findByIdAndUpdate(
      req.params.id,
      prepareDestinationData(req.body),
      {
        new: true,
        runValidators: true,
      }
    );

    if (!destination) {
      const error = new Error('Destination not found');
      error.customStatus = 404;
      return next(error);
    }

    res.status(200).json(destination);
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
 *       500:
 *         description: Server error
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const destination = await Destination.findByIdAndDelete(
      req.params.id
    );

    if (!destination) {
      const error = new Error('Destination not found');
      error.customStatus = 404;
      return next(error);
    }

    res.status(200).json({
      message: 'Destination deleted',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;