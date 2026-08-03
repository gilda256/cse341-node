const mongoose = require('mongoose');

const destinationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    country: { type: String, required: true },
    city: { type: String, required: true },
    description: { type: String, maxlength: 1000 },
    basePricePerNight: { type: Number, required: true, min: 0 },
    ratingAverage: { type: Number, min: 0, max: 5 },
    tags: [{ type: String }],
    imageUrls: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Destination', destinationSchema);