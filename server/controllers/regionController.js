import Region from '../models/Region.js';
import ViolationRule from '../models/ViolationRule.js';
import User from '../models/User.js';

export const getRegions = async (req, res, next) => {
  try {
    const includeInactive = req.query.includeInactive === 'true' && req.user?.role === 'admin';
    const filter = includeInactive ? {} : { isActive: true };
    const regions = await Region.find(filter).sort({ name: 1 }).lean();

    // Attach active officer count per region
    const officerCounts = await User.aggregate([
      { $match: { role: 'officer', isActive: true, region: { $ne: null } } },
      { $group: { _id: '$region', count: { $sum: 1 } } }
    ]);

    const countMap = new Map(officerCounts.map((item) => [String(item._id), item.count]));
    const enriched = regions.map((r) => ({
      ...r,
      officerCount: countMap.get(String(r._id)) || 0
    }));

    res.json({
      success: true,
      data: enriched
    });
  } catch (error) {
    next(error);
  }
};

export const createRegion = async (req, res, next) => {
  try {
    const { name, code, city, zones, contactEmail } = req.body;
    if (!name || !code || !city) {
      res.status(400);
      throw new Error('Region name, code, and city are required');
    }

    const parsedZones = Array.isArray(zones)
      ? zones.map((z) => String(z).trim()).filter(Boolean)
      : typeof zones === 'string'
        ? zones.split(',').map((z) => z.trim()).filter(Boolean)
        : [];

    const region = await Region.create({
      name,
      code,
      city,
      zones: parsedZones,
      contactEmail: contactEmail || ''
    });

    res.status(201).json({
      success: true,
      message: 'Region created successfully',
      data: region
    });
  } catch (error) {
    next(error);
  }
};

export const updateRegion = async (req, res, next) => {
  try {
    const region = await Region.findById(req.params.id);
    if (!region) {
      res.status(404);
      throw new Error('Region not found');
    }

    const { name, code, city, zones, contactEmail, isActive } = req.body;
    if (name !== undefined) region.name = name;
    if (code !== undefined) region.code = code;
    if (city !== undefined) region.city = city;
    if (contactEmail !== undefined) region.contactEmail = contactEmail;
    if (isActive !== undefined) region.isActive = Boolean(isActive);
    if (zones !== undefined) {
      region.zones = Array.isArray(zones)
        ? zones.map((z) => String(z).trim()).filter(Boolean)
        : String(zones).split(',').map((z) => z.trim()).filter(Boolean);
    }

    await region.save();

    res.json({
      success: true,
      message: 'Region updated successfully',
      data: region
    });
  } catch (error) {
    next(error);
  }
};

export const getViolationRules = async (req, res, next) => {
  try {
    const includeInactive = req.query.includeInactive === 'true' && req.user?.role === 'admin';
    const filter = includeInactive ? {} : { isActive: true };
    const rules = await ViolationRule.find(filter).sort({ code: 1 });

    res.json({
      success: true,
      data: rules
    });
  } catch (error) {
    next(error);
  }
};

export const createViolationRule = async (req, res, next) => {
  try {
    const { code, title, category, baseFine, demeritPoints, severity, description } = req.body;
    if (!code || !title || !category || baseFine === undefined) {
      res.status(400);
      throw new Error('Rule code, title, category, and base fine are required');
    }

    const rule = await ViolationRule.create({
      code,
      title,
      category,
      baseFine: Number(baseFine),
      demeritPoints: Number(demeritPoints || 1),
      severity: severity || 'medium',
      description: description || ''
    });

    res.status(201).json({
      success: true,
      message: 'Violation rule added to fee schedule',
      data: rule
    });
  } catch (error) {
    next(error);
  }
};

export const updateViolationRule = async (req, res, next) => {
  try {
    const rule = await ViolationRule.findById(req.params.id);
    if (!rule) {
      res.status(404);
      throw new Error('Violation rule not found');
    }

    const { title, category, baseFine, demeritPoints, severity, description, isActive } = req.body;
    if (title !== undefined) rule.title = title;
    if (category !== undefined) rule.category = category;
    if (baseFine !== undefined) rule.baseFine = Number(baseFine);
    if (demeritPoints !== undefined) rule.demeritPoints = Number(demeritPoints);
    if (severity !== undefined) rule.severity = severity;
    if (description !== undefined) rule.description = description;
    if (isActive !== undefined) rule.isActive = Boolean(isActive);

    await rule.save();

    res.json({
      success: true,
      message: 'Violation rule updated',
      data: rule
    });
  } catch (error) {
    next(error);
  }
};
