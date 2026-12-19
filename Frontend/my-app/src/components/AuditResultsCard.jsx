import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { AlertTriangle, CheckCircle2, Printer } from 'lucide-react';
import { CONTRIBUTOR_META } from '../constants/emissionConfig';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function AuditResultsCard({ audit, showSaveBanner = false }) {
  const metrics = useMemo(() => {
    if (!audit?.emissions) return null;
    const { energyCo2, commuteCo2, lpgCo2, totalMonthlyKg } = audit.emissions;
    const total = totalMonthlyKg || energyCo2 + commuteCo2 + lpgCo2 || 1;

    const cookingLabel =
      audit.cookingFuelType === 'png'
        ? 'Cooking Fuel (PNG)'
        : audit.cookingFuelType === 'electric'
          ? 'Cooking (Electric)'
          : 'Cooking Gas (LPG)';

    const items = [
      {
        key: 'Electricity',
        label: CONTRIBUTOR_META.Electricity.label,
        value: energyCo2,
        percent: Math.round((energyCo2 / total) * 100),
        color: CONTRIBUTOR_META.Electricity.color
      },
      {
        key: 'Commute',
        label: CONTRIBUTOR_META.Commute.label,
        value: commuteCo2,
        percent: Math.round((commuteCo2 / total) * 100),
        color: CONTRIBUTOR_META.Commute.color
      },
      {
        key: 'Cooking Fuel',
        label: cookingLabel,
        value: lpgCo2,
        percent: Math.round((lpgCo2 / total) * 100),
        color: CONTRIBUTOR_META['Cooking Fuel'].color
      }
    ];

    const topMeta = CONTRIBUTOR_META[audit.highestContributor] || CONTRIBUTOR_META.Electricity;
    const topKey = audit.highestContributor === 'LPG' ? 'Cooking Fuel' : audit.highestContributor;
    const topItem = items.find((i) => i.key === topKey) || items[0];

    return { items, topMeta, topItem, cookingLabel };
  }, [audit]);

  const chartData = useMemo(() => {
    if (!audit?.emissions) return null;
    return {
      labels: ['Electricity', 'Commute', 'Cooking Fuel'],
      datasets: [
        {
          data: [
            audit.emissions.energyCo2,
            audit.emissions.commuteCo2,
            audit.emissions.lpgCo2
          ],
          backgroundColor: [
            CONTRIBUTOR_META.Electricity.color,
            CONTRIBUTOR_META.Commute.color,
            CONTRIBUTOR_META['Cooking Fuel'].color
          ],
          borderColor: ['#FFFFFF', '#FFFFFF', '#FFFFFF'],
          borderWidth: 3,
          hoverOffset: 5
        }
      ]
    };
  }, [audit]);

  const chartOptions = {
    cutout: '72%',
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#111827',
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => ` ${ctx.label}: ${ctx.raw} kg CO2`
        }
      }
    }
  };

  if (!audit || !metrics) return null;

  return (
    <div className="space-y-5">
      {/* Total Summary */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Estimated Carbon Impact
          </span>
          <div className="flex items-center gap-2">
            {showSaveBanner && (
              audit.savedToHistory ? (
                <span className="no-print inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                  <CheckCircle2 className="w-3 h-3" /> Saved
                </span>
              ) : (
                <Link to="/login" className="no-print text-[11px] font-semibold text-[#15803D] hover:underline">
                  Sign in to save
                </Link>
              )
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-[#15803D] bg-emerald-50 hover:bg-[#15803D] hover:text-white border border-emerald-200 transition cursor-pointer"
              title="Print or save audit summary as PDF"
            >
              <Printer className="w-3 h-3" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>

        <div className="flex items-baseline gap-2 mt-1.5">
          <span className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
            {audit.emissions.totalMonthlyKg}
          </span>
          <span className="text-sm text-gray-500">kg CO2 / month</span>
        </div>

        <div className="mt-1.5 text-xs text-gray-500">
          Annual Output:{' '}
          <span className="font-semibold text-gray-800">
            {audit.emissions.annualTonnes} tonnes / year
          </span>
        </div>
      </div>

      {/* Doughnut Chart */}
      <div className="relative py-2">
        <div className="h-44 w-full flex items-center justify-center">
          <Doughnut data={chartData} options={chartOptions} />
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[11px] font-medium text-gray-400">Total</span>
          <span className="text-lg font-bold text-gray-900">{audit.emissions.totalMonthlyKg}</span>
          <span className="text-[10px] text-gray-400">kg CO2</span>
        </div>
      </div>

      {/* Highest Contributor Alert */}
      <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-amber-900 block">
            Highest Contributor: {metrics.topMeta.label}
          </span>
          <span className="text-amber-800">
            {metrics.topItem.percent}% ({metrics.topItem.value} kg CO2) of monthly emissions.
          </span>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="space-y-3 pt-1">
        {metrics.items.map((item) => (
          <div key={item.key} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 font-medium text-gray-700">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                <span>{item.label}</span>
              </div>
              <span className="font-semibold text-gray-900">
                {item.value} kg <span className="text-gray-400 font-normal">({item.percent}%)</span>
              </span>
            </div>
            <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  width: `${Math.max(item.percent, 4)}%`,
                  backgroundColor: item.color
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
