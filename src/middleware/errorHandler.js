export function notFound(req, res) {
  res.status(404).json({ message: 'Route not found' });
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err.status && err.status < 500) {
    return res.status(err.status).json({
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
  }

  console.error(err);
  res.status(500).json({ message: 'Something went wrong on the server' });
}
