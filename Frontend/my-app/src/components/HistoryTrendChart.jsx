import { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { TrendingUp } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip);

const formatShortDate = (isoDate) =>
  new Date(isoDate).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short'
  });

export default function HistoryTrendChart({ audits = [] }) {
  const chronological = useMemo(() => [...audits].reverse(), [audits]);

  const chartData = useMemo(() => {
    const labels = chronological.map((item) => formatShortDate(item.createdAt));
    const values = chronological.map((item) => item.emissions.totalMonthlyKg);

    return {
      labels,
      datasets: [
        {
          label: 'Monthly CO2 (kg)',
          data: values,
          borderColor: '#15803D',
          backgroundColor: 'rgba(21, 128, 61, 0.12)',
          pointBackgroundColor: '#FFFFFF',
          pointBorderColor: '#15803D',
          pointBorderWidth: 2.5,
          pointRadius: 4.5,
          pointHoverRadius: 6,
          borderWidth: 2.5,
          tension: 0.35,
          fill: true
        }
      ]
    };
  }, [chronological]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#111827',
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => {
            const audit = chronological[ctx.dataIndex];
            const tonnes = audit?.emissions?.annualTonnes ?? '';
            return ` ${ctx.raw} kg CO2/mo${tonnes ? ` (${tonnes} t/yr)` : ''}`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#6B7280', font: { size: 11 } }
      },
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(229, 231, 235, 0.7)' },
        ticks: {
          color: '#6B7280',
          font: { size: 11 },
          callback: (val) => `${val} kg`
        }
      }
    }
  };

  if (audits.length === 0) return null;

  return (
    <div className="no-print eco-card bg-white rounded-2xl border border-gray-200/80 shadow-[0_4px_20px_rgba(17,24,39,0.03)] p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#15803D] flex items-center justify-center">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-gray-900">Monthly Carbon Emissions Trend</h2>
            <p className="text-xs text-gray-500">
              Chronological progress across your {audits.length} saved{' '}
              {audits.length === 1 ? 'audit' : 'audits'}
            </p>
          </div>
        </div>

        {audits.length === 1 && (
          <span className="text-[11px] font-medium text-gray-400">
            Save 1 more audit to see trend slope
          </span>
        )}
      </div>

      <div className="h-56 w-full">
        <Line data={chartData} options={chartOptions} />
      </div>
    </div>
  );
}
