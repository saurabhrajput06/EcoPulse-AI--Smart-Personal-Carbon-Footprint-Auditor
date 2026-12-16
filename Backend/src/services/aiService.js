import { GoogleGenerativeAI } from '@google/generative-ai';

let genAI = null;

const getGenAI = () => {
  if (!genAI && process.env.GEMINI_API_KEY) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return genAI;
};

export const generateEcoPlan = async ({
  totalMonthlyCarbon,
  electricityCarbon,
  electricityKWh,
  commuteCarbon,
  commuteKm,
  commuteMode,
  lpgCarbon,
  lpgDays
}) => {
  try {
    const ai = getGenAI();
    if (!ai) {
      throw new Error('GEMINI_API_KEY is not configured');
    }

    const lpgSummary =
      lpgDays > 0
        ? `1 cylinder (14.2 kg) every ${lpgDays} days`
        : 'No LPG used (electric/induction cooking)';

    const prompt = `
      The user has a monthly carbon footprint of ${totalMonthlyCarbon.toFixed(1)} kg CO2.
      Breakdown:
      - Electricity (Scope 2): ${electricityCarbon.toFixed(1)} kg CO2 (${electricityKWh} kWh/month)
      - Travel: ${commuteCarbon.toFixed(1)} kg CO2 (${commuteKm} km/day via ${commuteMode})
      - Cooking Gas / LPG (Scope 1): ${lpgCarbon.toFixed(1)} kg CO2 (${lpgSummary})

      Provide a concise 30-day eco action plan with exactly 3 bullet points on how to reduce this specific emission. Keep each point brief, actionable, and practical.
    `;

    const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const model = ai.getGenerativeModel({ model: modelName });
    const result = await model.generateContent(prompt);
    const response = await result.response;

    return response.text();
  } catch (apiError) {
    console.warn('Gemini API high demand / error, using smart fallback plan:', apiError.message);
    const commuteTip =
      commuteMode === 'bus' || commuteMode === 'metro'
        ? `Combine errands or work remotely 1–2 days per week to trim your ${commuteMode} commute by ~${Math.round(commuteCarbon * 0.2)} kg CO2.`
        : `Carpool or shift 2 days of your ${commuteMode} commute to public transit to cut ~${Math.round(commuteCarbon * 0.2)} kg CO2.`;
    const lpgTip =
      lpgDays > 0
        ? `Use pressure cookers, pot lids, and properly sized burner flames to reduce LPG consumption by ~${Math.round(lpgCarbon * 0.15)} kg CO2/month.`
        : `Continue using electric/induction cooking paired with energy-efficient cookware to keep Scope 1 cooking emissions at zero.`;
    return `• Shift ${Math.round(electricityKWh * 0.15)} kWh of peak electricity consumption by unplugging idle appliances and optimizing AC cooling.\n• ${commuteTip}\n• ${lpgTip}`;
  }
};
