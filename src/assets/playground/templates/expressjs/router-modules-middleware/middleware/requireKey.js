// Middleware factory: configure it once, use it on any route.
module.exports = function requireKey(expected) {
  return function (req, res, next) {
    if (req.get('x-teacher-key') !== expected) {
      return res.status(401).json({ error: 'Teacher key missing or wrong' });
    }
    next();
  };
};
