import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Car,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  Leaf,
  Sparkles,
  Zap
} from 'lucide-react';
import { calculateAuditRequest, API_BASE_URL } from '../services/api';
import { COMMUTE_OPTIONS, EMISSION_FACTORS } from '../constants/emissionConfig';
import AuditResultsCard from '../components/AuditResultsCard';
import AiPlanCard from '../components/AiPlanCard';

const getSliderBackground = (value, min, max, disabled = false) => {
  if (disabled) return '#e5e7eb';
  const clamped = Math.min(max, Math.max(min, value));
  const pct = ((clamped - min) / (max - min)) * 100;
  return `linear-gradient(to right, #15803d ${pct}%, #e5e7eb ${pct}%)`;
};

export default function AuditPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    electricityKwh: 140,
    commuteKm: 18,
    transportMode: 'bike',
    cookingFuelType: 'lpg',
    cylinderDays: 45,
    pngScm: 15
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const updateNumericField = (name, rawValue, min = 0, max = 5000) => {
    const parsed = rawValue === '' ? 0 : Number(rawValue);
    if (!Number.isFinite(parsed)) return;
    const bounded = Math.min(max, Math.max(min, Math.round(parsed)));
    setFormData((prev) => ({ ...prev, [name]: bounded }));
  };

  const setTransportMode = (mode) => {
    setFormData((prev) => ({ ...prev, transportMode: mode }));
  };

  const setCookingFuelType = (fuelType) => {
    setFormData((prev) => ({ ...prev, cookingFuelType: fuelType }));
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await calculateAuditRequest(formData);
      setResult(data);
    } catch (err) {
      console.error('Audit calculation error:', err);
      const message =
        err.response?.data?.error ||
        `Unable to reach the calculation server at ${API_BASE_URL}. Please ensure the backend server is running.`;
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const preview = useMemo(() => {
    const energy = (formData.electricityKwh * EMISSION_FACTORS.ELECTRICITY_PER_KWH).toFixed(1);
    const factor =
      EMISSION_FACTORS.COMMUTE_PER_KM[formData.transportMode] ??
      EMISSION_FACTORS.COMMUTE_PER_KM.car;
    const commute = (formData.commuteKm * 30 * factor).toFixed(1);

    let cookingRaw = 0;
    if (formData.cookingFuelType === 'png') {
      cookingRaw = formData.pngScm * EMISSION_FACTORS.PNG_PER_SCM;
    } else if (formData.cookingFuelType === 'lpg' && formData.cylinderDays > 0) {
      cookingRaw = (30 / formData.cylinderDays) * EMISSION_FACTORS.LPG_PER_CYLINDER;
    }

    return { energy, commute, cooking: cookingRaw.toFixed(1) };
  }, [formData]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="no-print">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
          Carbon Footprint Calculator
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Enter your monthly household energy, daily commute, and cooking gas details.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Clean 3-Step Input Card */}
        <div className="no-print eco-card lg:col-span-7 bg-white rounded-2xl border border-gray-200/80 shadow-[0_8px_30px_rgba(17,24,39,0.05)] p-6 sm:p-8 space-y-6">
          {/* Step Tabs with smooth sliding indicator */}
          <div>
            <div className="relative grid grid-cols-3 p-1 rounded-xl bg-gray-100/80 border border-gray-200/70">
              <span
                aria-hidden="true"
                className="absolute top-1 bottom-1 left-1 rounded-lg bg-white border border-emerald-200/90 shadow-xs pointer-events-none transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  width: 'calc((100% - 8px) / 3)',
                  transform: `translateX(${(currentStep - 1) * 100}%)`
                }}
              />
              {[
                { id: 1, label: '1. Electricity', icon: Zap },
                { id: 2, label: '2. Commute', icon: Car },
                { id: 3, label: '3. Cooking Fuel', icon: Flame }
              ].map((tab) => {
                const Icon = tab.icon;
                const active = currentStep === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCurrentStep(tab.id)}
                    className={`relative z-10 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-colors duration-300 cursor-pointer ${
                      active ? 'text-[#15803D]' : 'text-gray-600 hover:text-[#15803D]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden mt-3">
              <div
                className="h-full bg-[#15803D] rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ width: `${(currentStep / 3) * 100}%` }}
              />
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            {/* STEP 1: Electricity */}
            {currentStep === 1 && (
              <div key="step-1" className="animate-smooth-in space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <label htmlFor="electricityKwh" className="text-sm font-semibold text-gray-900 block">
                        Monthly Electricity Consumption
                      </label>
                      <span className="text-xs text-gray-500">
                        Average Indian home: 100 – 250 kWh / month
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <input
                        id="electricityKwh-input"
                        type="number"
                        min="0"
                        max="2000"
                        value={formData.electricityKwh}
                        onChange={(e) => updateNumericField('electricityKwh', e.target.value, 0, 2000)}
                        className="w-20 px-2.5 py-1.5 rounded-lg border border-gray-200 text-right text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#15803D]/20 focus:border-[#15803D]"
                      />
                      <span className="text-xs font-medium text-gray-500">kWh</span>
                    </div>
                  </div>

                  <div>
                    <input
                      id="electricityKwh"
                      type="range"
                      min="20"
                      max="600"
                      step="5"
                      value={Math.min(600, Math.max(20, formData.electricityKwh))}
                      onChange={(e) => updateNumericField('electricityKwh', e.target.value, 0, 2000)}
                      style={{ background: getSliderBackground(formData.electricityKwh, 20, 600) }}
                      className="eco-slider w-full"
                    />
                    <div className="flex justify-between text-[11px] text-gray-400 mt-1.5">
                      <span>20 kWh</span>
                      <span>300 kWh</span>
                      <span>600 kWh</span>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-emerald-50/70 border border-emerald-100 flex items-center justify-between text-xs">
                  <span className="text-gray-600">Estimated Electricity Impact</span>
                  <span className="font-semibold text-[#15803D]">~{preview.energy} kg CO2 / mo</span>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setCurrentStep(2)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Commute */}
            {currentStep === 2 && (
              <div key="step-2" className="animate-smooth-in space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <label htmlFor="commuteKm" className="text-sm font-semibold text-gray-900 block">
                        Daily Commute Distance
                      </label>
                      <span className="text-xs text-gray-500">
                        Round-trip travel distance per day
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <input
                        id="commuteKm-input"
                        type="number"
                        min="0"
                        max="300"
                        value={formData.commuteKm}
                        onChange={(e) => updateNumericField('commuteKm', e.target.value, 0, 300)}
                        className="w-20 px-2.5 py-1.5 rounded-lg border border-gray-200 text-right text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#15803D]/20 focus:border-[#15803D]"
                      />
                      <span className="text-xs font-medium text-gray-500">km/day</span>
                    </div>
                  </div>

                  <div>
                    <input
                      id="commuteKm"
                      type="range"
                      min="0"
                      max="100"
                      step="1"
                      value={Math.min(100, Math.max(0, formData.commuteKm))}
                      onChange={(e) => updateNumericField('commuteKm', e.target.value, 0, 300)}
                      style={{ background: getSliderBackground(formData.commuteKm, 0, 100) }}
                      className="eco-slider w-full"
                    />
                    <div className="flex justify-between text-[11px] text-gray-400 mt-1.5">
                      <span>0 km</span>
                      <span>50 km</span>
                      <span>100 km</span>
                    </div>
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-gray-700 mb-2.5">
                    Primary Transport Mode
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {COMMUTE_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      const isSelected = formData.transportMode === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setTransportMode(opt.id)}
                          className={`eco-subcard w-full text-left p-3.5 rounded-xl border cursor-pointer flex items-center gap-3 ${
                            isSelected
                              ? 'bg-emerald-50/70 border-[#15803D] shadow-xs'
                              : 'bg-white border-gray-200 hover:bg-emerald-50/35'
                          }`}
                        >
                          <div
                            className={`p-2 rounded-lg shrink-0 ${
                              isSelected ? 'bg-[#15803D] text-white' : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className="text-xs font-semibold text-gray-900 flex-1 truncate">
                            {opt.label}
                          </span>
                          {isSelected && <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-emerald-50/70 border border-emerald-100 flex items-center justify-between text-xs">
                  <span className="text-gray-600">Estimated Commute Impact</span>
                  <span className="font-semibold text-[#15803D]">~{preview.commute} kg CO2 / mo</span>
                </div>

                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(3)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Cooking Fuel (LPG / PNG / Induction) */}
            {currentStep === 3 && (
              <div key="step-3" className="animate-smooth-in space-y-6">
                {/* 3-Button Cooking Fuel Selector */}
                <div>
                  <span className="block text-xs font-semibold text-gray-700 mb-2.5">
                    Select Cooking Fuel Type
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[
                      { id: 'lpg', title: 'LPG Cylinder' },
                      { id: 'png', title: 'PNG Gas Line' },
                      { id: 'electric', title: 'Induction / Electric' }
                    ].map((fuel) => {
                      const active = formData.cookingFuelType === fuel.id;
                      return (
                        <button
                          key={fuel.id}
                          type="button"
                          onClick={() => setCookingFuelType(fuel.id)}
                          className={`eco-subcard flex items-center justify-between gap-2 p-3.5 rounded-xl border cursor-pointer ${
                            active
                              ? 'bg-emerald-50/80 border-[#15803D] shadow-xs'
                              : 'bg-white border-gray-200 hover:bg-emerald-50/35'
                          }`}
                        >
                          <span className="text-xs font-bold text-gray-900">{fuel.title}</span>
                          {active && <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* LPG Cylinder Input */}
                {formData.cookingFuelType === 'lpg' && (
                  <div key="fuel-lpg" className="animate-smooth-in space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <label htmlFor="cylinderDays" className="text-sm font-semibold text-gray-900 block">
                          LPG Cylinder Duration
                        </label>
                        <span className="text-xs text-gray-500">
                          How many days does one cylinder last?
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <input
                          id="cylinderDays-input"
                          type="number"
                          min="1"
                          max="180"
                          value={formData.cylinderDays}
                          onChange={(e) => updateNumericField('cylinderDays', e.target.value, 1, 180)}
                          className="w-20 px-2.5 py-1.5 rounded-lg border border-gray-200 text-right text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#15803D]/20 focus:border-[#15803D]"
                        />
                        <span className="text-xs font-medium text-gray-500">days</span>
                      </div>
                    </div>

                    <div>
                      <input
                        id="cylinderDays"
                        type="range"
                        min="15"
                        max="90"
                        step="1"
                        value={Math.min(90, Math.max(15, formData.cylinderDays))}
                        onChange={(e) => updateNumericField('cylinderDays', e.target.value, 1, 180)}
                        style={{ background: getSliderBackground(formData.cylinderDays, 15, 90) }}
                        className="eco-slider w-full"
                      />
                      <div className="flex justify-between text-[11px] text-gray-400 mt-1.5">
                        <span>15 days (Heavy)</span>
                        <span>45 days (Average)</span>
                        <span>90 days (Light)</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* PNG Gas Line Input */}
                {formData.cookingFuelType === 'png' && (
                  <div key="fuel-png" className="animate-smooth-in space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <label htmlFor="pngScm" className="text-sm font-semibold text-gray-900 block">
                          Monthly PNG Consumption
                        </label>
                        <span className="text-xs text-gray-500">
                          Enter monthly usage (SCM) from your piped gas bill
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <input
                          id="pngScm-input"
                          type="number"
                          min="0"
                          max="300"
                          value={formData.pngScm}
                          onChange={(e) => updateNumericField('pngScm', e.target.value, 0, 300)}
                          className="w-20 px-2.5 py-1.5 rounded-lg border border-gray-200 text-right text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#15803D]/20 focus:border-[#15803D]"
                        />
                        <span className="text-xs font-medium text-gray-500">SCM</span>
                      </div>
                    </div>

                    <div>
                      <input
                        id="pngScm"
                        type="range"
                        min="0"
                        max="80"
                        step="1"
                        value={Math.min(80, Math.max(0, formData.pngScm))}
                        onChange={(e) => updateNumericField('pngScm', e.target.value, 0, 300)}
                        style={{ background: getSliderBackground(formData.pngScm, 0, 80) }}
                        className="eco-slider w-full"
                      />
                      <div className="flex justify-between text-[11px] text-gray-400 mt-1.5">
                        <span>0 SCM</span>
                        <span>40 SCM</span>
                        <span>80+ SCM</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Induction / Electric Note */}
                {formData.cookingFuelType === 'electric' && (
                  <div key="fuel-electric" className="animate-smooth-in p-4 rounded-xl bg-gray-50 border border-gray-200/80 text-xs text-gray-600 leading-relaxed">
                    <span className="font-semibold text-gray-900 block mb-1">
                      Direct Cooking Fuel Emissions: 0 kg CO2
                    </span>
                    Electricity used by induction cooktops or electric kettles is already included in your Step 1 electricity kWh input.
                  </div>
                )}

                <div className="p-3.5 rounded-lg bg-emerald-50/70 border border-emerald-100 flex items-center justify-between text-xs">
                  <span className="text-gray-600">
                    {formData.cookingFuelType === 'png'
                      ? 'Estimated PNG Impact'
                      : formData.cookingFuelType === 'electric'
                        ? 'Estimated Cooking Fuel Impact'
                        : 'Estimated LPG Impact'}
                  </span>
                  <span className="font-semibold text-[#15803D]">~{preview.cooking} kg CO2 / mo</span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setCurrentStep(2)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition disabled:opacity-60 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{loading ? 'Calculating...' : 'Calculate Footprint & AI Plan'}</span>
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* RIGHT COLUMN: Clean White Results Card */}
        <div className="eco-card lg:col-span-5 bg-white rounded-2xl border border-gray-200/80 shadow-[0_8px_30px_rgba(17,24,39,0.05)] p-6 sm:p-7 min-h-[460px] flex flex-col justify-between">
          {error && (
            <div
              role="alert"
              className="animate-smooth-in mb-4 p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-red-700"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {result ? (
            <div key={result.id} className="animate-smooth-in">
              <AuditResultsCard audit={result} showSaveBanner />
            </div>
          ) : (
            <div key="empty-audit" className="animate-smooth-in h-full min-h-[380px] flex flex-col items-center justify-center text-center p-4 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-[#15803D] flex items-center justify-center">
                <Leaf className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">Ready for your Carbon Audit</h3>
                <p className="text-xs text-gray-500 max-w-xs mt-1">
                  Complete the 3 steps on the left to view your breakdown chart and 30-day AI reduction plan.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold transition cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{loading ? 'Calculating...' : 'Quick Audit with Current Values'}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Standalone AI Reduction Plan Card Below */}
      {result?.aiRecommendations?.length > 0 && (
        <div key={`plan-${result.id}`} className="animate-smooth-in">
          <AiPlanCard
            recommendations={result.aiRecommendations}
            totalMonthlyKg={result.emissions?.totalMonthlyKg ?? 0}
            highestContributor={result.highestContributor}
          />
        </div>
      )}
    </div>
  );
}
