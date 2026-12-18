import crypto from 'crypto';
import Dispute from '../models/Dispute.js';
import Fine from '../models/Fine.js';
import { mapUploadedFiles } from '../middleware/uploadMiddleware.js';
import { generateReference } from '../utils/referenceGenerator.js';

export const createDispute = async (req, res, next) => {
  try {
    const { fineId, reasonCategory, statement } = req.body;

    if (!fineId || !reasonCategory || !statement) {
      res.status(400);
      throw new Error('Citation, dispute reason category, and written statement are required');
    }

    const fine = await Fine.findById(fineId);
    if (!fine) {
      res.status(404);
      throw new Error('Fine record not found');
    }

    if (req.user.role === 'citizen') {
      const ownsOffender = fine.offender && String(fine.offender) === String(req.user._id);
      const ownsPlate = (req.user.vehiclePlates || []).includes(fine.vehiclePlate);
      if (!ownsOffender && !ownsPlate) {
        res.status(403);
        throw new Error('You can only file a dispute for citations linked to your account or vehicle plates');
      }
    }

    if (!['unpaid', 'paid'].includes(fine.status)) {
      res.status(400);
      throw new Error(`Cannot file a dispute on a fine with status "${fine.status}"`);
    }

    const existingOpen = await Dispute.findOne({
      fine: fine._id,
      status: { $in: ['pending', 'under_review'] }
    });

    if (existingOpen) {
      res.status(400);
      throw new Error(`An active dispute (${existingOpen.disputeNumber}) already exists for this citation`);
    }

    const evidenceFiles = req.files?.length ? mapUploadedFiles(req.files) : [];
    const refundRequested = fine.status === 'paid' && Boolean(fine.payment?.transactionId);

    const dispute = await Dispute.create({
      disputeNumber: generateReference('DSP'),
      fine: fine._id,
      filedBy: req.user._id,
      region: fine.region,
      reasonCategory,
      statement: String(statement).trim(),
      evidenceFiles,
      status: 'pending',
      refundRequested
    });

    fine.status = 'disputed';
    await fine.save();

    const populated = await Dispute.findById(dispute._id)
      .populate('fine', 'fineNumber vehiclePlate violationTitle amount status payment')
      .populate('region', 'name code')
      .populate('filedBy', 'name email');

    res.status(201).json({
      success: true,
      message: `Dispute ${dispute.disputeNumber} submitted for review`,
      data: populated
    });
  } catch (error) {
    next(error);
  }
};

export const getDisputes = async (req, res, next) => {
  try {
    const { status, region, page = 1, limit = 12 } = req.query;
    const filter = {};

    if (req.user.role === 'citizen') {
      filter.filedBy = req.user._id;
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

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(50, Math.max(1, Number(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [disputes, total] = await Promise.all([
      Dispute.find(filter)
        .populate({
          path: 'fine',
          select: 'fineNumber vehiclePlate violationTitle amount status payment refund report',
          populate: { path: 'report', select: 'reportNumber evidenceFiles location incidentDate' }
        })
        .populate('filedBy', 'name email phone')
        .populate('region', 'name code city')
        .populate('reviewedBy', 'name badgeNumber')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Dispute.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: disputes,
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

export const resolveDispute = async (req, res, next) => {
  try {
    const { decision, resolutionNotes } = req.body;

    if (!['approved', 'rejected'].includes(decision)) {
      res.status(400);
      throw new Error('Decision must be either "approved" or "rejected"');
    }

    if (!resolutionNotes || !String(resolutionNotes).trim()) {
      res.status(400);
      throw new Error('Resolution notes are required');
    }

    const dispute = await Dispute.findById(req.params.id);
    if (!dispute) {
      res.status(404);
      throw new Error('Dispute record not found');
    }

    if (
      req.user.role === 'officer' &&
      (!req.user.region || String(dispute.region) !== String(req.user.region._id))
    ) {
      res.status(403);
      throw new Error('You can only resolve disputes in your assigned region');
    }

    if (['approved', 'rejected'].includes(dispute.status)) {
      res.status(400);
      throw new Error(`Dispute has already been ${dispute.status}`);
    }

    const fine = await Fine.findById(dispute.fine);
    if (!fine) {
      res.status(404);
      throw new Error('Associated fine record not found');
    }

    dispute.status = decision;
    dispute.reviewedBy = req.user._id;
    dispute.reviewedAt = new Date();
    dispute.resolutionNotes = String(resolutionNotes).trim();

    if (decision === 'approved') {
      const wasPaid = Boolean(fine.payment?.transactionId);
      if (wasPaid) {
        const refundId = `REF-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
        const refundTotal = fine.payment?.paidAmount || fine.amount;
        fine.status = 'refunded';
        fine.refund = {
          refundId,
          amount: refundTotal,
          refundedAt: new Date(),
          reason: dispute.resolutionNotes
        };
        dispute.refundIssued = true;
        dispute.refundAmount = refundTotal;
        dispute.refundTransactionId = refundId;
      } else {
        fine.status = 'cancelled';
      }
    } else {
      // Rejected dispute restores fine back to paid or unpaid
      fine.status = fine.payment?.transactionId ? 'paid' : 'unpaid';
    }

    await Promise.all([fine.save(), dispute.save()]);

    const updated = await Dispute.findById(dispute._id)
      .populate('fine', 'fineNumber vehiclePlate violationTitle amount status payment refund')
      .populate('filedBy', 'name email')
      .populate('region', 'name code')
      .populate('reviewedBy', 'name badgeNumber');

    res.json({
      success: true,
      message:
        decision === 'approved'
          ? dispute.refundIssued
            ? `Dispute approved and refund ${dispute.refundTransactionId} issued`
            : 'Dispute approved and citation cancelled'
          : 'Dispute rejected and original fine status restored',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};
