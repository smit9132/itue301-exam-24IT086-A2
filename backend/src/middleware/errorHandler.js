export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation failed.',
      errors: Object.values(error.errors || {}).map(
        (validationError) => validationError.message
      ),
    });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid value for ${error.path || 'a database field'}.`,
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'A record with the supplied unique value already exists.',
    });
  }

  console.error('[ERROR]', error.message);
  return res.status(error.status || 500).json({
    success: false,
    message: error.status ? error.message : 'An unexpected server error occurred.',
  });
}
