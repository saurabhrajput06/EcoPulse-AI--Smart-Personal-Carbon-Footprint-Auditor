import { FACTORS } from '../constants/factors.js';

/**
 * Calculates monthly and yearly carbon footprint breakdown.
 */
export const calculateCarbonFootprint = ({ electricityKWh, commuteKm, commuteMode, lpgDays }) => {
  const safeElectricity = Number.isFinite(electricityKWh) && electricityKWh > 0 ? electricityKWh : 0;
  const safeCommuteKm = Number.isFinite(commuteKm) && commuteKm > 0 ? commuteKm : 0;
  const safeLpgDays = Number.isFinite(lpgDays) && lpgDays > 0 ? lpgDays : 0;

  const electricityCarbon = safeElectricity * FACTORS.electricityPerKWh;
  const commuteFactor = FACTORS.commutePerKm[commuteMode] ?? FACTORS.commutePerKm.car;
  const commuteCarbon = safeCommuteKm * 30 * commuteFactor;
  const lpgCarbon = safeLpgDays > 0 ? (30 / safeLpgDays) * FACTORS.lpgPerCylinder : 0;

  const totalMonthlyCarbon = electricityCarbon + commuteCarbon + lpgCarbon;
  const totalYearlyCarbon = (totalMonthlyCarbon * 12) / 1000;

  return {
    electricityCarbon,
    commuteCarbon,
    lpgCarbon,
    totalMonthlyCarbon,
    totalYearlyCarbon,
    breakdown: {
      electricity: Number(electricityCarbon.toFixed(1)),
      commute: Number(commuteCarbon.toFixed(1)),
      lpg: Number(lpgCarbon.toFixed(1)),
    },
    totalMonthly: Number(totalMonthlyCarbon.toFixed(1)),
    totalYearlyTonnes: Number(totalYearlyCarbon.toFixed(2)),
  };
};
