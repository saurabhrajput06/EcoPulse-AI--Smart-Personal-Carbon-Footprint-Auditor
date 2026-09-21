import { FACTORS } from '../constants/factors.js';

/**
 * Calculates monthly and yearly carbon footprint breakdown
 * @param {Object} data - Input factors (electricityKWh, commuteKm, commuteMode, diet)
 * @returns {Object} Calculated emission values and formatted totals
 */
export const calculateCarbonFootprint = ({ electricityKWh, commuteKm, commuteMode, diet }) => {
  const electricityCarbon = (electricityKWh || 0) * FACTORS.electricityPerKWh;
  const commuteFactor = FACTORS.commutePerKm[commuteMode] || FACTORS.commutePerKm.car;
  const commuteCarbon = (commuteKm || 0) * 30 * commuteFactor;
  const dietFactor = FACTORS.dietType[diet] || FACTORS.dietType.vegetarian;
  const dietCarbon = dietFactor * 30;

  const totalMonthlyCarbon = electricityCarbon + commuteCarbon + dietCarbon;
  const totalYearlyCarbon = (totalMonthlyCarbon * 12) / 1000;

  return {
    electricityCarbon,
    commuteCarbon,
    dietCarbon,
    totalMonthlyCarbon,
    totalYearlyCarbon,
    breakdown: {
      electricity: Number(electricityCarbon.toFixed(1)),
      commute: Number(commuteCarbon.toFixed(1)),
      diet: Number(dietCarbon.toFixed(1)),
    },
    totalMonthly: Number(totalMonthlyCarbon.toFixed(1)),
    totalYearlyTonnes: Number(totalYearlyCarbon.toFixed(2)),
  };
};
