import React, { useState, useMemo } from 'react';
import axios from 'axios';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import {
  Leaf,
  Zap,
  Car,
  Utensils,
  Sparkles,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  Flame,
  AlertTriangle,
  RotateCcw,
  TreePine,
  Award,
  Info,
  Copy,
  Check,
  Bike,
  Bus,
  Train,
  Sliders,
  TrendingDown,
  Gauge
} from 'lucide-react';

ChartJS.register(ArcElement, Tooltip, Legend);

// Commute mode visual configurations
const COMMUTE_OPTIONS = [
  { id: 'car', label: 'Car (Petrol/Diesel)', icon: Car, desc: 'High emission personal vehicle', factor: '0.21 kg/km' },
  { id: 'bike', label: 'Motorcycle / Scooter', icon: Bike, desc: 'Moderate fuel consumption', factor: '0.10 kg/km' },
  { id: 'bus', label: 'Public Bus', icon: Bus, desc: 'Shared public transit', factor: '0.08 kg/km' },
  { id: 'metro', label: 'Metro / Electric Train', icon: Train, desc: 'Low carbon electrified transit', factor: '0.04 kg/km' }
];

// Diet types visual configurations
const DIET_OPTIONS = [
  { id: 'vegan', label: 'Strict Vegan', icon: Leaf, desc: '100% plant-based meals', badge: 'Lowest Impact', badgeColor: 'bg-emerald-100 text-emerald-800' },
  { id: 'vegetarian', label: 'Vegetarian', icon: Utensils, desc: 'Plant-based with dairy & eggs', badge: 'Eco-Friendly', badgeColor: 'bg-teal-100 text-teal-800' },
  { id: 'mediumMeat', label: 'Moderate Meat', icon: Utensils, desc: 'Poultry or occasional meat', badge: 'Average', badgeColor: 'bg-amber-100 text-amber-800' },
  { id: 'heavyMeat', label: 'High Meat', icon: Flame, desc: 'Daily beef, pork, or lamb', badge: 'High Impact', badgeColor: 'bg-orange-100 text-orange-800' }
];

// Quick presets for convenience
const PRESETS = [
  { label: '🌿 Eco Minimalist', data: { electricityKWh: 80, commuteKm: 10, commuteMode: 'metro', diet: 'vegan' } },
  { label: '🏙️ Urban Resident', data: { electricityKWh: 150, commuteKm: 20, commuteMode: 'bike', diet: 'vegetarian' } },
  { label: '🚗 Daily Commuter', data: { electricityKWh: 240, commuteKm: 35, commuteMode: 'car', diet: 'mediumMeat' } }
];

export default function App() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    electricityKWh: 140,
    commuteKm: 18,
    commuteMode: 'bike',
    diet: 'vegetarian'
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'electricityKWh' || name === 'commuteKm' ? Number(value) : value
    }));
  };

  const setCommuteMode = (mode) => {
    setFormData((prev) => ({ ...prev, commuteMode: mode }));
  };

  const setDiet = (diet) => {
    setFormData((prev) => ({ ...prev, diet }));
  };

  const applyPreset = (presetData) => {
    setFormData(presetData);
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/calculate', formData);
      setResult(response.data);
      // Auto-focus to results when on mobile or steps
    } catch (err) {
      console.error('Calculation error:', err);
      alert('Error calculating footprint. Please ensure backend server is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyPlan = () => {
    if (!result?.aiPlan) return;
    navigator.clipboard.writeText(result.aiPlan);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Compute breakdown percentages and top contributor
  const metrics = useMemo(() => {
    if (!result?.breakdown) return null;
    const { electricity, commute, diet } = result.breakdown;
    const total = electricity + commute + diet || 1;

    const items = [
      { key: 'electricity', label: 'Electricity & Home', value: electricity, percent: Math.round((electricity / total) * 100), color: '#E76F51', icon: Zap },
      { key: 'commute', label: 'Commute & Travel', value: commute, percent: Math.round((commute / total) * 100), color: '#2D6A4F', icon: Car },
      { key: 'diet', label: 'Diet & Nutrition', value: diet, percent: Math.round((diet / total) * 100), color: '#52B788', icon: Utensils }
    ];

    // Find highest contributor
    const topContributor = [...items].sort((a, b) => b.value - a.value)[0];

    return { items, total, topContributor };
  }, [result]);

  const chartData = useMemo(() => {
    if (!result?.breakdown) return null;
    return {
      labels: ['Electricity', 'Commute', 'Diet'],
      datasets: [
        {
          data: [result.breakdown.electricity, result.breakdown.commute, result.breakdown.diet],
          backgroundColor: ['#E76F51', '#2D6A4F', '#52B788'],
          borderColor: ['#FFFFFF', '#FFFFFF', '#FFFFFF'],
          borderWidth: 3,
          hoverOffset: 6
        }
      ]
    };
  }, [result]);

  const chartOptions = {
    cutout: '72%',
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: '#1B4332',
        titleFont: { family: 'Plus Jakarta Sans', size: 13, weight: 'bold' },
        bodyFont: { family: 'Plus Jakarta Sans', size: 12 },
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: function (context) {
            return ` ${context.label}: ${context.raw} kg CO2`;
          }
        }
      }
    }
  };

  // Completion states for steps
  const isStep1Done = formData.electricityKWh > 0;
  const isStep2Done = formData.commuteKm >= 0 && Boolean(formData.commuteMode);
  const isStep3Done = Boolean(formData.diet);

  return (
    <div className="min-h-screen bg-[#F4F7F5] text-[#132A13] flex flex-col items-center">
      {/* Top Navigation Bar */}
      <header className="w-full bg-[#FFFFFF]/90 backdrop-blur-md border-b border-[#DCE8DF] sticky top-0 z-30 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#2D6A4F] text-white flex items-center justify-center shadow-sm">
              <Leaf className="w-5 h-5 text-[#D8F3DC]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight text-[#1B4332]">EcoPulse</span>
                <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase bg-[#D8F3DC] text-[#2D6A4F] rounded-full">
                  AI Auditor
                </span>
              </div>
              <p className="text-xs text-[#52796F] hidden sm:block">Smart Personal Carbon Footprint Tracker</p>
            </div>
          </div>

          {/* Preset Quick Actions */}
          <div className="hidden md:flex items-center gap-2">
            <span className="text-xs font-semibold text-[#52796F] mr-1">Quick Presets:</span>
            {PRESETS.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => applyPreset(p.data)}
                className="px-2.5 py-1 text-xs font-medium bg-[#EBF3EE] hover:bg-[#D8F3DC] text-[#2D6A4F] rounded-lg transition border border-[#DCE8DF] hover:border-[#B7E4C7]"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1 bg-[#EBF3EE] rounded-full text-xs font-semibold text-[#2D6A4F] border border-[#DCE8DF]">
              <TreePine className="w-3.5 h-3.5 text-[#2D6A4F]" />
              <span>Target: &lt; 2.5 t/yr</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl w-full px-4 sm:px-6 py-8 flex-1">
        {/* Hero Tagline Banner */}
        <div className="mb-8 text-center sm:text-left flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#E2EFE7]">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF3EE] text-[#2D6A4F] text-xs font-bold mb-2 border border-[#D8F3DC]">
              <Sparkles className="w-3.5 h-3.5 text-[#40916C]" />
              Measure • Understand • Reduce
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1B4332] tracking-tight">
              Audit Your Environmental Footprint
            </h1>
            <p className="text-sm text-[#52796F] mt-1 max-w-xl">
              Calculate your monthly carbon emissions across energy, mobility, and diet with smart AI-generated reduction strategies.
            </p>
          </div>

          {/* Quick preset selector for mobile */}
          <div className="flex md:hidden flex-wrap justify-center gap-2">
            {PRESETS.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => applyPreset(p.data)}
                className="px-2.5 py-1 text-xs font-medium bg-[#EBF3EE] text-[#2D6A4F] rounded-md border border-[#DCE8DF]"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: Multi-Step Interactive Form (7 Cols) */}
          <div className="lg:col-span-7 bg-[#FFFFFF] rounded-2xl border border-[#DCE8DF] shadow-sm p-6 sm:p-7 relative overflow-hidden">
            
            {/* Step Header & Progress Bar */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#2D6A4F]">
                    Step {currentStep} of 3
                  </span>
                  <span className="text-xs text-[#52796F]">
                    {currentStep === 1 && '• Energy & Household'}
                    {currentStep === 2 && '• Daily Commute'}
                    {currentStep === 3 && '• Food & Nutrition'}
                  </span>
                </div>
                <span className="text-xs font-bold text-[#2D6A4F]">
                  {currentStep === 1 ? '33%' : currentStep === 2 ? '66%' : '100%'}
                </span>
              </div>

              {/* Smooth Progress Bar */}
              <div className="w-full h-2 bg-[#EBF3EE] rounded-full overflow-hidden p-0.5 border border-[#E2EFE7]">
                <div
                  className="h-full bg-gradient-to-r from-[#52B788] to-[#2D6A4F] rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${(currentStep / 3) * 100}%` }}
                />
              </div>

              {/* Step Navigation Tabs */}
              <div className="grid grid-cols-3 gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-semibold transition-all ${
                    currentStep === 1
                      ? 'bg-[#EBF3EE] text-[#1B4332] border border-[#B7E4C7] shadow-xs'
                      : 'text-[#52796F] hover:bg-[#F4F7F5]'
                  }`}
                >
                  <Zap className={`w-3.5 h-3.5 ${currentStep === 1 ? 'text-[#E76F51]' : 'text-[#74C69D]'}`} />
                  <span>1. Energy</span>
                  {isStep1Done && <CheckCircle2 className="w-3.5 h-3.5 text-[#2D6A4F] ml-auto animate-pop" />}
                </button>

                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-semibold transition-all ${
                    currentStep === 2
                      ? 'bg-[#EBF3EE] text-[#1B4332] border border-[#B7E4C7] shadow-xs'
                      : 'text-[#52796F] hover:bg-[#F4F7F5]'
                  }`}
                >
                  <Car className={`w-3.5 h-3.5 ${currentStep === 2 ? 'text-[#2D6A4F]' : 'text-[#74C69D]'}`} />
                  <span>2. Commute</span>
                  {isStep2Done && <CheckCircle2 className="w-3.5 h-3.5 text-[#2D6A4F] ml-auto animate-pop" />}
                </button>

                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-semibold transition-all ${
                    currentStep === 3
                      ? 'bg-[#EBF3EE] text-[#1B4332] border border-[#B7E4C7] shadow-xs'
                      : 'text-[#52796F] hover:bg-[#F4F7F5]'
                  }`}
                >
                  <Utensils className={`w-3.5 h-3.5 ${currentStep === 3 ? 'text-[#52B788]' : 'text-[#74C69D]'}`} />
                  <span>3. Diet</span>
                  {isStep3Done && <CheckCircle2 className="w-3.5 h-3.5 text-[#2D6A4F] ml-auto animate-pop" />}
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              {/* STEP 1: Energy & Electricity */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div className="p-4 rounded-xl bg-[#F7FAF8] border border-[#DCE8DF]">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-lg bg-[#FEF3EE] text-[#E76F51]">
                          <Zap className="w-5 h-5" />
                        </div>
                        <div>
                          <label htmlFor="electricityKWh" className="text-sm font-bold text-[#1B4332] block">
                            Monthly Electricity Consumption
                          </label>
                          <span className="text-xs text-[#52796F]">Average household: 100 - 250 kWh/month</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-2xl font-black text-[#1B4332] font-mono">{formData.electricityKWh}</span>
                        <span className="text-xs font-bold text-[#52796F] ml-1">kWh</span>
                      </div>
                    </div>

                    <input
                      id="electricityKWh"
                      type="range"
                      name="electricityKWh"
                      min="20"
                      max="600"
                      step="5"
                      value={formData.electricityKWh}
                      onChange={handleChange}
                      className="w-full h-2 bg-[#DCE8DF] rounded-lg cursor-pointer accent-[#2D6A4F]"
                    />

                    <div className="flex justify-between text-[11px] font-medium text-[#74C69D] mt-2">
                      <span>Low (20 kWh)</span>
                      <span>Moderate (250 kWh)</span>
                      <span>High (600 kWh)</span>
                    </div>
                  </div>

                  {/* Impact preview badge */}
                  <div className="p-3.5 rounded-xl bg-[#EBF3EE] border border-[#D8F3DC] flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 text-[#2D6A4F]">
                      <Info className="w-4 h-4 shrink-0 text-[#2D6A4F]" />
                      <span>Estimated Electricity Impact:</span>
                    </div>
                    <span className="font-bold text-[#1B4332]">
                      ~{(formData.electricityKWh * 0.82).toFixed(1)} kg CO2 / mo
                    </span>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setCurrentStep(2)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-sm font-semibold rounded-xl transition shadow-xs cursor-pointer"
                    >
                      <span>Continue to Commute</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: Commute & Mobility */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  {/* Commute Distance Slider */}
                  <div className="p-4 rounded-xl bg-[#F7FAF8] border border-[#DCE8DF]">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-lg bg-[#EBF3EE] text-[#2D6A4F]">
                          <Car className="w-5 h-5" />
                        </div>
                        <div>
                          <label htmlFor="commuteKm" className="text-sm font-bold text-[#1B4332] block">
                            Daily Commute Distance
                          </label>
                          <span className="text-xs text-[#52796F]">Round-trip distance to work/study</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-2xl font-black text-[#1B4332] font-mono">{formData.commuteKm}</span>
                        <span className="text-xs font-bold text-[#52796F] ml-1">km/day</span>
                      </div>
                    </div>

                    <input
                      id="commuteKm"
                      type="range"
                      name="commuteKm"
                      min="0"
                      max="100"
                      step="1"
                      value={formData.commuteKm}
                      onChange={handleChange}
                      className="w-full h-2 bg-[#DCE8DF] rounded-lg cursor-pointer accent-[#2D6A4F]"
                    />

                    <div className="flex justify-between text-[11px] font-medium text-[#74C69D] mt-2">
                      <span>0 km (Remote)</span>
                      <span>50 km</span>
                      <span>100 km (Long commute)</span>
                    </div>
                  </div>

                  {/* Commute Mode Selector Cards */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#52796F] mb-3">
                      Primary Mode of Transport
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {COMMUTE_OPTIONS.map((opt) => {
                        const Icon = opt.icon;
                        const isSelected = formData.commuteMode === opt.id;
                        return (
                          <div
                            key={opt.id}
                            onClick={() => setCommuteMode(opt.id)}
                            className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-start gap-3 ${
                              isSelected
                                ? 'bg-[#EBF3EE] border-[#2D6A4F] ring-2 ring-[#2D6A4F]/20 shadow-xs'
                                : 'bg-[#FFFFFF] border-[#DCE8DF] hover:border-[#B7E4C7] hover:bg-[#F9FBFA]'
                            }`}
                          >
                            <div
                              className={`p-2 rounded-lg ${
                                isSelected ? 'bg-[#2D6A4F] text-white' : 'bg-[#F4F7F5] text-[#52796F]'
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <span className={`text-xs font-bold ${isSelected ? 'text-[#1B4332]' : 'text-[#364F44]'}`}>
                                  {opt.label}
                                </span>
                                {isSelected && <CheckCircle2 className="w-4 h-4 text-[#2D6A4F] animate-pop" />}
                              </div>
                              <p className="text-[11px] text-[#52796F] mt-0.5">{opt.desc}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-2">
                    <button
                      type="button"
                      onClick={() => setCurrentStep(1)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#52796F] hover:text-[#1B4332] rounded-xl hover:bg-[#F4F7F5] transition"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Back</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrentStep(3)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-sm font-semibold rounded-xl transition shadow-xs cursor-pointer"
                    >
                      <span>Continue to Diet</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: Diet & Nutrition */}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#52796F] mb-3">
                      Dietary Lifestyle Profile
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {DIET_OPTIONS.map((opt) => {
                        const Icon = opt.icon;
                        const isSelected = formData.diet === opt.id;
                        return (
                          <div
                            key={opt.id}
                            onClick={() => setDiet(opt.id)}
                            className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-start gap-3 ${
                              isSelected
                                ? 'bg-[#EBF3EE] border-[#2D6A4F] ring-2 ring-[#2D6A4F]/20 shadow-xs'
                                : 'bg-[#FFFFFF] border-[#DCE8DF] hover:border-[#B7E4C7] hover:bg-[#F9FBFA]'
                            }`}
                          >
                            <div
                              className={`p-2 rounded-lg ${
                                isSelected ? 'bg-[#2D6A4F] text-white' : 'bg-[#F4F7F5] text-[#52796F]'
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <span className={`text-xs font-bold ${isSelected ? 'text-[#1B4332]' : 'text-[#364F44]'}`}>
                                  {opt.label}
                                </span>
                                {isSelected && <CheckCircle2 className="w-4 h-4 text-[#2D6A4F] animate-pop" />}
                              </div>
                              <p className="text-[11px] text-[#52796F] mt-0.5">{opt.desc}</p>
                              <span className={`inline-block px-1.5 py-0.5 mt-2 rounded text-[10px] font-bold ${opt.badgeColor}`}>
                                {opt.badge}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Summary & Submit Action */}
                  <div className="p-4 rounded-xl bg-[#F7FAF8] border border-[#DCE8DF] text-xs space-y-2">
                    <div className="flex items-center justify-between text-[#52796F]">
                      <span>Electricity:</span>
                      <span className="font-semibold text-[#1B4332]">{formData.electricityKWh} kWh/mo</span>
                    </div>
                    <div className="flex items-center justify-between text-[#52796F]">
                      <span>Commute:</span>
                      <span className="font-semibold text-[#1B4332]">
                        {formData.commuteKm} km/day ({formData.commuteMode})
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[#52796F]">
                      <span>Diet Profile:</span>
                      <span className="font-semibold text-[#1B4332] capitalize">{formData.diet}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setCurrentStep(2)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#52796F] hover:text-[#1B4332] rounded-xl hover:bg-[#F4F7F5] transition"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Back</span>
                    </button>

                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-6 bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-sm font-bold rounded-xl transition shadow-md hover:shadow-lg disabled:opacity-60 cursor-pointer"
                    >
                      {loading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Generating AI Carbon Audit...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 text-[#D8F3DC]" />
                          <span>Calculate Footprint & AI Plan</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>

          {/* RIGHT COLUMN: Visual Data Dashboard & Results (5 Cols) */}
          <div className="lg:col-span-5 bg-[#FFFFFF] rounded-2xl border border-[#DCE8DF] shadow-sm p-6 sm:p-7 min-h-[500px] flex flex-col justify-between">
            {result ? (
              <div className="space-y-6">
                {/* Result Top Summary Card */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#52796F]">
                      Estimated Carbon Impact
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D8F3DC] text-[#2D6A4F]">
                      <Award className="w-3 h-3" /> Live Audit
                    </span>
                  </div>

                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-4xl font-extrabold text-[#1B4332] tracking-tight font-mono">
                      {result.totalMonthly}
                    </span>
                    <span className="text-sm font-semibold text-[#52796F]">kg CO2 / month</span>
                  </div>

                  <div className="mt-1 flex items-center gap-2 text-xs text-[#52796F]">
                    <span>Annual Output:</span>
                    <span className="font-bold text-[#1B4332] bg-[#EBF3EE] px-2 py-0.5 rounded-md">
                      {result.totalYearlyTonnes} tonnes / year
                    </span>
                  </div>
                </div>

                {/* Donut Chart Visualizer */}
                <div className="relative py-2">
                  <div className="h-44 w-full flex items-center justify-center">
                    <Doughnut data={chartData} options={chartOptions} />
                  </div>
                  {/* Center Chart Metric Label */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-xs font-bold text-[#52796F]">Total</span>
                    <span className="text-lg font-black text-[#1B4332]">{result.totalMonthly}</span>
                    <span className="text-[10px] text-[#74C69D]">kg CO2</span>
                  </div>
                </div>

                {/* Top Contributor Warning / Warm Accent Callout */}
                {metrics?.topContributor && (
                  <div className="p-3.5 rounded-xl bg-[#FEF3EE] border border-[#FCD5C7] flex items-start gap-3">
                    <div className="p-1.5 rounded-lg bg-[#E76F51] text-white shrink-0 mt-0.5">
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <div className="text-xs">
                      <span className="font-bold text-[#9C3820] block">
                        Highest Emission Contributor: {metrics.topContributor.label}
                      </span>
                      <p className="text-[#84321D] mt-0.5">
                        Accounts for <strong>{metrics.topContributor.percent}%</strong> ({metrics.topContributor.value} kg CO2) of your total monthly carbon footprint.
                      </p>
                    </div>
                  </div>
                )}

                {/* Visual Category Progress Meters */}
                <div className="space-y-3 pt-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#52796F] block">
                    Category Breakdown
                  </span>
                  {metrics?.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.key} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1.5 font-semibold text-[#1B4332]">
                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                            <span>{item.label}</span>
                          </div>
                          <span className="font-mono font-bold text-[#1B4332]">
                            {item.value} kg <span className="text-[#52796F] font-normal">({item.percent}%)</span>
                          </span>
                        </div>
                        <div className="w-full h-2 bg-[#EBF3EE] rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-700 ease-out"
                            style={{
                              width: `${Math.max(item.percent, 4)}%`,
                              backgroundColor: item.color
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* AI 30-Day Reduction Plan */}
                <div className="p-4 rounded-xl bg-[#F7FAF8] border border-[#DCE8DF] space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#1B4332]">
                      <Sparkles className="w-4 h-4 text-[#2D6A4F]" />
                      <span>AI 30-Day Reduction Strategy</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyPlan}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2D6A4F] hover:text-[#1B4332] bg-[#EBF3EE] px-2 py-1 rounded-md transition"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3 h-3 text-[#2D6A4F]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 text-[#2D6A4F]" />
                          <span>Copy Plan</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="text-xs text-[#364F44] leading-relaxed bg-[#FFFFFF] p-3 rounded-lg border border-[#E2EFE7] max-h-48 overflow-y-auto whitespace-pre-line">
                    {result.aiPlan}
                  </div>
                </div>

                {/* Recalculate button */}
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#EBF3EE] hover:bg-[#D8F3DC] text-[#2D6A4F] font-bold text-xs flex items-center justify-center gap-2 transition border border-[#B7E4C7] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Refresh Calculations</span>
                </button>
              </div>
            ) : (
              /* Empty State when no result calculated yet */
              <div className="h-full min-h-[380px] flex flex-col items-center justify-center text-center p-6 space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-[#EBF3EE] flex items-center justify-center text-[#2D6A4F] animate-float">
                  <Leaf className="w-8 h-8 text-[#2D6A4F]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#1B4332]">Ready for your Carbon Audit</h3>
                  <p className="text-xs text-[#52796F] max-w-xs mt-1">
                    Complete the 3 quick steps on the left or select a preset to generate a breakdown chart and custom AI reduction plan.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 w-full max-w-xs pt-2">
                  <div className="p-2.5 rounded-xl bg-[#F7FAF8] border border-[#DCE8DF] text-center">
                    <Zap className="w-4 h-4 text-[#E76F51] mx-auto mb-1" />
                    <span className="text-[10px] font-semibold text-[#52796F]">Energy</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#F7FAF8] border border-[#DCE8DF] text-center">
                    <Car className="w-4 h-4 text-[#2D6A4F] mx-auto mb-1" />
                    <span className="text-[10px] font-semibold text-[#52796F]">Commute</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#F7FAF8] border border-[#DCE8DF] text-center">
                    <Utensils className="w-4 h-4 text-[#52B788] mx-auto mb-1" />
                    <span className="text-[10px] font-semibold text-[#52796F]">Diet</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-bold rounded-xl transition shadow-xs cursor-pointer mt-2"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#D8F3DC]" />
                  <span>Quick Audit with Current Values</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-[#DCE8DF] bg-[#FFFFFF] py-4 mt-8">
        <div className="max-w-6xl mx-auto px-4 text-center text-xs text-[#52796F] flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Leaf className="w-3.5 h-3.5 text-[#2D6A4F]" />
            <span className="font-semibold text-[#1B4332]">EcoPulse AI</span>
            <span>— Empowering sustainable living choices</span>
          </div>
          <span>Built with React, Vite & Tailwind CSS</span>
        </div>
      </footer>
    </div>
  );
}