
const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.user = await User.findById(decoded.id); 

      if (!req.user) {
        return res.status(401).json({ status: 'failed', message: 'User not found' });
      }

      next();
    } catch (err) {
      return res.status(401).json({ status: 'failed', message: 'Invalid token' });
    }
  }

  if (!token) {
    return res.status(401).json({ status: 'failed', message: 'Not authorized, no token' });
  }
};

exports.authorize = (...roles) => {
    return (req, res, next) => {
      if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({
          status: 'failed',
          message: 'User not authorized for this action',
        });
      }
      next();
    };
  };
  


