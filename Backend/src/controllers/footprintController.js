import { FACTORS } from '../constants/factors.js';
import { calculateCarbonFootprint } from '../utils/calculator.js';
import { generateEcoPlan } from '../services/aiService.js';

export const calculateFootprint = async (req, res) => {
  try {
    const {
      electricityKWh = 0,
      commuteKm = 0,
      commuteMode = 'car',
      lpgDays = 45
    } = req.body ?? {};

    const parsedElectricity = Number(electricityKWh);
    const parsedCommuteKm = Number(commuteKm);
    const parsedLpgDays = Number(lpgDays);

    if (!Number.isFinite(parsedElectricity) || parsedElectricity < 0) {
      return res.status(400).json({ error: 'electricityKWh must be a non-negative number' });
    }
    if (!Number.isFinite(parsedCommuteKm) || parsedCommuteKm < 0) {
      return res.status(400).json({ error: 'commuteKm must be a non-negative number' });
    }
    if (!Number.isFinite(parsedLpgDays) || parsedLpgDays < 0) {
      return res.status(400).json({ error: 'lpgDays must be a non-negative number' });
    }
    if (!Object.hasOwn(FACTORS.commutePerKm, commuteMode)) {
      return res.status(400).json({ error: `Invalid commuteMode: ${commuteMode}` });
    }

    const footprintData = calculateCarbonFootprint({
      electricityKWh: parsedElectricity,
      commuteKm: parsedCommuteKm,
      commuteMode,
      lpgDays: parsedLpgDays
    });

    const aiPlan = await generateEcoPlan({
      totalMonthlyCarbon: footprintData.totalMonthlyCarbon,
      electricityCarbon: footprintData.electricityCarbon,
      electricityKWh: parsedElectricity,
      commuteCarbon: footprintData.commuteCarbon,
      commuteKm: parsedCommuteKm,
      commuteMode,
      lpgCarbon: footprintData.lpgCarbon,
      lpgDays: parsedLpgDays
    });

    res.json({
      breakdown: footprintData.breakdown,
      totalMonthly: footprintData.totalMonthly,
      totalYearlyTonnes: footprintData.totalYearlyTonnes,
      aiPlan
    });

  } catch (error) {
    console.error('Server Calculation Error:', error);
    res.status(500).json({ error: 'Failed to process carbon footprint' });
  }
};
