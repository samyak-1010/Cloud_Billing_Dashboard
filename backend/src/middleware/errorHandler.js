const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error
  logger.error({
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = { message, statusCode: 404 };
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const message = 'Duplicate field value entered';
    error = { message, statusCode: 400 };
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = { message, statusCode: 400 };
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'Invalid token';
    error = { message, statusCode: 401 };
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Token expired';
    error = { message, statusCode: 401 };
  }

  // AWS SDK errors
  if (err.code === 'CredentialsError') {
    const message = 'AWS credentials are invalid or expired';
    error = { message, statusCode: 500 };
  }

  if (err.code === 'UnauthorizedOperation') {
    const message = 'Insufficient permissions to perform this operation';
    error = { message, statusCode: 403 };
  }

  // GCP errors
  if (err.code === 401) {
    const message = 'GCP authentication failed';
    error = { message, statusCode: 401 };
  }

  if (err.code === 403) {
    const message = 'Insufficient GCP permissions';
    error = { message, statusCode: 403 };
  }

  // Azure errors
  if (err.statusCode === 401) {
    const message = 'Azure authentication failed';
    error = { message, statusCode: 401 };
  }

  if (err.statusCode === 403) {
    const message = 'Insufficient Azure permissions';
    error = { message, statusCode: 403 };
  }

  // Network errors
  if (err.code === 'ENOTFOUND' || err.code === 'ECONNREFUSED') {
    const message = 'Service temporarily unavailable';
    error = { message, statusCode: 503 };
  }

  // Rate limiting errors
  if (err.statusCode === 429) {
    const message = 'Too many requests, please try again later';
    error = { message, statusCode: 429 };
  }

  res.status(error.statusCode || 500).json({
    success: false,
    error: error.message || 'Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorHandler;