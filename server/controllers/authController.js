import crypto from 'crypto';
import User from '../models/User.js';
import Fine from '../models/Fine.js';
import generateToken from '../utils/generateToken.js';
import { normalizePlate } from '../utils/referenceGenerator.js';
import {
  checkLoginLockout,
  recordFailedLogin,
  clearFailedLogins
} from '../middleware/securityMiddleware.js';

const STAFF_PORTAL_ROLES = ['officer', 'supervisor', 'finance'];

const formatUserResponse = (user, includeToken = false) => {
  const payload = {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    vehiclePlates: user.vehiclePlates || [],
    region: user.region || null,
    badgeNumber: user.badgeNumber || '',
    isActive: user.isActive,
    createdAt: user.createdAt
  };
  if (includeToken) {
    payload.token = generateToken(user);
  }
  return payload;
};

const linkFinesForUserPlates = async (userId, plates = []) => {
  if (!plates.length) return;
  await Fine.updateMany(
    { vehiclePlate: { $in: plates }, offender: null },
    { $set: { offender: userId } }
  );
};

const verifyTimingSafeKey = (provided = '', expected = '') => {
  const a = Buffer.from(String(provided));
  const b = Buffer.from(String(expected));
  if (a.length !== b.length || a.length === 0) return false;
  return crypto.timingSafeEqual(a, b);
};

export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, phone, vehiclePlates } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Name, email, and password are required');
    }

    const cleanEmail = String(email).toLowerCase().trim();

    if (cleanEmail.endsWith('@trafficguard.gov')) {
      res.status(403);
      throw new Error('Official @trafficguard.gov accounts can only be provisioned by an Administrator.');
    }

    if (String(password).length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      res.status(400);
      throw new Error('Password must be at least 8 characters and include both letters and numbers.');
    }

    const userExists = await User.findOne({ email: cleanEmail });
    if (userExists) {
      res.status(400);
      throw new Error('An account with this email already exists');
    }

    const normalizedPlates = Array.isArray(vehiclePlates)
      ? vehiclePlates.map(normalizePlate).filter(Boolean)
      : typeof vehiclePlates === 'string' && vehiclePlates.trim()
        ? vehiclePlates.split(',').map(normalizePlate).filter(Boolean)
        : [];

    // Public registration is strictly restricted to citizen role
    const user = await User.create({
      name,
      email: cleanEmail,
      password,
      role: 'citizen',
      phone: phone || '',
      vehiclePlates: normalizedPlates
    });

    await linkFinesForUserPlates(user._id, user.vehiclePlates);

    res.status(201).json({
      success: true,
      message: 'Citizen account created successfully',
      data: formatUserResponse(user, true)
    });
  } catch (error) {
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password, portal = 'citizen' } = req.body;

    if (!email || !password) {
      res.status(400);
      throw new Error('Please provide both email and password');
    }

    const cleanEmail = String(email).toLowerCase().trim();
    const lockMsg = checkLoginLockout(req, cleanEmail);
    if (lockMsg) {
      res.status(429);
      throw new Error(lockMsg);
    }

    const user = await User.findOne({ email: cleanEmail })
      .select('+password')
      .populate('region', 'name code city');

    let passwordMatch = user ? await user.comparePassword(password) : false;
    if (user && !passwordMatch && typeof password === 'string' && password.trim() !== password) {
      passwordMatch = await user.comparePassword(password.trim());
    }

    if (!user || !passwordMatch) {
      recordFailedLogin(req, cleanEmail);
      res.status(401);
      throw new Error('Invalid email or password');
    }

    if (!user.isActive) {
      res.status(403);
      throw new Error('This account has been deactivated. Please contact an administrator.');
    }

    // Administrators must authenticate via dedicated /admin/login portal with Access Key
    if (user.role === 'admin') {
      res.status(403);
      throw new Error('Administrator accounts must sign in through the dedicated Admin Portal (/admin/login).');
    }

    if (portal === 'citizen' && user.role !== 'citizen') {
      res.status(403);
      throw new Error('Officer and staff accounts must sign in using the Staff / Officer tab.');
    }

    if (portal === 'officer' && !STAFF_PORTAL_ROLES.includes(user.role)) {
      res.status(403);
      throw new Error('Only authorized Traffic Officers or municipal staff can access the Staff portal.');
    }

    clearFailedLogins(req, cleanEmail);

    res.json({
      success: true,
      message: 'Signed in successfully',
      data: formatUserResponse(user, true)
    });
  } catch (error) {
    next(error);
  }
};

export const loginAdmin = async (req, res, next) => {
  try {
    const { email, password, accessKey } = req.body;

    if (!email || !password || !accessKey) {
      res.status(400);
      throw new Error('Administrator email, password, and security access key are required.');
    }

    const cleanEmail = String(email).toLowerCase().trim();
    const lockMsg = checkLoginLockout(req, `admin:${cleanEmail}`);
    if (lockMsg) {
      res.status(429);
      throw new Error(lockMsg);
    }

    const expectedKey = (process.env.ADMIN_ACCESS_KEY || 'TG-ADMIN-2026-KEY').trim().toUpperCase();
    const normalizedProvidedKey = String(accessKey)
      .replace(/[\u2010-\u2015\u2212\s]+/g, (m) => (m.trim() ? '-' : ''))
      .trim()
      .toUpperCase();
    const keyValid = verifyTimingSafeKey(normalizedProvidedKey, expectedKey);

    const user = await User.findOne({ email: cleanEmail })
      .select('+password')
      .populate('region', 'name code city');

    let passwordValid = false;
    if (user) {
      passwordValid = await user.comparePassword(password);
      if (!passwordValid && typeof password === 'string' && password.trim() !== password) {
        passwordValid = await user.comparePassword(password.trim());
      }
    }

    if (!keyValid || !user || !passwordValid) {
      console.warn(`[AdminLoginFailed] email=${cleanEmail} userFound=${Boolean(user)} keyValid=${keyValid} passwordValid=${passwordValid}`);
      recordFailedLogin(req, `admin:${cleanEmail}`);
      res.status(401);
      throw new Error('Invalid administrator credentials or security access key.');
    }

    if (user.role !== 'admin') {
      recordFailedLogin(req, `admin:${cleanEmail}`);
      res.status(403);
      throw new Error('Access denied: this portal is restricted to verified System Administrators.');
    }

    if (!user.isActive) {
      res.status(403);
      throw new Error('Administrator account is disabled.');
    }

    clearFailedLogins(req, `admin:${cleanEmail}`);

    res.json({
      success: true,
      message: 'Administrator authenticated successfully',
      data: formatUserResponse(user, true)
    });
  } catch (error) {
    next(error);
  }
};

export const getUserProfile = async (req, res, next) => {
  try {
    res.json({
      success: true,
      message: 'Profile retrieved successfully',
      data: formatUserResponse(req.user, false)
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('region', 'name code city');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    if (req.body.name !== undefined) user.name = String(req.body.name).trim();
    if (req.body.phone !== undefined) user.phone = String(req.body.phone).trim();

    if (req.body.vehiclePlates !== undefined) {
      const plates = Array.isArray(req.body.vehiclePlates)
        ? req.body.vehiclePlates.map(normalizePlate).filter(Boolean)
        : String(req.body.vehiclePlates).split(',').map(normalizePlate).filter(Boolean);
      user.vehiclePlates = plates;
    }

    await user.save();
    await linkFinesForUserPlates(user._id, user.vehiclePlates);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: formatUserResponse(user, false)
    });
  } catch (error) {
    next(error);
  }
};
