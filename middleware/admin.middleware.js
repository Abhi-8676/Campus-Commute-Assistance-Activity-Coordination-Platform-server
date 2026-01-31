export const admin = (req, res, next) => {
  // This middleware should run after the `protect` middleware
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Not authorized as an admin' });
  }
};