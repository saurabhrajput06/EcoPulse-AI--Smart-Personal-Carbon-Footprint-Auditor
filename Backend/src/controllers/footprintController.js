import { calculateCarbonFootprint } from '../models/footprintModel.js';
import { generateEcoPlan } from '../services/aiService.js';

/**
 * Controller to handle carbon footprint calculation request
 */
export const calculateFootprint = async (req, res) => {
  try {
    const { electricityKWh = 0, commuteKm = 0, commuteMode = 'car', diet = 'vegetarian' } = req.body;

    // 1. Model calculations
    const footprintData = calculateCarbonFootprint({
      electricityKWh: Number(electricityKWh),
      commuteKm: Number(commuteKm),
      commuteMode,
      diet
    });

    // 2. AI Action Plan generation (with fallback)
    const aiPlan = await generateEcoPlan({
      totalMonthlyCarbon: footprintData.totalMonthlyCarbon,
      electricityCarbon: footprintData.electricityCarbon,
      electricityKWh: Number(electricityKWh),
      commuteCarbon: footprintData.commuteCarbon,
      commuteKm: Number(commuteKm),
      commuteMode,
      dietCarbon: footprintData.dietCarbon,
      diet
    });

    // 3. Return JSON response (identical structure)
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
