import crypto from 'crypto';

export const generateReference = (prefix) => {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${year}-${suffix}`;
};

export const normalizePlate = (plate = '') => {
  return String(plate).trim().toUpperCase().replace(/\s+/g, '');
};
