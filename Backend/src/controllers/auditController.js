import AuditRecord from '../models/AuditRecord.js';
import { FACTORS } from '../constants/factors.js';
import { calculateCarbonFootprint } from '../utils/calculator.js';
import { generateEcoPlan } from '../services/aiService.js';

/**
 * POST /api/audit/calculate
 * Validates inputs, calculates carbon footprint, generates 3 AI tips, and saves to AuditRecord.
 */
export const calculateAudit = async (req, res) => {
  try {
    const body = req.body ?? {};
    const rawElectricity = body.electricityKwh ?? body.electricityKWh ?? 0;
    const rawCommuteKm = body.commuteKm ?? 0;
    const transportMode = body.transportMode ?? body.commuteMode ?? 'car';
    const rawCylinderDays = body.cylinderDays ?? body.lpgDays ?? 45;

    const electricityKwh = Number(rawElectricity);
    const commuteKm = Number(rawCommuteKm);
    const cylinderDays = Number(rawCylinderDays);

    if (!Number.isFinite(electricityKwh) || electricityKwh < 0) {
      return res.status(400).json({ error: 'electricityKwh must be a non-negative number' });
    }
    if (!Number.isFinite(commuteKm) || commuteKm < 0) {
      return res.status(400).json({ error: 'commuteKm must be a non-negative number' });
    }
    if (!Number.isFinite(cylinderDays) || cylinderDays < 0) {
      return res.status(400).json({ error: 'cylinderDays must be a non-negative number' });
    }
    if (!Object.hasOwn(FACTORS.commutePerKm, transportMode)) {
      return res.status(400).json({ error: `Invalid transportMode: ${transportMode}` });
    }

    const { emissions, highestContributor } = calculateCarbonFootprint({
      electricityKwh,
      commuteKm,
      transportMode,
      cylinderDays
    });

    const aiRecommendations = await generateEcoPlan({
      totalMonthlyKg: emissions.totalMonthlyKg,
      energyCo2: emissions.energyCo2,
      electricityKwh,
      commuteCo2: emissions.commuteCo2,
      commuteKm,
      transportMode,
      lpgCo2: emissions.lpgCo2,
      cylinderDays
    });

    const record = await AuditRecord.create({
      user: req.user?._id || null,
      electricityKwh,
      commuteKm,
      transportMode,
      cylinderDays,
      emissions,
      highestContributor,
      aiRecommendations
    });

    return res.status(201).json({
      id: record._id,
      electricityKwh: record.electricityKwh,
      commuteKm: record.commuteKm,
      transportMode: record.transportMode,
      cylinderDays: record.cylinderDays,
      emissions: record.emissions,
      highestContributor: record.highestContributor,
      aiRecommendations: record.aiRecommendations,
      createdAt: record.createdAt,
      savedToHistory: Boolean(req.user)
    });
  } catch (error) {
    console.error('Audit Calculation Error:', error);
    return res.status(500).json({ error: 'Failed to process carbon audit' });
  }
};

/**
 * GET /api/audit/history
 * Returns all past AuditRecord entries for the authenticated user plus trend stats.
 */
export const getAuditHistory = async (req, res) => {
  try {
    const audits = await AuditRecord.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    const totalAudits = audits.length;
    const sumMonthly = audits.reduce((acc, item) => acc + item.emissions.totalMonthlyKg, 0);
    const averageMonthlyKg = totalAudits > 0 ? Number((sumMonthly / totalAudits).toFixed(1)) : 0;
    const latestMonthlyKg = totalAudits > 0 ? audits[0].emissions.totalMonthlyKg : 0;
    const previousMonthlyKg = totalAudits > 1 ? audits[1].emissions.totalMonthlyKg : null;
    const trendDeltaKg =
      previousMonthlyKg !== null
        ? Number((latestMonthlyKg - previousMonthlyKg).toFixed(1))
        : null;

    return res.status(200).json({
      audits,
      stats: {
        totalAudits,
        averageMonthlyKg,
        latestMonthlyKg,
        trendDeltaKg
      }
    });
  } catch (error) {
    console.error('Audit History Error:', error);
    return res.status(500).json({ error: 'Failed to load audit history' });
  }
};
