import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Calendar,
  PlusCircle,
  Trash2,
  TrendingDown,
  TrendingUp,
  History as HistoryIcon
} from 'lucide-react';
import {
  fetchAuditHistoryRequest,
  deleteAuditRequest,
  clearAuditHistoryRequest
} from '../services/api';
import { CONTRIBUTOR_META } from '../constants/emissionConfig';
import AuditResultsCard from '../components/AuditResultsCard';
import AiPlanCard from '../components/AiPlanCard';
import HistoryTrendChart from '../components/HistoryTrendChart';

const formatDate = (isoDate) =>
  new Date(isoDate).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

const computeStats = (list) => {
  const totalAudits = list.length;
  const sumMonthly = list.reduce((acc, item) => acc + item.emissions.totalMonthlyKg, 0);
  const averageMonthlyKg = totalAudits > 0 ? Number((sumMonthly / totalAudits).toFixed(1)) : 0;
  const latestMonthlyKg = totalAudits > 0 ? list[0].emissions.totalMonthlyKg : 0;
  const previousMonthlyKg = totalAudits > 1 ? list[1].emissions.totalMonthlyKg : null;
  const trendDeltaKg =
    previousMonthlyKg !== null
      ? Number((latestMonthlyKg - previousMonthlyKg).toFixed(1))
      : null;

  return { totalAudits, averageMonthlyKg, latestMonthlyKg, trendDeltaKg };
};

export default function HistoryPage() {
  const [audits, setAudits] = useState([]);
  const [stats, setStats] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [clearingAll, setClearingAll] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadHistory = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await fetchAuditHistoryRequest();
        if (!active) return;
        setAudits(data.audits || []);
        setStats(data.stats || null);
        if (data.audits?.length > 0) {
          setSelectedId(data.audits[0]._id);
        }
      } catch (err) {
        if (!active) return;
        setError(err.response?.data?.error || 'Failed to load audit history.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadHistory();
    return () => {
      active = false;
    };
  }, []);

  const handleDeleteOne = async (id) => {
    setError('');
    setDeletingId(id);
    try {
      await deleteAuditRequest(id);
      const updated = audits.filter((item) => item._id !== id);
      setAudits(updated);
      setStats(computeStats(updated));
      if (selectedId === id) {
        setSelectedId(updated[0]?._id || null);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete audit record.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleClearAll = async () => {
    setError('');
    setClearingAll(true);
    try {
      await clearAuditHistoryRequest();
      setAudits([]);
      setStats(computeStats([]));
      setSelectedId(null);
      setConfirmClearAll(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to clear audit history.');
    } finally {
      setClearingAll(false);
    }
  };

  const selectedAudit = audits.find((a) => a._id === selectedId) || audits[0] || null;
  const trendDelta = stats?.trendDeltaKg;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
            My Carbon Audit History
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Review past audits, monthly averages, and manage your saved records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {audits.length > 0 && !confirmClearAll && (
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-white hover:bg-red-50 text-red-600 border border-gray-200 hover:border-red-200 text-xs sm:text-sm font-semibold transition cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear All History</span>
            </button>
          )}

          {audits.length > 0 && confirmClearAll && (
            <div className="animate-smooth-in flex items-center gap-2 bg-red-50 border border-red-200 px-3 py-1.5 rounded-lg">
              <span className="text-xs font-semibold text-red-800">Delete all {audits.length}?</span>
              <button
                type="button"
                disabled={clearingAll}
                onClick={handleClearAll}
                className="px-2.5 py-1 rounded-md bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition disabled:opacity-60 cursor-pointer"
              >
                {clearingAll ? 'Clearing...' : 'Confirm'}
              </button>
              <button
                type="button"
                disabled={clearingAll}
                onClick={() => setConfirmClearAll(false)}
                className="px-2.5 py-1 rounded-md bg-white text-gray-700 border border-gray-200 text-xs font-semibold hover:bg-gray-50 transition cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          <Link
            to="/audit"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs sm:text-sm font-semibold transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Audit</span>
          </Link>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="eco-card bg-white rounded-2xl border border-gray-200/80 p-12 text-center text-sm text-gray-500">
          Loading your saved audits...
        </div>
      ) : audits.length === 0 ? (
        <div className="eco-card bg-white rounded-2xl border border-gray-200/80 p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-[#15803D] flex items-center justify-center mx-auto">
            <HistoryIcon className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">No audits saved yet</h2>
            <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
              Run your first EcoPulse AI calculation to save and compare audits.
            </p>
          </div>
          <Link
            to="/audit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold transition"
          >
            Run Your First Audit
          </Link>
        </div>
      ) : (
        <>
          {/* Summary Stats */}
          <div className="no-print grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="eco-card bg-white rounded-2xl border border-gray-200/80 p-5 shadow-[0_4px_20px_rgba(17,24,39,0.03)]">
              <span className="text-xs font-medium text-gray-500">Total Saved Audits</span>
              <div className="text-3xl font-bold text-gray-900 mt-1">{stats?.totalAudits ?? 0}</div>
            </div>

            <div className="eco-card bg-white rounded-2xl border border-gray-200/80 p-5 shadow-[0_4px_20px_rgba(17,24,39,0.03)]">
              <span className="text-xs font-medium text-gray-500">Average Monthly CO2</span>
              <div className="text-3xl font-bold text-gray-900 mt-1">
                {stats?.averageMonthlyKg ?? 0}{' '}
                <span className="text-xs font-normal text-gray-500">kg/mo</span>
              </div>
            </div>

            <div className="eco-card bg-white rounded-2xl border border-gray-200/80 p-5 shadow-[0_4px_20px_rgba(17,24,39,0.03)]">
              <span className="text-xs font-medium text-gray-500">Latest vs Previous</span>
              <div className="mt-1">
                {trendDelta === null ? (
                  <span className="text-sm font-medium text-gray-500">
                    Run 1 more audit to compare
                  </span>
                ) : (
                  <span
                    className={`inline-flex items-center gap-1.5 text-xl font-bold ${
                      trendDelta <= 0 ? 'text-emerald-600' : 'text-amber-600'
                    }`}
                  >
                    {trendDelta <= 0 ? (
                      <TrendingDown className="w-5 h-5" />
                    ) : (
                      <TrendingUp className="w-5 h-5" />
                    )}
                    {trendDelta > 0 ? `+${trendDelta}` : trendDelta} kg CO2
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Monthly Trend Line Chart */}
          <HistoryTrendChart audits={audits} />

          {/* Past Audits + Selected Detail */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="no-print eco-card lg:col-span-7 bg-white rounded-2xl border border-gray-200/80 shadow-[0_8px_30px_rgba(17,24,39,0.04)] overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-sm font-bold text-gray-900">Past Audits</h2>
                <span className="text-xs text-gray-400">Select an audit or delete individually</span>
              </div>

              <div className="divide-y divide-gray-100">
                {audits.map((item) => {
                  const isSelected = selectedAudit?._id === item._id;
                  const isDeleting = deletingId === item._id;
                  const badgeMeta =
                    CONTRIBUTOR_META[item.highestContributor] || CONTRIBUTOR_META.Electricity;

                  return (
                    <div
                      key={item._id}
                      className={`px-6 py-4 transition-all duration-200 flex items-center justify-between gap-3 ${
                        isSelected ? 'bg-emerald-50/70' : 'hover:bg-emerald-50/35'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedId(item._id)}
                        className="flex-1 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer min-w-0"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                            <Calendar className="w-3.5 h-3.5" />
                            <span className="font-medium text-gray-700">
                              {formatDate(item.createdAt)}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${badgeMeta.badgeClass}`}
                            >
                              Peak: {item.highestContributor}
                            </span>
                          </div>
                          <div className="text-xs text-gray-500">
                            {item.electricityKwh} kWh • {item.commuteKm} km/d ({item.transportMode}) •{' '}
                            {item.cookingFuelType === 'png'
                              ? `PNG ${item.pngScm} SCM`
                              : item.cookingFuelType === 'electric' || item.cylinderDays === 0
                                ? 'Electric cooking'
                                : `LPG ${item.cylinderDays}d`}
                          </div>
                        </div>

                        <div className="sm:text-right shrink-0">
                          <div className="text-base font-bold text-gray-900">
                            {item.emissions.totalMonthlyKg} kg/mo
                          </div>
                          <div className="text-[11px] font-medium text-[#15803D]">
                            {item.emissions.annualTonnes} t/yr
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => handleDeleteOne(item._id)}
                        aria-label={`Delete audit from ${formatDate(item.createdAt)}`}
                        title="Delete this audit"
                        className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition disabled:opacity-50 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="eco-card lg:col-span-5 bg-white rounded-2xl border border-gray-200/80 shadow-[0_8px_30px_rgba(17,24,39,0.04)] p-6 sm:p-7">
              {selectedAudit && (
                <div key={selectedAudit._id} className="animate-smooth-in">
                  <AuditResultsCard audit={selectedAudit} />
                </div>
              )}
            </div>
          </div>

          {selectedAudit?.aiRecommendations?.length > 0 && (
            <div key={`hist-plan-${selectedAudit._id}`} className="animate-smooth-in">
              <AiPlanCard
                recommendations={selectedAudit.aiRecommendations}
                totalMonthlyKg={selectedAudit.emissions?.totalMonthlyKg ?? 0}
                highestContributor={selectedAudit.highestContributor}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
