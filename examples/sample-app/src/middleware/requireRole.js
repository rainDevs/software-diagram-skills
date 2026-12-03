// Blocks a route unless the signed-in user has one of the allowed roles.
module.exports = function requireRole(...allowed) {
  return (req, res, next) => {
    if (!req.session.user) return res.redirect('/login');
    if (!allowed.includes(req.session.user.role)) {
      return res.status(403).send('You are not allowed to open this page');
    }
    next();
  };
};
