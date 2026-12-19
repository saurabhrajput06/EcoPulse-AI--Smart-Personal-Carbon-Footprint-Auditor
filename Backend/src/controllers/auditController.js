import mongoose from 'mongoose';
import AuditRecord from '../models/AuditRecord.js';
import { FACTORS } from '../constants/factors.js';
import { calculateCarbonFootprint } from '../utils/calculator.js';
import { generateEcoPlan } from '../services/aiService.js';

const computeHistoryStats = (audits) => {
  const totalAudits = audits.length;
  const sumMonthly = audits.reduce((acc, item) => acc + item.emissions.totalMonthlyKg, 0);
  const averageMonthlyKg = totalAudits > 0 ? Number((sumMonthly / totalAudits).toFixed(1)) : 0;
  const latestMonthlyKg = totalAudits > 0 ? audits[0].emissions.totalMonthlyKg : 0;
  const previousMonthlyKg = totalAudits > 1 ? audits[1].emissions.totalMonthlyKg : null;
  const trendDeltaKg =
    previousMonthlyKg !== null
      ? Number((latestMonthlyKg - previousMonthlyKg).toFixed(1))
      : null;

  return {
    totalAudits,
    averageMonthlyKg,
    latestMonthlyKg,
    trendDeltaKg
  };
};

/**
 * POST /api/audit/calculate
 * Validates inputs, calculates carbon footprint, generates AI tips, and saves to AuditRecord.
 */
export const calculateAudit = async (req, res) => {
  try {
    const body = req.body ?? {};
    const rawElectricity = body.electricityKwh ?? body.electricityKWh ?? 0;
    const rawCommuteKm = body.commuteKm ?? 0;
    const transportMode = body.transportMode ?? body.commuteMode ?? 'car';
    const rawCylinderDays = body.cylinderDays ?? body.lpgDays ?? 45;
    const rawPngScm = body.pngScm ?? 0;

    let cookingFuelType = body.cookingFuelType;
    if (!cookingFuelType) {
      cookingFuelType = Number(rawCylinderDays) === 0 ? 'electric' : 'lpg';
    }

    const electricityKwh = Number(rawElectricity);
    const commuteKm = Number(rawCommuteKm);
    const cylinderDays = Number(rawCylinderDays);
    const pngScm = Number(rawPngScm);

    if (!Number.isFinite(electricityKwh) || electricityKwh < 0) {
      return res.status(400).json({ error: 'electricityKwh must be a non-negative number' });
    }
    if (!Number.isFinite(commuteKm) || commuteKm < 0) {
      return res.status(400).json({ error: 'commuteKm must be a non-negative number' });
    }
    if (!Object.hasOwn(FACTORS.commutePerKm, transportMode)) {
      return res.status(400).json({ error: `Invalid transportMode: ${transportMode}` });
    }
    if (!['lpg', 'png', 'electric'].includes(cookingFuelType)) {
      return res.status(400).json({ error: `Invalid cookingFuelType: ${cookingFuelType}` });
    }
    if (cookingFuelType === 'lpg' && (!Number.isFinite(cylinderDays) || cylinderDays < 0)) {
      return res.status(400).json({ error: 'cylinderDays must be a non-negative number' });
    }
    if (cookingFuelType === 'png' && (!Number.isFinite(pngScm) || pngScm < 0)) {
      return res.status(400).json({ error: 'pngScm must be a non-negative number' });
    }

    const effectiveCylinderDays = cookingFuelType === 'lpg' ? cylinderDays : 0;
    const effectivePngScm = cookingFuelType === 'png' ? pngScm : 0;

    const { emissions, highestContributor } = calculateCarbonFootprint({
      electricityKwh,
      commuteKm,
      transportMode,
      cookingFuelType,
      cylinderDays: effectiveCylinderDays,
      pngScm: effectivePngScm
    });

    const aiRecommendations = await generateEcoPlan({
      totalMonthlyKg: emissions.totalMonthlyKg,
      energyCo2: emissions.energyCo2,
      electricityKwh,
      commuteCo2: emissions.commuteCo2,
      commuteKm,
      transportMode,
      lpgCo2: emissions.lpgCo2,
      cookingFuelType,
      cylinderDays: effectiveCylinderDays,
      pngScm: effectivePngScm,
      highestContributor
    });

    const record = await AuditRecord.create({
      user: req.user?._id || null,
      electricityKwh,
      commuteKm,
      transportMode,
      cookingFuelType,
      cylinderDays: effectiveCylinderDays,
      pngScm: effectivePngScm,
      emissions,
      highestContributor,
      aiRecommendations
    });

    return res.status(201).json({
      id: record._id,
      electricityKwh: record.electricityKwh,
      commuteKm: record.commuteKm,
      transportMode: record.transportMode,
      cookingFuelType: record.cookingFuelType,
      cylinderDays: record.cylinderDays,
      pngScm: record.pngScm,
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

    return res.status(200).json({
      audits,
      stats: computeHistoryStats(audits)
    });
  } catch (error) {
    console.error('Audit History Error:', error);
    return res.status(500).json({ error: 'Failed to load audit history' });
  }
};

/**
 * DELETE /api/audit/history
 * Deletes all saved AuditRecord documents belonging to the authenticated user.
 */
export const clearAuditHistory = async (req, res) => {
  try {
    const result = await AuditRecord.deleteMany({ user: req.user._id });
    return res.status(200).json({
      deletedCount: result.deletedCount,
      message: 'All audit history cleared'
    });
  } catch (error) {
    console.error('Clear Audit History Error:', error);
    return res.status(500).json({ error: 'Failed to clear audit history' });
  }
};

/**
 * DELETE /api/audit/:id
 * Deletes a single AuditRecord owned by the authenticated user.
 */
export const deleteAuditById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid audit record ID' });
    }

    const deleted = await AuditRecord.findOneAndDelete({
      _id: id,
      user: req.user._id
    });

    if (!deleted) {
      return res.status(404).json({ error: 'Audit record not found' });
    }

    return res.status(200).json({
      deletedId: id,
      message: 'Audit deleted'
    });
  } catch (error) {
    console.error('Delete Audit Error:', error);
    return res.status(500).json({ error: 'Failed to delete audit record' });
  }
};
