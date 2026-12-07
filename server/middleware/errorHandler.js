export function notFoundHandler(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, _req, res, _next) {
  if (err?.code === 11000) {
    return res.status(409).json({ message: 'A record with these details already exists.' });
  }
  if (err?.name === 'ValidationError') {
    const first = Object.values(err.errors || {})[0];
    return res.status(400).json({ message: first?.message || 'Invalid input.' });
  }
  const status = err?.statusCode || err?.status || 500;
  const message = status >= 500 && process.env.NODE_ENV === 'production'
    ? 'Something went wrong on the server. Try again.'
    : err?.message || 'Something went wrong. Try again.';
  if (status >= 500 && process.env.NODE_ENV !== 'test') {
    console.error('[server error]', err);
  }
  return res.status(status).json({ message });
}
