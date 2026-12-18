import crypto from 'crypto';
import Fine from '../models/Fine.js';
import ViolationRule from '../models/ViolationRule.js';
import User from '../models/User.js';
import { generateReference, normalizePlate } from '../utils/referenceGenerator.js';

const LATE_FEE_PER_DAY = 10;
const LATE_FEE_CAP_RATIO = 0.5; // max 50% of base amount

const computeLateFee = (fine) => {
  if (!fine) return { lateFee: 0, daysOverdue: 0, totalDue: 0 };
  if (['paid', 'refunded', 'cancelled'].includes(fine.status)) {
    const paidFee = fine.payment?.lateFeePaid || 0;
    const paidTotal = fine.payment?.paidAmount || fine.amount;
    return { lateFee: paidFee, daysOverdue: 0, totalDue: paidTotal };
  }
  const due = new Date(fine.dueDate);
  const now = new Date();
  const msPerDay = 1000 * 60 * 60 * 24;
  const daysOverdue = Math.max(0, Math.floor((now - due) / msPerDay));
  const raw = daysOverdue * LATE_FEE_PER_DAY;
  const cap = Math.round(fine.amount * LATE_FEE_CAP_RATIO);
  const lateFee = Math.min(raw, cap);
  return { lateFee, daysOverdue, totalDue: fine.amount + lateFee };
};

const withLateFee = (doc) => {
  if (!doc) return doc;
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  const calc = computeLateFee(obj);
  return { ...obj, ...calc };
};

export const getFines = async (req, res, next) => {
  try {
    const { status, region, search, page = 1, limit = 12 } = req.query;
    const filter = {};

    if (req.user.role === 'citizen') {
      const plates = req.user.vehiclePlates || [];
      filter.$or = [{ offender: req.user._id }];
      if (plates.length > 0) {
        filter.$or.push({ vehiclePlate: { $in: plates } });
      }
    } else if (req.user.role === 'officer') {
      if (!req.user.region) {
        return res.json({
          success: true,
          data: [],
          pagination: { page: 1, limit: Number(limit), total: 0, totalPages: 0 }
        });
      }
      filter.region = req.user.region._id;
    } else if (['admin', 'supervisor', 'finance'].includes(req.user.role) && region) {
      filter.region = region;
    }

    if (status && status !== 'all') {
      filter.status = status;
    }

    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      const searchCond = [
        { fineNumber: regex },
        { vehiclePlate: regex },
        { violationTitle: regex }
      ];
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, { $or: searchCond }];
        delete filter.$or;
      } else {
        filter.$or = searchCond;
      }
    }

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(50, Math.max(1, Number(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [fines, total] = await Promise.all([
      Fine.find(filter)
        .populate('region', 'name code city')
        .populate('issuedBy', 'name badgeNumber')
        .populate('violationRule', 'code title category severity')
        .populate('report', 'reportNumber location incidentDate evidenceFiles')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Fine.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: fines.map(withLateFee),
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const lookupFineStatus = async (req, res, next) => {
  try {
    const query = String(req.query.query || '').trim().toUpperCase();
    if (!query || query.length < 4) {
      res.status(400);
      throw new Error('Enter a valid citation number (e.g. TG-FN-2026-4001) or vehicle plate');
    }

    const normalized = normalizePlate(query);

    const fines = await Fine.find({
      $or: [{ fineNumber: query }, { vehiclePlate: normalized }]
    })
      .select('-offender -notes')
      .populate('region', 'name code city')
      .populate('violationRule', 'code title category')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: fines.map(withLateFee)
    });
  } catch (error) {
    next(error);
  }
};

export const getFineById = async (req, res, next) => {
  try {
    const fine = await Fine.findById(req.params.id)
      .populate('region', 'name code city contactEmail')
      .populate('issuedBy', 'name badgeNumber')
      .populate('offender', 'name email')
      .populate('violationRule', 'code title category baseFine demeritPoints severity description')
      .populate('report', 'reportNumber location incidentDate description evidenceFiles timeline');

    if (!fine) {
      res.status(404);
      throw new Error('Fine record not found');
    }

    if (req.user.role === 'citizen') {
      const ownsOffender = fine.offender && String(fine.offender._id) === String(req.user._id);
      const ownsPlate = (req.user.vehiclePlates || []).includes(fine.vehiclePlate);
      if (!ownsOffender && !ownsPlate) {
        res.status(403);
        throw new Error('You do not have permission to view this citation');
      }
    } else if (
      req.user.role === 'officer' &&
      (!req.user.region || String(fine.region._id) !== String(req.user.region._id))
    ) {
      res.status(403);
      throw new Error('This citation belongs to another enforcement region');
    }

    res.json({
      success: true,
      data: withLateFee(fine)
    });
  } catch (error) {
    next(error);
  }
};

export const createDirectFine = async (req, res, next) => {
  try {
    const { vehiclePlate, violationRuleId, regionId, amount, notes, dueDays = 15 } = req.body;

    if (!vehiclePlate || !violationRuleId) {
      res.status(400);
      throw new Error('Vehicle plate and violation category are required');
    }

    const targetRegionId =
      req.user.role === 'officer' ? req.user.region?._id : regionId;

    if (!targetRegionId) {
      res.status(400);
      throw new Error('Enforcement region is required');
    }

    const rule = await ViolationRule.findById(violationRuleId);
    if (!rule) {
      res.status(404);
      throw new Error('Violation rule not found');
    }

    const cleanPlate = normalizePlate(vehiclePlate);
    const matchedCitizen = await User.findOne({
      role: 'citizen',
      vehiclePlates: cleanPlate
    }).select('_id');

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + Math.max(1, Number(dueDays) || 15));

    const fine = await Fine.create({
      fineNumber: generateReference('TG-FN'),
      region: targetRegionId,
      issuedBy: req.user._id,
      offender: matchedCitizen ? matchedCitizen._id : null,
      vehiclePlate: cleanPlate,
      violationRule: rule._id,
      violationTitle: rule.title,
      amount: amount !== undefined && Number(amount) > 0 ? Number(amount) : rule.baseFine,
      demeritPoints: rule.demeritPoints,
      dueDate,
      notes: String(notes || '').trim() || 'Direct roadside enforcement citation.',
      status: 'unpaid'
    });

    const populated = await Fine.findById(fine._id)
      .populate('region', 'name code city')
      .populate('issuedBy', 'name badgeNumber')
      .populate('violationRule', 'code title category');

    res.status(201).json({
      success: true,
      message: `Citation ${fine.fineNumber} issued`,
      data: populated
    });
  } catch (error) {
    next(error);
  }
};

export const payFine = async (req, res, next) => {
  try {
    const { method, payerName, accountRef } = req.body;

    if (!['card', 'upi', 'netbanking'].includes(method)) {
      res.status(400);
      throw new Error('Payment method must be card, upi, or netbanking');
    }

    const fine = await Fine.findById(req.params.id);
    if (!fine) {
      res.status(404);
      throw new Error('Fine record not found');
    }

    if (req.user.role === 'citizen') {
      const ownsOffender = fine.offender && String(fine.offender) === String(req.user._id);
      const ownsPlate = (req.user.vehiclePlates || []).includes(fine.vehiclePlate);
      const confirmedByNumber =
        req.body.confirmFineNumber &&
        String(req.body.confirmFineNumber).trim().toUpperCase() === fine.fineNumber;

      if (!ownsOffender && !ownsPlate && !confirmedByNumber) {
        res.status(403);
        throw new Error('Verify your vehicle plate in your profile or confirm the citation number to pay');
      }
    }

    if (fine.status !== 'unpaid') {
      res.status(400);
      throw new Error(`Cannot process payment: fine is currently ${fine.status}`);
    }

    const cleanRef = String(accountRef || '').trim();
    if (!cleanRef) {
      res.status(400);
      throw new Error('Payment instrument details are required');
    }

    const last4 =
      method === 'card'
        ? cleanRef.replace(/\D/g, '').slice(-4) || '0000'
        : method === 'upi'
          ? 'UPI'
          : 'BANK';

    const txnId = `TXN-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    const { lateFee, totalDue } = computeLateFee(fine);

    fine.status = 'paid';
    if (!fine.offender && req.user.role === 'citizen') {
      fine.offender = req.user._id;
    }
    fine.payment = {
      method,
      transactionId: txnId,
      paidAt: new Date(),
      paidBy: req.user._id,
      payerName: String(payerName || req.user.name).trim(),
      last4,
      lateFeePaid: lateFee,
      paidAmount: totalDue
    };

    await fine.save();

    const populated = await Fine.findById(fine._id)
      .populate('region', 'name code city')
      .populate('issuedBy', 'name badgeNumber')
      .populate('violationRule', 'code title category');

    res.json({
      success: true,
      message: `Payment confirmed. Transaction ${txnId}`,
      data: withLateFee(populated)
    });
  } catch (error) {
    next(error);
  }
};
