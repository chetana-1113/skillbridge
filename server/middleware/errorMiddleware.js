/**
 * Handles requests to unknown API routes.
 */
const notFound = (req, res, _next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

/**
 * Central Express error handler.
 * Converts Mongoose validation, duplicate key, CastError, and Multer errors
 * into clean JSON responses without leaking secrets or stack traces in production.
 */
const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500);
  let message = err.message || 'Internal server error';

  // Invalid MongoDB ObjectId
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 400;
    message = 'Invalid resource ID format.';
  }

  // MongoDB duplicate key error (E11000)
  if (err.code === 11000) {
    statusCode = 409;
    const fields = Object.keys(err.keyPattern || {});
    if (fields.includes('email')) {
      message = 'An account with this email already exists.';
    } else if (fields.includes('nameNormalized')) {
      message = 'You have already added this skill under that category type.';
    } else if (fields.includes('exchangeRequest')) {
      message = 'You have already submitted a review for this exchange.';
    } else {
      message = `Duplicate value for: ${fields.join(', ') || 'resource'}`;
    }
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const messages = Object.values(err.errors).map((e) => e.message);
    message = messages.join('. ');
  }

  // Multer file upload errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 400;
    message = 'Image file size must be 2 MB or smaller.';
  }

  if (process.env.NODE_ENV !== 'production' && statusCode >= 500) {
    console.error('Server error:', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && statusCode >= 500 ? { stack: err.stack } : {}),
  });
};

module.exports = { notFound, errorHandler };
