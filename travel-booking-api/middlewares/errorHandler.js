function errorHandler(err, req, res, next) {
  console.error('=== ERROR START ===');
  console.error(err);
  console.error('=== ERROR END ===');

  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message });
  }

  if (err.customStatus) {
    return res.status(err.customStatus).json({ error: err.message });
  }

  res.status(500).json({ error: 'Internal server error' });
}

module.exports = errorHandler;