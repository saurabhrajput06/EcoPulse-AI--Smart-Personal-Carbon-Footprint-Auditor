import { GoogleGenerativeAI } from '@google/generative-ai';

let genAI = null;

const getGenAI = () => {
  if (!genAI && process.env.GEMINI_API_KEY) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return genAI;
};

const buildCookingSummary = ({ cookingFuelType, cylinderDays, pngScm }) => {
  if (cookingFuelType === 'png') {
    return `PNG Gas Line (${pngScm} SCM/month)`;
  }
  if (cookingFuelType === 'electric' || (cookingFuelType === 'lpg' && cylinderDays <= 0)) {
    return 'Electric / Induction cooking (0 direct CO2)';
  }
  return `LPG Cylinder (1 x 14.2 kg cylinder every ${cylinderDays} days)`;
};

const buildFallbackRecommendations = ({
  electricityKwh,
  energyCo2,
  commuteCo2,
  transportMode,
  lpgCo2,
  cookingFuelType,
  cylinderDays,
  pngScm
}) => {
  const savedKwh = Math.max(5, Math.round(electricityKwh * 0.15));
  const savedEnergyCo2 = Math.max(4, Math.round(energyCo2 * 0.15));
  const ledSavedKwh = Math.max(4, Math.round(electricityKwh * 0.08));
  const ledSavedCo2 = Math.max(3, Math.round(ledSavedKwh * 0.82));

  const commuteTipPrimary =
    transportMode === 'bus' || transportMode === 'metro'
      ? `Combine errands or work remotely 1–2 days/week to trim your ${transportMode} commute by ~${Math.round(commuteCo2 * 0.2)} kg CO2/month.`
      : `Carpool or shift 2 days/week from ${transportMode} to Metro/bus to cut ~${Math.round(commuteCo2 * 0.2)} kg CO2/month.`;

  const commuteTipSecondary =
    transportMode === 'car' || transportMode === 'bike'
      ? `Maintain proper tyre pressure and switch off your engine at signals over 30s to save ~${Math.max(2, Math.round(commuteCo2 * 0.08))} kg CO2/month.`
      : `Walk or cycle for short neighborhood trips under 2 km instead of motorized rides to cut ~2–4 kg CO2/month.`;

  let cookingTipPrimary;
  let cookingTipSecondary;

  if (cookingFuelType === 'png') {
    const savedScm = Math.max(2, Math.round(pngScm * 0.15));
    cookingTipPrimary = `Use pressure cookers, covered lids, and low-simmer flames on your PNG stove to cut ~${savedScm} SCM (~${Math.max(3, Math.round(lpgCo2 * 0.15))} kg CO2/month).`;
    cookingTipSecondary = `Pre-soak pulses for 20 minutes and use an electric kettle or insulated flask for hot water to save another ~${Math.max(1, Math.round(pngScm * 0.08))} SCM/month.`;
  } else if (cookingFuelType === 'electric' || cylinderDays <= 0) {
    cookingTipPrimary = `Keep using induction/electric cooking paired with flat-bottomed cookware to keep direct cooking fuel CO2 at zero.`;
    cookingTipSecondary = `Batch-cook meals and use lids on induction pans to reduce kitchen electricity draw by ~5–8 kWh/month.`;
  } else {
    cookingTipPrimary = `Use pressure cookers, covered lids, and matched burner sizes to stretch your LPG cylinder by ~6 days and save ~${Math.max(3, Math.round(lpgCo2 * 0.15))} kg CO2/month.`;
    cookingTipSecondary = `Pre-soak lentils and rice for 20 minutes and shift water boiling to an electric kettle or thermos to cut another ~${Math.max(2, Math.round(lpgCo2 * 0.08))} kg CO2/month.`;
  }

  return [
    `Set AC to 24–26°C with ceiling fans on and unplug standby electronics to cut ~${savedKwh} kWh (~${savedEnergyCo2} kg CO2/month).`,
    `Replace remaining old bulbs with LEDs and run washing machines on cold, full-load cycles to save ~${ledSavedKwh} kWh (~${ledSavedCo2} kg CO2/month).`,
    commuteTipPrimary,
    commuteTipSecondary,
    cookingTipPrimary,
    cookingTipSecondary
  ];
};

const parseRecommendations = (text, fallback) => {
  const cleanedLines = text
    .split('\n')
    .map((line) =>
      line
        .replace(/^\s*(?:[-*•]+|\d+[.)])\s*/, '')
        .replace(/\*\*/g, '')
        .trim()
    )
    .filter(Boolean);

  const tips = cleanedLines.slice(0, 6);
  while (tips.length < 6) {
    tips.push(fallback[tips.length]);
  }
  return tips;
};

/**
 * Generates 6 quantified 30-day eco reduction tips via Gemini with a deterministic fallback.
 */
export const generateEcoPlan = async ({
  totalMonthlyKg,
  energyCo2,
  electricityKwh,
  commuteCo2,
  commuteKm,
  transportMode,
  lpgCo2,
  cookingFuelType = 'lpg',
  cylinderDays = 45,
  pngScm = 0
}) => {
  const fallback = buildFallbackRecommendations({
    electricityKwh,
    energyCo2,
    commuteCo2,
    transportMode,
    lpgCo2,
    cookingFuelType,
    cylinderDays,
    pngScm
  });

  try {
    const ai = getGenAI();
    if (!ai) {
      throw new Error('GEMINI_API_KEY is not configured');
    }

    const cookingSummary = buildCookingSummary({ cookingFuelType, cylinderDays, pngScm });

    const prompt = `
      The user in India has a monthly carbon footprint of ${totalMonthlyKg.toFixed(1)} kg CO2.
      Breakdown:
      - Electricity (Scope 2): ${energyCo2.toFixed(1)} kg CO2 (${electricityKwh} kWh/month)
      - Commute: ${commuteCo2.toFixed(1)} kg CO2 (${commuteKm} km/day via ${transportMode})
      - Cooking Fuel (Scope 1): ${lpgCo2.toFixed(1)} kg CO2 (${cookingSummary})

      Provide a 30-day eco action plan with EXACTLY 6 concise, quantified, practical suggestions (2 for electricity/home, 2 for commute/mobility, 2 for cooking fuel/daily habits). Output 6 lines only, one suggestion per line, with no intro or outro text.
    `;

    const modelName = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
    const model = ai.getGenerativeModel({ model: modelName });
    const result = await model.generateContent(prompt);
    const response = await result.response;

    return parseRecommendations(response.text(), fallback);
  } catch (apiError) {
    console.warn('Gemini API high demand / error, using smart fallback plan:', apiError.message);
    return fallback;
  }
};
