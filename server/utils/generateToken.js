import jwt from 'jsonwebtoken';

const generateToken = (user) => {
  const id = typeof user === 'object' ? user._id : user;
  const role = typeof user === 'object' ? user.role : undefined;
  return jwt.sign(
    { id, ...(role ? { role } : {}) },
    process.env.JWT_SECRET || 'trafficguard_dev_secret_change_in_production',
    { expiresIn: '24h' }
  );
};

export default generateToken;
