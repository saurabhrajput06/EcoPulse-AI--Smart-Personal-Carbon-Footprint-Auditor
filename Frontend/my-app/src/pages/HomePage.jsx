import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Clock,
  Sparkles,
  LogIn,
  UserPlus,
  History,
  Calculator
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { INDIA_BENCHMARKS } from '../constants/emissionConfig';
import treeClusterImg from '../assets/tree-cluster.png';
import treeSaplingImg from '../assets/tree-sapling.png';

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
    desc: 'View your Scope 1, 2 & 3 emissions on a clean Doughnut chart with your highest contributor highlighted.',
    icon: BarChart3
  },
  {
    step: '03',
    title: 'AI 30-Day Reduction Roadmap',
    desc: 'Get 6 practical, quantified tips tailored to Indian households and track your progress over time.',
    icon: Sparkles
  }
];

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
      {/* Minimal Modern Hero Card with Flanking Tree Illustrations */}
      <section className="eco-card relative overflow-hidden bg-white/95 rounded-3xl border border-gray-200/80 shadow-[0_12px_40px_rgba(17,24,39,0.05)] px-6 sm:px-12 py-10 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-6">
          {/* Left Minimal Tree PNG */}
          <div className="hidden md:flex md:col-span-2 justify-center">
            <img
              src={treeSaplingImg}
              alt="Minimal forest green sapling tree"
              className="w-28 lg:w-32 h-auto object-contain select-none hover:scale-105 transition-transform duration-300"
            />
          </div>

          {/* Center Quotes & Auth-First CTAs */}
          <div className="md:col-span-8 text-center space-y-6">
            {/* <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/70 text-[#15803D] text-xs font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#15803D] animate-none" />
              India-Calibrated Carbon Auditing
            </div> */}

            <h1 className="text-3xl sm:text-5xl font-bold text-gray-900 tracking-tight leading-tight">
              Measure Your Carbon Footprint &amp;{' '}
              <span className="text-[#15803D]">Reduce It Simply</span>
            </h1>

            <p className="text-sm sm:text-base text-gray-500 max-w-xl mx-auto leading-relaxed">
              Calculate monthly emissions across CEA grid electricity, daily road commute, and 14.2 kg domestic LPG cylinders—with a clear 3-step AI action plan.
            </p>

            {/* Primary Focus: Sign Up & Login when logged out */}
            {isAuthenticated ? (
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                <Link
                  to="/audit"
                  className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold shadow-sm hover:shadow-md hover:shadow-emerald-900/15 hover:-translate-y-0.5 transition-all duration-200"
                >
                  <Calculator className="w-4 h-4" />
                  <span>Open Calculator</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
                </Link>

                <Link
                  to="/history"
                  className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-emerald-50/70 text-gray-700 hover:text-[#15803D] border border-gray-200 hover:border-emerald-300 text-sm font-semibold hover:-translate-y-0.5 transition-all duration-200"
                >
                  <History className="w-4 h-4 text-[#15803D]" />
                  <span>View My History</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-3 pt-1">
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Link
                    to="/register"
                    className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold shadow-sm hover:shadow-md hover:shadow-emerald-900/15 hover:-translate-y-0.5 transition-all duration-200"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Sign Up Free</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
                  </Link>

                  <Link
                    to="/login"
                    className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white hover:bg-emerald-50/70 text-gray-800 hover:text-[#15803D] border border-gray-200 hover:border-emerald-300 text-sm font-semibold hover:-translate-y-0.5 transition-all duration-200"
                  >
                    <LogIn className="w-4 h-4 text-[#15803D]" />
                    <span>Login to Continue</span>
                  </Link>
                </div>
                <p className="text-xs text-gray-400">
                  Sign in or create a free account to access the carbon calculator and save your audit history.
                </p>
              </div>
            )}

            <div className="pt-3 flex flex-wrap items-center justify-center gap-2.5 text-xs">
              {[
                { tag: 'Scope 1', text: 'LPG / PNG Cooking Fuel' },
                { tag: 'Scope 2', text: '0.82 kg/kWh CEA Grid' },
                { tag: 'Scope 3', text: 'Daily Commute & Transit' },
                { tag: 'AI Plan', text: '6-Tip 30-Day Roadmap' }
              ].map((item) => (
                <span
                  key={item.tag}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50/70 border border-emerald-200/80 text-gray-800 font-semibold hover:border-[#15803D]/60 hover:bg-emerald-50 hover:shadow-xs transition-all duration-200"
                >
                  <span className="font-bold text-[#15803D]">{item.tag}:</span>
                  <span>{item.text}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Right Minimal Tree Cluster PNG */}
          <div className="flex md:col-span-2 justify-center">
            <img
              src={treeClusterImg}
              alt="Minimal emerald and sage green trees"
              className="w-28 md:w-32 lg:w-36 h-auto object-contain select-none hover:scale-105 transition-transform duration-300"
            />
          </div>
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
                className="eco-card group bg-white rounded-2xl border border-gray-200/80 p-6 shadow-[0_4px_20px_rgba(17,24,39,0.03)] space-y-4"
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
      <section className="eco-card bg-white rounded-2xl border border-gray-200/80 p-6 sm:p-8 shadow-[0_4px_20px_rgba(17,24,39,0.03)] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Quick Indian Emission Benchmarks</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Standard factors used in EcoPulse AI calculations
            </p>
          </div>
          {isAuthenticated && (
            <Link
              to="/audit"
              className="group inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] hover:underline"
            >
              <span>Open Calculator</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {INDIA_BENCHMARKS.map((bench) => (
            <div
              key={bench.title}
              className="eco-subcard rounded-xl bg-gray-50/80 border border-gray-200/70 p-4 space-y-1 hover:bg-emerald-50/60"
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
