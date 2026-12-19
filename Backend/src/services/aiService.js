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
  pngScm,
  highestContributor
}) => {
  const savedKwh = Math.max(5, Math.round(electricityKwh * 0.15));
  const savedEnergyCo2 = Math.max(4, Math.round(energyCo2 * 0.15));
  const ledSavedKwh = Math.max(4, Math.round(electricityKwh * 0.08));
  const ledSavedCo2 = Math.max(3, Math.round(ledSavedKwh * 0.82));

  const electricityTips = [
    `[Electricity] Set AC to 24–26°C with ceiling fans on and unplug standby electronics to cut ~${savedKwh} kWh (~${savedEnergyCo2} kg CO2/month).`,
    `[Electricity] Replace remaining old bulbs with LEDs and run washing machines on cold, full-load cycles to save ~${ledSavedKwh} kWh (~${ledSavedCo2} kg CO2/month).`
  ];

  const commuteTips = [
    transportMode === 'bus' || transportMode === 'metro'
      ? `[Commute] Combine errands or work remotely 1–2 days/week to trim your ${transportMode} commute by ~${Math.max(2, Math.round(commuteCo2 * 0.2))} kg CO2/month.`
      : `[Commute] Carpool or shift 2 days/week from ${transportMode} to Metro/bus to cut ~${Math.max(3, Math.round(commuteCo2 * 0.2))} kg CO2/month.`,
    transportMode === 'car' || transportMode === 'bike'
      ? `[Commute] Maintain proper tyre pressure and switch off your engine at signals over 30s to save ~${Math.max(2, Math.round(commuteCo2 * 0.08))} kg CO2/month.`
      : `[Commute] Walk or cycle for short neighborhood trips under 2 km instead of motorized rides to cut ~3 kg CO2/month.`
  ];

  let cookingTips;
  if (cookingFuelType === 'png') {
    const savedScm = Math.max(2, Math.round(pngScm * 0.15));
    const savedPngCo2 = Math.max(3, Math.round(lpgCo2 * 0.15));
    const savedScm2 = Math.max(1, Math.round(pngScm * 0.08));
    cookingTips = [
      `[Cooking] Use pressure cookers, covered lids, and low-simmer flames on your PNG stove to cut ~${savedScm} SCM (~${savedPngCo2} kg CO2/month).`,
      `[Cooking] Pre-soak pulses for 20 minutes and use an electric kettle or insulated flask for hot water to save ~${savedScm2} SCM (~${Math.max(2, Math.round(savedScm2 * 2))} kg CO2/month).`
    ];
  } else if (cookingFuelType === 'electric' || cylinderDays <= 0) {
    cookingTips = [
      `[Cooking] Keep using induction cooking paired with flat-bottomed cookware to keep direct cooking emissions at 0 kg CO2/month.`,
      `[Cooking] Batch-cook meals and use lids on induction pans to reduce kitchen electricity draw by ~5 kg CO2/month.`
    ];
  } else {
    cookingTips = [
      `[Cooking] Use pressure cookers, covered lids, and matched burner sizes to stretch your LPG cylinder by ~6 days and save ~${Math.max(3, Math.round(lpgCo2 * 0.15))} kg CO2/month.`,
      `[Cooking] Pre-soak lentils and rice for 20 minutes and shift water boiling to an electric kettle or thermos to cut ~${Math.max(2, Math.round(lpgCo2 * 0.08))} kg CO2/month.`
    ];
  }

  // Order peak contributor tips first
  if (highestContributor === 'Commute') {
    return [...commuteTips, ...electricityTips, ...cookingTips];
  }
  if (highestContributor === 'Cooking Fuel' || highestContributor === 'LPG') {
    return [...cookingTips, ...electricityTips, ...commuteTips];
  }
  return [...electricityTips, ...commuteTips, ...cookingTips];
};

const normalizeCategoryTag = (line) => {
  const match = line.match(/^\[([^\]]+)\]\s*(.*)$/);
  if (!match) return line;

  const rawTag = match[1].toLowerCase();
  const rest = match[2].trim();
  if (rawTag.includes('electr') || rawTag.includes('energy') || rawTag.includes('home')) {
    return `[Electricity] ${rest}`;
  }
  if (rawTag.includes('commut') || rawTag.includes('travel') || rawTag.includes('transport')) {
    return `[Commute] ${rest}`;
  }
  if (rawTag.includes('cook') || rawTag.includes('lpg') || rawTag.includes('png') || rawTag.includes('gas')) {
    return `[Cooking] ${rest}`;
  }
  return rest;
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
    .filter(Boolean)
    .map(normalizeCategoryTag);

  const tips = cleanedLines.slice(0, 6);
  while (tips.length < 6) {
    tips.push(fallback[tips.length]);
  }
  return tips;
};

/**
 * Generates 6 peak-focused, quantified 30-day eco reduction tips via Gemini with a deterministic fallback.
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
  pngScm = 0,
  highestContributor = 'Electricity'
}) => {
  const fallback = buildFallbackRecommendations({
    electricityKwh,
    energyCo2,
    commuteCo2,
    transportMode,
    lpgCo2,
    cookingFuelType,
    cylinderDays,
    pngScm,
    highestContributor
  });

  try {
    const ai = getGenAI();
    if (!ai) {
      throw new Error('GEMINI_API_KEY is not configured');
    }

    const cookingSummary = buildCookingSummary({ cookingFuelType, cylinderDays, pngScm });
    const peakFocus =
      highestContributor === 'Cooking Fuel' || highestContributor === 'LPG'
        ? 'Cooking'
        : highestContributor;

    const prompt = `
      The user in India has a monthly carbon footprint of ${totalMonthlyKg.toFixed(1)} kg CO2.
      Highest Emission Contributor: ${peakFocus}
      Breakdown:
      - Electricity (Scope 2): ${energyCo2.toFixed(1)} kg CO2 (${electricityKwh} kWh/month)
      - Commute: ${commuteCo2.toFixed(1)} kg CO2 (${commuteKm} km/day via ${transportMode})
      - Cooking Fuel (Scope 1): ${lpgCo2.toFixed(1)} kg CO2 (${cookingSummary})

      Provide a 30-day eco action plan with EXACTLY 6 concise, practical, quantified tips.
      Focus 3 tips on the highest contributor (${peakFocus}), 2 tips on the second-largest contributor, and 1 tip on the remaining category.
      IMPORTANT FORMAT RULES:
      - Start EVERY line with exactly one tag: [Electricity], [Commute], or [Cooking]
      - Include an explicit monthly CO2 saving in every tip (e.g. "save ~15 kg CO2/month")
      - Output 6 lines only, one tip per line, with no numbering, no markdown bold, and no intro/outro text.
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
