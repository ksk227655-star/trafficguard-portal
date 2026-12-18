import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'trafficguard_dev_secret_change_in_production'
      );

      req.user = await User.findById(decoded.id)
        .select('-password')
        .populate('region', 'name code city');

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Not authorized: user account not found'
        });
      }

      if (decoded.role && decoded.role !== req.user.role) {
        return res.status(401).json({
          success: false,
          message: 'Session invalidated due to role change. Please sign in again.'
        });
      }

      if (!req.user.isActive) {
        return res.status(403).json({
          success: false,
          message: 'Account has been deactivated. Contact a system administrator.'
        });
      }

      return next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized: invalid or expired session token'
      });
    }
  }

  return res.status(401).json({
    success: false,
    message: 'Not authorized: authentication token required'
  });
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied: requires ${roles.join(' or ')} privileges`
      });
    }
    return next();
  };
};
