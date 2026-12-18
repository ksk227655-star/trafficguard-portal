import User from '../models/User.js';
import Region from '../models/Region.js';
import ViolationReport from '../models/ViolationReport.js';
import Fine from '../models/Fine.js';
import Dispute from '../models/Dispute.js';

export const getDashboardSummary = async (req, res, next) => {
  try {
    if (req.user.role === 'citizen') {
      const plates = req.user.vehiclePlates || [];
      const fineFilter = {
        $or: [{ offender: req.user._id }, ...(plates.length ? [{ vehiclePlate: { $in: plates } }] : [])]
      };

      const [
        totalReports,
        verifiedReports,
        pendingReports,
        unpaidFines,
        paidFines,
        openDisputes,
        recentReports,
        recentFines
      ] = await Promise.all([
        ViolationReport.countDocuments({ reportedBy: req.user._id }),
        ViolationReport.countDocuments({ reportedBy: req.user._id, status: 'verified' }),
        ViolationReport.countDocuments({ reportedBy: req.user._id, status: { $in: ['submitted', 'under_review'] } }),
        Fine.find({ ...fineFilter, status: 'unpaid' }).select('amount'),
        Fine.find({ ...fineFilter, status: 'paid' }).select('amount'),
        Dispute.countDocuments({ filedBy: req.user._id, status: { $in: ['pending', 'under_review'] } }),
        ViolationReport.find({ reportedBy: req.user._id })
          .populate('region', 'name code')
          .populate('fine', 'fineNumber amount status')
          .sort({ createdAt: -1 })
          .limit(5),
        Fine.find(fineFilter)
          .populate('region', 'name code')
          .sort({ createdAt: -1 })
          .limit(5)
      ]);

      const unpaidTotal = unpaidFines.reduce((sum, f) => sum + f.amount, 0);
      const paidTotal = paidFines.reduce((sum, f) => sum + f.amount, 0);

      return res.json({
        success: true,
        data: {
          role: 'citizen',
          metrics: {
            totalReports,
            verifiedReports,
            pendingReports,
            unpaidFinesCount: unpaidFines.length,
            unpaidTotal,
            paidTotal,
            openDisputes
          },
          recentReports,
          recentFines
        }
      });
    }

    if (req.user.role === 'officer') {
      const regionId = req.user.region?._id;
      if (!regionId) {
        return res.json({
          success: true,
          data: {
            role: 'officer',
            metrics: {
              pendingQueue: 0,
              underReview: 0,
              verifiedTotal: 0,
              unpaidFinesCount: 0,
              collectedAmount: 0,
              pendingDisputes: 0
            },
            recentReports: [],
            recentDisputes: []
          }
        });
      }

      const [
        pendingQueue,
        underReview,
        verifiedTotal,
        unpaidFinesCount,
        paidAgg,
        pendingDisputes,
        recentReports,
        recentDisputes
      ] = await Promise.all([
        ViolationReport.countDocuments({ region: regionId, status: 'submitted' }),
        ViolationReport.countDocuments({ region: regionId, status: 'under_review' }),
        ViolationReport.countDocuments({ region: regionId, status: 'verified' }),
        Fine.countDocuments({ region: regionId, status: 'unpaid' }),
        Fine.aggregate([
          { $match: { region: regionId, status: 'paid' } },
          { $group: { _id: null, total: { $sum: '$amount' } } }
        ]),
        Dispute.countDocuments({ region: regionId, status: { $in: ['pending', 'under_review'] } }),
        ViolationReport.find({ region: regionId, status: { $in: ['submitted', 'under_review'] } })
          .populate('reportedBy', 'name')
          .populate('violationRule', 'code title baseFine')
          .sort({ createdAt: -1 })
          .limit(6),
        Dispute.find({ region: regionId, status: { $in: ['pending', 'under_review'] } })
          .populate('fine', 'fineNumber vehiclePlate amount status')
          .populate('filedBy', 'name')
          .sort({ createdAt: -1 })
          .limit(5)
      ]);

      return res.json({
        success: true,
        data: {
          role: 'officer',
          metrics: {
            pendingQueue,
            underReview,
            verifiedTotal,
            unpaidFinesCount,
            collectedAmount: paidAgg[0]?.total || 0,
            pendingDisputes
          },
          recentReports,
          recentDisputes
        }
      });
    }

    // Supervisor / Finance / Admin system-wide summary
    const [
      totalReports,
      pendingReports,
      verifiedReports,
      totalFines,
      fineStats,
      openDisputes,
      refundedStats,
      regions,
      regionalReports,
      regionalFines
    ] = await Promise.all([
      ViolationReport.countDocuments(),
      ViolationReport.countDocuments({ status: { $in: ['submitted', 'under_review'] } }),
      ViolationReport.countDocuments({ status: 'verified' }),
      Fine.countDocuments(),
      Fine.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 }, amount: { $sum: '$amount' } } }
      ]),
      Dispute.countDocuments({ status: { $in: ['pending', 'under_review'] } }),
      Fine.aggregate([
        { $match: { status: 'refunded' } },
        { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: '$amount' } } }
      ]),
      Region.find({ isActive: true }).select('name code city').lean(),
      ViolationReport.aggregate([
        {
          $group: {
            _id: '$region',
            total: { $sum: 1 },
            pending: {
              $sum: { $cond: [{ $in: ['$status', ['submitted', 'under_review']] }, 1, 0] }
            },
            verified: { $sum: { $cond: [{ $eq: ['$status', 'verified'] }, 1, 0] } }
          }
        }
      ]),
      Fine.aggregate([
        {
          $group: {
            _id: '$region',
            finesCount: { $sum: 1 },
            collected: { $sum: { $cond: [{ $eq: ['$status', 'paid'] }, '$amount', 0] } },
            outstanding: { $sum: { $cond: [{ $eq: ['$status', 'unpaid'] }, '$amount', 0] } }
          }
        }
      ])
    ]);

    const fineMap = Object.fromEntries(fineStats.map((s) => [s._id, s]));
    const repRegionMap = new Map(regionalReports.map((r) => [String(r._id), r]));
    const fineRegionMap = new Map(regionalFines.map((f) => [String(f._id), f]));

    const regionalBreakdown = regions.map((reg) => {
      const rStat = repRegionMap.get(String(reg._id)) || { total: 0, pending: 0, verified: 0 };
      const fStat = fineRegionMap.get(String(reg._id)) || { finesCount: 0, collected: 0, outstanding: 0 };
      return {
        _id: reg._id,
        name: reg.name,
        code: reg.code,
        city: reg.city,
        reportsTotal: rStat.total,
        reportsPending: rStat.pending,
        reportsVerified: rStat.verified,
        finesCount: fStat.finesCount,
        collected: fStat.collected,
        outstanding: fStat.outstanding
      };
    });

    res.json({
      success: true,
      data: {
        role: req.user.role,
        metrics: {
          totalReports,
          pendingReports,
          verifiedReports,
          totalFines,
          collectedAmount: fineMap.paid?.amount || 0,
          unpaidAmount: fineMap.unpaid?.amount || 0,
          refundedAmount: refundedStats[0]?.amount || 0,
          openDisputes
        },
        regionalBreakdown
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getUsers = async (req, res, next) => {
  try {
    const { role, region, search } = req.query;
    const filter = {};
    if (role && role !== 'all') filter.role = role;
    if (region && region !== 'all') filter.region = region;
    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ name: regex }, { email: regex }, { badgeNumber: regex }];
    }

    const users = await User.find(filter)
      .select('-password')
      .populate('region', 'name code city')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

export const createStaffUser = async (req, res, next) => {
  try {
    const { name, email, password, role, regionId, badgeNumber, phone } = req.body;
    const allowed = ['officer', 'supervisor', 'finance', 'admin'];

    if (!name || !email || !password || !allowed.includes(role)) {
      res.status(400);
      throw new Error('Name, email, password, and a valid staff role are required');
    }

    if (role === 'officer' && !regionId) {
      res.status(400);
      throw new Error('Traffic officers must be assigned to a region');
    }

    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) {
      res.status(400);
      throw new Error('An account with this email already exists');
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
      region: role === 'officer' ? regionId : null,
      badgeNumber: badgeNumber || '',
      phone: phone || ''
    });

    const populated = await User.findById(user._id)
      .select('-password')
      .populate('region', 'name code city');

    const label = { officer: 'Officer', supervisor: 'Supervisor', finance: 'Finance staff', admin: 'Administrator' }[role] || 'Staff';
    res.status(201).json({
      success: true,
      message: `${label} account created`,
      data: populated
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserAssignment = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    const { role, regionId, badgeNumber, isActive } = req.body;
    if (role && ['citizen', 'officer', 'supervisor', 'finance', 'admin'].includes(role)) {
      user.role = role;
    }
    if (regionId !== undefined) {
      user.region = regionId || null;
    }
    if (badgeNumber !== undefined) {
      user.badgeNumber = String(badgeNumber).trim().toUpperCase();
    }
    if (isActive !== undefined) {
      user.isActive = Boolean(isActive);
    }

    await user.save();

    const populated = await User.findById(user._id)
      .select('-password')
      .populate('region', 'name code city');

    res.json({
      success: true,
      message: 'User record updated',
      data: populated
    });
  } catch (error) {
    next(error);
  }
};
