import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, Clock, Sparkles, LogIn, History } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { INDIA_BENCHMARKS } from '../constants/emissionConfig';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Input Monthly Habits in <45s',
    desc: 'Enter your monthly electricity units, daily commute mode, and LPG cylinder duration in three simple steps.',
    icon: Clock
  },
  {
    step: '02',
    title: 'Visual Breakdown & Peak Alert',
    desc: 'View your Scope 1 & Scope 2 emissions on a clean Doughnut chart with your highest contributor highlighted.',
    icon: BarChart3
  },
  {
    step: '03',
    title: 'AI 30-Day Reduction Roadmap',
    desc: 'Get 3 practical, quantified tips tailored to Indian households and track your progress over time.',
    icon: Sparkles
  }
];

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
      {/* Clean Hero Card */}
      <section className="bg-white/95 rounded-2xl border border-gray-200/80 shadow-[0_10px_35px_rgba(17,24,39,0.05)] hover:shadow-[0_18px_45px_rgba(21,128,61,0.08)] hover:border-emerald-200/80 transition-all duration-300 p-8 sm:p-12 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/70 text-[#15803D] text-xs font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-[#15803D] animate-pulse" />
          India-Calibrated Carbon Auditing
        </div>

        <h1 className="text-3xl sm:text-5xl font-bold text-gray-900 tracking-tight max-w-3xl mx-auto leading-tight">
          Measure Your Carbon Footprint &amp;{' '}
          <span className="text-[#15803D]">Reduce It Simply</span>
        </h1>

        <p className="text-sm sm:text-base text-gray-500 max-w-2xl mx-auto leading-relaxed">
          Calculate monthly emissions across CEA grid electricity, daily road commute, and 14.2 kg domestic LPG cylinders—with a clear 3-step AI action plan.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
          <Link
            to="/audit"
            className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold shadow-sm hover:shadow-md hover:shadow-emerald-900/15 hover:-translate-y-0.5 transition-all duration-200"
          >
            <span>Start Free Audit</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
          </Link>

          {isAuthenticated ? (
            <Link
              to="/history"
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-emerald-50/70 text-gray-700 hover:text-[#15803D] border border-gray-200 hover:border-emerald-300 text-sm font-semibold hover:-translate-y-0.5 transition-all duration-200"
            >
              <History className="w-4 h-4 text-[#15803D]" />
              <span>View My History</span>
            </Link>
          ) : (
            <Link
              to="/login"
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-emerald-50/70 text-gray-700 hover:text-[#15803D] border border-gray-200 hover:border-emerald-300 text-sm font-semibold hover:-translate-y-0.5 transition-all duration-200"
            >
              <LogIn className="w-4 h-4 text-[#15803D]" />
              <span>Sign In to Track Progress</span>
            </Link>
          )}
        </div>

        {/* Minimal Scope Pill Strip */}
        <div className="pt-3 flex flex-wrap items-center justify-center gap-2.5 text-xs text-gray-500">
          {['Scope 2: 0.82 kg/kWh Grid', 'Scope 1: 42.5 kg/LPG Cylinder', 'Gemini AI 30-Day Plan'].map(
            (item) => (
              <span
                key={item}
                className="px-3 py-1 rounded-full bg-gray-50 border border-gray-200/80 hover:border-emerald-300 hover:bg-emerald-50/60 hover:text-[#15803D] transition-colors duration-200"
              >
                {item}
              </span>
            )
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="space-y-5">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">How It Works</h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Three straightforward steps from daily habits to actionable insights
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="group bg-white rounded-2xl border border-gray-200/80 p-6 shadow-[0_4px_20px_rgba(17,24,39,0.03)] hover:border-emerald-300 hover:-translate-y-1.5 hover:shadow-[0_14px_30px_-10px_rgba(21,128,61,0.16)] transition-all duration-300 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#15803D] group-hover:bg-[#15803D] group-hover:text-white group-hover:scale-105 transition-all duration-300 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-gray-400 group-hover:text-[#15803D] transition-colors duration-200">
                    Step {item.step}
                  </span>
                </div>
                <div>
                  <h3 className="text-base font-semibold text-gray-900">{item.title}</h3>
                  <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Indian Emission Benchmarks */}
      <section className="bg-white rounded-2xl border border-gray-200/80 p-6 sm:p-8 shadow-[0_4px_20px_rgba(17,24,39,0.03)] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Quick Indian Emission Benchmarks</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Standard factors used in EcoPulse AI calculations
            </p>
          </div>
          <Link
            to="/audit"
            className="group inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] hover:underline"
          >
            <span>Open Calculator</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {INDIA_BENCHMARKS.map((bench) => (
            <div
              key={bench.title}
              className="rounded-xl bg-gray-50/80 border border-gray-200/70 p-4 space-y-1 hover:bg-emerald-50/60 hover:border-emerald-300 hover:-translate-y-1 hover:shadow-sm transition-all duration-200"
            >
              <div className="text-base font-bold text-[#15803D]">{bench.metric}</div>
              <div className="text-sm font-semibold text-gray-900">{bench.title}</div>
              <p className="text-xs text-gray-500">{bench.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
