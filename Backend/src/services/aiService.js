import { GoogleGenerativeAI } from '@google/generative-ai';

let genAI = null;

const getGenAI = () => {
  if (!genAI && process.env.GEMINI_API_KEY) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return genAI;
};

const buildFallbackRecommendations = ({
  electricityKwh,
  energyCo2,
  commuteCo2,
  transportMode,
  lpgCo2,
  cylinderDays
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

  const lpgTipPrimary =
    cylinderDays > 0
      ? `Use pressure cookers, covered lids, and matched burner sizes to stretch your cylinder by ~6 days and save ~${Math.max(3, Math.round(lpgCo2 * 0.15))} kg CO2/month.`
      : `Keep using electric/induction cooking paired with flat-bottomed cookware to maintain 0 kg CO2 from LPG.`;

  const lpgTipSecondary =
    cylinderDays > 0
      ? `Pre-soak lentils and rice for 20 minutes and shift water boiling to an electric kettle or thermos to cut another ~${Math.max(2, Math.round(lpgCo2 * 0.08))} kg CO2/month.`
      : `Run heavy kitchen appliances during daylight/off-peak hours and keep refrigerator coils clean to save ~5–8 kWh/month.`;

  return [
    `Set AC to 24–26°C with ceiling fans on and unplug standby electronics to cut ~${savedKwh} kWh (~${savedEnergyCo2} kg CO2/month).`,
    `Replace remaining old bulbs with LEDs and run washing machines on cold, full-load cycles to save ~${ledSavedKwh} kWh (~${ledSavedCo2} kg CO2/month).`,
    commuteTipPrimary,
    commuteTipSecondary,
    lpgTipPrimary,
    lpgTipSecondary
  ];
};

const parseRecommendations = (text, fallback) => {
  const cleanedLines = text
    .split('\n')
    .map((line) => line.replace(/^\s*(?:[-*•]+|\d+[.)])\s*/, '').trim())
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
  cylinderDays
}) => {
  const fallback = buildFallbackRecommendations({
    electricityKwh,
    energyCo2,
    commuteCo2,
    transportMode,
    lpgCo2,
    cylinderDays
  });

  try {
    const ai = getGenAI();
    if (!ai) {
      throw new Error('GEMINI_API_KEY is not configured');
    }

    const lpgSummary =
      cylinderDays > 0
        ? `1 domestic cylinder (14.2 kg) every ${cylinderDays} days`
        : 'No LPG used (electric/induction cooking)';

    const prompt = `
      The user in India has a monthly carbon footprint of ${totalMonthlyKg.toFixed(1)} kg CO2.
      Breakdown:
      - Electricity (Scope 2): ${energyCo2.toFixed(1)} kg CO2 (${electricityKwh} kWh/month)
      - Commute: ${commuteCo2.toFixed(1)} kg CO2 (${commuteKm} km/day via ${transportMode})
      - Cooking Gas / LPG (Scope 1): ${lpgCo2.toFixed(1)} kg CO2 (${lpgSummary})

      Provide a 30-day eco action plan with EXACTLY 6 concise, quantified, practical suggestions (2 for electricity/home, 2 for commute/mobility, 2 for cooking gas/daily habits). Output 6 lines only, one suggestion per line, with no intro or outro text.
    `;

    const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const model = ai.getGenerativeModel({ model: modelName });
    const result = await model.generateContent(prompt);
    const response = await result.response;

    return parseRecommendations(response.text(), fallback);
  } catch (apiError) {
    console.warn('Gemini API high demand / error, using smart fallback plan:', apiError.message);
    return fallback;
  }
};
