import { FACTORS } from '../constants/factors.js';

/**
 * Calculates monthly and annual carbon footprint breakdown and peak contributor.
 */
export const calculateCarbonFootprint = ({
  electricityKwh,
  commuteKm,
  transportMode,
  cookingFuelType = 'lpg',
  cylinderDays = 45,
  pngScm = 0
}) => {
  const safeElectricity = Number.isFinite(electricityKwh) && electricityKwh > 0 ? electricityKwh : 0;
  const safeCommuteKm = Number.isFinite(commuteKm) && commuteKm > 0 ? commuteKm : 0;
  const safeCylinderDays = Number.isFinite(cylinderDays) && cylinderDays > 0 ? cylinderDays : 0;
  const safePngScm = Number.isFinite(pngScm) && pngScm > 0 ? pngScm : 0;

  const rawEnergyCo2 = safeElectricity * FACTORS.electricityPerKWh;
  const commuteFactor = FACTORS.commutePerKm[transportMode] ?? FACTORS.commutePerKm.car;
  const rawCommuteCo2 = safeCommuteKm * 30 * commuteFactor;

  let rawCookingCo2 = 0;
  if (cookingFuelType === 'png') {
    rawCookingCo2 = safePngScm * FACTORS.pngPerScm;
  } else if (cookingFuelType === 'lpg' && safeCylinderDays > 0) {
    rawCookingCo2 = (30 / safeCylinderDays) * FACTORS.lpgPerCylinder;
  }

  const energyCo2 = Number(rawEnergyCo2.toFixed(1));
  const commuteCo2 = Number(rawCommuteCo2.toFixed(1));
  const lpgCo2 = Number(rawCookingCo2.toFixed(1));

  const totalMonthlyRaw = rawEnergyCo2 + rawCommuteCo2 + rawCookingCo2;
  const totalMonthlyKg = Number(totalMonthlyRaw.toFixed(1));
  const annualTonnes = Number(((totalMonthlyRaw * 12) / 1000).toFixed(2));

  const contributors = [
    { label: 'Electricity', value: energyCo2 },
    { label: 'Commute', value: commuteCo2 },
    { label: 'Cooking Fuel', value: lpgCo2 }
  ];
  const highestContributor = contributors.sort((a, b) => b.value - a.value)[0].label;

  return {
    emissions: {
      energyCo2,
      commuteCo2,
      lpgCo2,
      totalMonthlyKg,
      annualTonnes
    },
    highestContributor
  };
};
