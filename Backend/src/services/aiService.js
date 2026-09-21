import { GoogleGenAI } from '@google/genai';

let aiClient = null;

const getAiClient = () => {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return aiClient;
};

/**
 * Generates 30-day eco action plan with Gemini AI, with fallback on API limits or errors
 */
export const generateEcoPlan = async ({
  totalMonthlyCarbon,
  electricityCarbon,
  electricityKWh,
  commuteCarbon,
  commuteKm,
  commuteMode,
  dietCarbon,
  diet
}) => {
  try {
    const ai = getAiClient();
    if (!ai) {
      throw new Error('GEMINI_API_KEY is not configured');
    }

    const prompt = `
      The user has a monthly carbon footprint of ${totalMonthlyCarbon.toFixed(1)} kg CO2.
      Breakdown:
      - Electricity: ${electricityCarbon.toFixed(1)} kg CO2 (${electricityKWh} kWh/month)
      - Travel: ${commuteCarbon.toFixed(1)} kg CO2 (${commuteKm} km/day via ${commuteMode})
      - Diet: ${dietCarbon.toFixed(1)} kg CO2 (${diet})

      Provide a concise 30-day eco action plan with exactly 3 bullet points on how to reduce this specific emission. Keep each point brief, actionable, and practical.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-1.5-flash',
      contents: prompt,
    });

    return response.text;
  } catch (apiError) {
    console.warn('Gemini API high demand / error, using smart fallback plan:', apiError.message);
    // Seamless Fallback Plan (ensures UI never breaks)
    return `• Shift ${Math.round(electricityKWh * 0.15)} kWh of peak electricity consumption by unplugging idle appliances and optimizing AC cooling.\n• Carpool or shift 2 days of your ${commuteMode} commute to public transit to cut ~${Math.round(commuteCarbon * 0.2)} kg CO2.\n• Incorporate 2 plant-forward meal days per week to immediately offset diet-related emissions.`;
  }
};
