import ViolationReport from '../models/ViolationReport.js';
import ViolationRule from '../models/ViolationRule.js';
import Region from '../models/Region.js';
import User from '../models/User.js';
import Fine from '../models/Fine.js';
import { mapUploadedFiles } from '../middleware/uploadMiddleware.js';
import { generateReference, normalizePlate } from '../utils/referenceGenerator.js';

const pickRegionOfficer = async (regionId) => {
  const officers = await User.find({
    role: 'officer',
    region: regionId,
    isActive: true
  }).select('_id name');

  if (!officers.length) return null;

  const loads = await ViolationReport.aggregate([
    {
      $match: {
        assignedOfficer: { $in: officers.map((o) => o._id) },
        status: { $in: ['submitted', 'under_review'] }
      }
    },
    { $group: { _id: '$assignedOfficer', count: { $sum: 1 } } }
  ]);

  const loadMap = new Map(loads.map((l) => [String(l._id), l.count]));
  officers.sort((a, b) => (loadMap.get(String(a._id)) || 0) - (loadMap.get(String(b._id)) || 0));
  return officers[0];
};

export const createReport = async (req, res, next) => {
  try {
    const {
      regionId,
      violationRuleId,
      vehiclePlate,
      vehicleType,
      location,
      incidentDate,
      description
    } = req.body;

    if (!req.files || req.files.length === 0) {
      res.status(400);
      throw new Error('Please upload at least one photo or video evidence file');
    }

    if (!regionId || !violationRuleId || !vehiclePlate || !location || !incidentDate || !description) {
      res.status(400);
      throw new Error('All report fields are required');
    }

    const [region, rule] = await Promise.all([
      Region.findById(regionId),
      ViolationRule.findById(violationRuleId)
    ]);

    if (!region || !region.isActive) {
      res.status(400);
      throw new Error('Selected region is invalid or inactive');
    }

    if (!rule || !rule.isActive) {
      res.status(400);
      throw new Error('Selected violation rule is invalid');
    }

    const assignedOfficer = await pickRegionOfficer(region._id);
    const evidenceFiles = mapUploadedFiles(req.files);
    const cleanPlate = normalizePlate(vehiclePlate);

    const timeline = [
      {
        action: 'Report Submitted',
        actorName: req.user.name,
        actorRole: req.user.role,
        note: assignedOfficer
          ? `Routed to ${region.name} and assigned to ${assignedOfficer.name}.`
          : `Queued in ${region.name} verification inbox.`,
        timestamp: new Date()
      }
    ];

    const report = await ViolationReport.create({
      reportNumber: generateReference('RPT'),
      reportedBy: req.user._id,
      region: region._id,
      assignedOfficer: assignedOfficer ? assignedOfficer._id : null,
      violationRule: rule._id,
      violationType: rule.title,
      vehiclePlate: cleanPlate,
      vehicleType: vehicleType || 'Car / Sedan',
      location: String(location).trim(),
      incidentDate: new Date(incidentDate),
      description: String(description).trim(),
      evidenceFiles,
      status: 'submitted',
      timeline
    });

    const populated = await ViolationReport.findById(report._id)
      .populate('region', 'name code city')
      .populate('violationRule', 'code title baseFine demeritPoints severity')
      .populate('assignedOfficer', 'name badgeNumber');

    res.status(201).json({
      success: true,
      message: `Report ${report.reportNumber} submitted to ${region.name}`,
      data: populated
    });
  } catch (error) {
    next(error);
  }
};

export const getReports = async (req, res, next) => {
  try {
    const { status, region, search, page = 1, limit = 12 } = req.query;
    const filter = {};

    if (req.user.role === 'citizen') {
      filter.reportedBy = req.user._id;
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
      filter.$or = [
        { reportNumber: regex },
        { vehiclePlate: regex },
        { location: regex },
        { violationType: regex }
      ];
    }

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(50, Math.max(1, Number(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [reports, total] = await Promise.all([
      ViolationReport.find(filter)
        .populate('reportedBy', 'name email')
        .populate('region', 'name code city')
        .populate('assignedOfficer', 'name badgeNumber')
        .populate('violationRule', 'code title baseFine demeritPoints severity')
        .populate('fine', 'fineNumber amount status')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      ViolationReport.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: reports,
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

export const getReportById = async (req, res, next) => {
  try {
    const report = await ViolationReport.findById(req.params.id)
      .populate('reportedBy', 'name email phone')
      .populate('region', 'name code city zones')
      .populate('assignedOfficer', 'name badgeNumber email')
      .populate('reviewedBy', 'name badgeNumber')
      .populate('violationRule', 'code title category baseFine demeritPoints severity description')
      .populate('fine');

    if (!report) {
      res.status(404);
      throw new Error('Violation report not found');
    }

    if (req.user.role === 'citizen' && String(report.reportedBy._id) !== String(req.user._id)) {
      res.status(403);
      throw new Error('Not authorized to view this report');
    }

    if (
      req.user.role === 'officer' &&
      (!req.user.region || String(report.region._id) !== String(req.user.region._id))
    ) {
      res.status(403);
      throw new Error('This report belongs to a different enforcement region');
    }

    res.json({
      success: true,
      data: report
    });
  } catch (error) {
    next(error);
  }
};

export const claimReport = async (req, res, next) => {
  try {
    const report = await ViolationReport.findById(req.params.id);
    if (!report) {
      res.status(404);
      throw new Error('Violation report not found');
    }

    if (
      req.user.role === 'officer' &&
      (!req.user.region || String(report.region) !== String(req.user.region._id))
    ) {
      res.status(403);
      throw new Error('You can only claim reports in your assigned region');
    }

    if (['verified', 'rejected'].includes(report.status)) {
      res.status(400);
      throw new Error('This report has already been finalized');
    }

    report.status = 'under_review';
    report.assignedOfficer = req.user._id;
    report.timeline.push({
      action: 'Claimed for Review',
      actorName: req.user.name,
      actorRole: req.user.role,
      note: 'Officer started evidence verification.',
      timestamp: new Date()
    });

    await report.save();

    const populated = await ViolationReport.findById(report._id)
      .populate('region', 'name code city')
      .populate('assignedOfficer', 'name badgeNumber')
      .populate('violationRule', 'code title baseFine demeritPoints severity');

    res.json({
      success: true,
      message: 'Report marked as under review',
      data: populated
    });
  } catch (error) {
    next(error);
  }
};

export const verifyOrRejectReport = async (req, res, next) => {
  try {
    const { decision, fineAmount, dueDays = 15, reviewNotes, rejectionReason } = req.body;

    if (!['verified', 'rejected', 'info_requested'].includes(decision)) {
      res.status(400);
      throw new Error('Decision must be "verified", "rejected", or "info_requested"');
    }

    const report = await ViolationReport.findById(req.params.id).populate('violationRule');
    if (!report) {
      res.status(404);
      throw new Error('Violation report not found');
    }

    if (
      req.user.role === 'officer' &&
      (!req.user.region || String(report.region) !== String(req.user.region._id))
    ) {
      res.status(403);
      throw new Error('You can only verify reports within your assigned region');
    }

    if (['verified', 'rejected'].includes(report.status)) {
      res.status(400);
      throw new Error(`Report has already been ${report.status}`);
    }

    if (decision === 'rejected') {
      if (!rejectionReason || !String(rejectionReason).trim()) {
        res.status(400);
        throw new Error('A rejection reason is required when rejecting a report');
      }

      report.status = 'rejected';
      report.reviewedBy = req.user._id;
      report.reviewedAt = new Date();
      report.rejectionReason = String(rejectionReason).trim();
      report.reviewNotes = String(reviewNotes || '').trim();
      report.timeline.push({
        action: 'Report Rejected',
        actorName: req.user.name,
        actorRole: req.user.role,
        note: report.rejectionReason,
        timestamp: new Date()
      });

      await report.save();

      return res.json({
        success: true,
        message: `Report ${report.reportNumber} rejected`,
        data: { report, fine: null }
      });
    }

    if (decision === 'info_requested') {
      const note = String(reviewNotes || rejectionReason || '').trim();
      report.status = 'info_requested';
      report.reviewedBy = req.user._id;
      report.reviewedAt = new Date();
      report.reviewNotes = note;
      report.timeline.push({
        action: 'Additional Information Requested',
        actorName: req.user.name,
        actorRole: req.user.role,
        note,
        timestamp: new Date()
      });
      await report.save();
      return res.json({
        success: true,
        message: `Report ${report.reportNumber} marked as needing more information`,
        data: { report, fine: null }
      });
    }

    // Verified -> Generate statutory fine
    const rule = report.violationRule;
    const finalAmount =
      fineAmount !== undefined && Number(fineAmount) > 0
        ? Number(fineAmount)
        : rule?.baseFine || 100;

    // Match registered citizen owning this vehicle plate if present
    const matchedCitizen = await User.findOne({
      role: 'citizen',
      vehiclePlates: report.vehiclePlate
    }).select('_id name');

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + Math.max(1, Number(dueDays) || 15));

    const fine = await Fine.create({
      fineNumber: generateReference('TG-FN'),
      report: report._id,
      region: report.region,
      issuedBy: req.user._id,
      offender: matchedCitizen ? matchedCitizen._id : null,
      vehiclePlate: report.vehiclePlate,
      violationRule: rule?._id || null,
      violationTitle: report.violationType,
      amount: finalAmount,
      demeritPoints: rule?.demeritPoints || 1,
      dueDate,
      notes: String(reviewNotes || '').trim() || `Verified from citizen report ${report.reportNumber}.`,
      status: 'unpaid'
    });

    report.status = 'verified';
    report.reviewedBy = req.user._id;
    report.reviewedAt = new Date();
    report.reviewNotes = String(reviewNotes || '').trim();
    report.fine = fine._id;
    report.timeline.push({
      action: 'Verified & Fine Issued',
      actorName: req.user.name,
      actorRole: req.user.role,
      note: `Citation ${fine.fineNumber} issued for $${finalAmount.toFixed(2)}.`,
      timestamp: new Date()
    });

    await report.save();

    const updatedReport = await ViolationReport.findById(report._id)
      .populate('region', 'name code city')
      .populate('assignedOfficer', 'name badgeNumber')
      .populate('reviewedBy', 'name badgeNumber')
      .populate('violationRule', 'code title baseFine demeritPoints severity')
      .populate('fine');

    res.json({
      success: true,
      message: `Report verified and fine ${fine.fineNumber} issued`,
      data: { report: updatedReport, fine }
    });
  } catch (error) {
    next(error);
  }
};
