export default function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  if (process.env.NODE_ENV !== 'production') {
    // سجّل الخطأ للتصحيح
    console.error(err);
  }
  res.status(status).json({ message });
}
