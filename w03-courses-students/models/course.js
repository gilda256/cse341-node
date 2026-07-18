const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  code: {
    type: String,
    required: [true, 'Code is required'],
    unique: true,
    minlength: [3, 'Code must be at least 3 characters']
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    minlength: [5, 'Title must be at least 5 characters']
  },
  credits: {
    type: Number,
    required: [true, 'Credits is required'],
    min: [1, 'Credits must be at least 1'],
    max: [10, 'Credits must be at most 10']
  },
  department: {
    type: String,
    required: [true, 'Department is required']
  },
  level: {
    type: String,
    required: [true, 'Level is required'],
    enum: {
      values: ['undergraduate', 'graduate'],
      message: 'Level must be undergraduate or graduate'
    }
  },
  semester: {
    type: String,
    required: [true, 'Semester is required'],
    enum: {
      values: ['spring', 'summer', 'fall', 'winter'],
      message: 'Semester must be spring, summer, fall, or winter'
    }
  },
  year: {
    type: Number,
    required: [true, 'Year is required'],
    min: [2000, 'Year must be at least 2000'],
    max: [2100, 'Year must be at most 2100']
  }
});

module.exports = mongoose.model('Course', courseSchema);