import { useMemo, useState } from 'react';
import { Check, Copy, Sparkles, Zap, Car, Flame, TrendingDown } from 'lucide-react';

const CATEGORY_STYLES = {
  Electricity: {
    label: 'Electricity',
    badgeClass: 'bg-orange-50 text-orange-700 border-orange-200',
    icon: Zap
  },
  Commute: {
    label: 'Commute',
    badgeClass: 'bg-emerald-50 text-[#15803D] border-emerald-200',
    icon: Car
  },
  Cooking: {
    label: 'Cooking',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
    icon: Flame
  }
};

const inferCategory = (text) => {
  const lower = text.toLowerCase();
  if (/\b(lpg|png|cylinder|scm|cook|stove|kettle|pot|lid|pulse|lentil|induction)\b/.test(lower)) {
    return 'Cooking';
  }
  if (/\b(commute|car|bike|bus|metro|transit|carpool|errand|walk|cycle|tyre|engine|km)\b/.test(lower)) {
    return 'Commute';
  }
  return 'Electricity';
};

const extractSavedKg = (text) => {
  // Prefer explicit "X kg CO2" (or "X–Y kg CO2") first
  const co2Matches = [
    ...text.matchAll(/(\d+(?:\.\d+)?)(?:\s*[-–]\s*(\d+(?:\.\d+)?))?\s*kg\s*(?:of\s*)?CO2/gi)
  ];
  if (co2Matches.length > 0) {
    const last = co2Matches[co2Matches.length - 1];
    const a = Number(last[1]);
    const b = last[2] ? Number(last[2]) : a;
    return Number(((a + b) / 2).toFixed(1));
  }

  // Fallback to generic "X kg" (use last match so "1.5 kg LPG" doesn't override CO2)
  const kgMatches = [...text.matchAll(/(\d+(?:\.\d+)?)(?:\s*[-–]\s*(\d+(?:\.\d+)?))?\s*kg\b/gi)];
  if (kgMatches.length > 0) {
    const last = kgMatches[kgMatches.length - 1];
    const a = Number(last[1]);
    const b = last[2] ? Number(last[2]) : a;
    return Number(((a + b) / 2).toFixed(1));
  }

  const kwhMatch = text.match(/(\d+(?:\.\d+)?)\s*kWh/i);
  if (kwhMatch) {
    return Number((Number(kwhMatch[1]) * 0.82).toFixed(1));
  }

  const scmMatch = text.match(/(\d+(?:\.\d+)?)\s*SCM/i);
  if (scmMatch) {
    return Number((Number(scmMatch[1]) * 2.0).toFixed(1));
  }

  return 0;
};

const parseTip = (rawTip) => {
  const tagMatch = rawTip.match(/^\[(Electricity|Commute|Cooking)\]\s*(.*)$/i);
  const category = tagMatch
    ? tagMatch[1].charAt(0).toUpperCase() + tagMatch[1].slice(1).toLowerCase()
    : inferCategory(rawTip);
  const text = (tagMatch ? tagMatch[2] : rawTip).trim();
  const savedKg = extractSavedKg(text);

  return { category, text, savedKg };
};

export default function AiPlanCard({
  recommendations = [],
  totalMonthlyKg = 0,
  highestContributor = ''
}) {
  const [copied, setCopied] = useState(false);
  const [checkedSet, setCheckedSet] = useState(() => new Set());

  const parsedTips = useMemo(() => recommendations.map(parseTip), [recommendations]);

  const { selectedCount, totalSavedKg, projectedMonthlyKg, reductionPct } = useMemo(() => {
    let saved = 0;
    checkedSet.forEach((idx) => {
      if (parsedTips[idx]) {
        saved += parsedTips[idx].savedKg;
      }
    });
    const cappedSaved = totalMonthlyKg > 0 ? Math.min(saved, totalMonthlyKg) : saved;
    const projected = totalMonthlyKg > 0 ? Math.max(0, totalMonthlyKg - cappedSaved) : 0;
    const pct = totalMonthlyKg > 0 ? Math.round((cappedSaved / totalMonthlyKg) * 100) : 0;

    return {
      selectedCount: checkedSet.size,
      totalSavedKg: Number(cappedSaved.toFixed(1)),
      projectedMonthlyKg: Number(projected.toFixed(1)),
      reductionPct: pct
    };
  }, [checkedSet, parsedTips, totalMonthlyKg]);

  if (!recommendations || recommendations.length === 0) return null;

  const toggleTip = (index) => {
    setCheckedSet((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  const toggleAll = () => {
    if (checkedSet.size === parsedTips.length) {
      setCheckedSet(new Set());
    } else {
      setCheckedSet(new Set(parsedTips.map((_, idx) => idx)));
    }
  };

  const handleCopyPlan = () => {
    const text = parsedTips
      .map((tip, i) => `${i + 1}. [${tip.category}] ${tip.text}`)
      .join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="eco-card bg-white rounded-2xl border border-gray-200/80 shadow-[0_8px_30px_rgba(17,24,39,0.05)] p-6 sm:p-8 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#15803D] flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-gray-900">AI 30-Day Reduction Plan</h2>
              {highestContributor && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-[#15803D] border border-emerald-200">
                  Focused on {highestContributor}
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Select actions below to simulate your monthly CO2 reduction
            </p>
          </div>
        </div>

        <div className="no-print flex items-center gap-2 self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={toggleAll}
            className="text-xs font-semibold text-gray-600 hover:text-[#15803D] bg-gray-50 hover:bg-emerald-50 border border-gray-200 hover:border-emerald-200 px-3 py-2 rounded-lg transition cursor-pointer"
          >
            {selectedCount === parsedTips.length ? 'Clear All' : 'Select All'}
          </button>

          <button
            type="button"
            onClick={handleCopyPlan}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:text-white hover:bg-[#15803D] bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-lg transition-all duration-200 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Plan</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Interactive Savings Simulator Bar */}
      <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs">
          <div className="p-2 rounded-lg bg-[#15803D] text-white shrink-0">
            <TrendingDown className="w-4 h-4" />
          </div>
          <div>
            <span className="font-semibold text-gray-900 block">
              {selectedCount === 0
                ? 'Tap any tip to calculate potential savings'
                : `${selectedCount} of ${parsedTips.length} actions selected`}
            </span>
            {totalMonthlyKg > 0 && (
              <span className="text-gray-600">
                Projected footprint:{' '}
                <strong className="text-[#15803D]">{projectedMonthlyKg} kg CO2/mo</strong>
                {reductionPct > 0 && ` (-${reductionPct}%)`}
              </span>
            )}
          </div>
        </div>

        <div className="sm:text-right">
          <span className="text-[11px] font-medium text-gray-500 block">
            Estimated Monthly Savings
          </span>
          <span className="text-lg font-bold text-[#15803D]">
            -{totalSavedKg} kg CO2
          </span>
        </div>
      </div>

      {/* Checkable 6-Tip Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {parsedTips.map((tip, index) => {
          const isChecked = checkedSet.has(index);
          const style = CATEGORY_STYLES[tip.category] || CATEGORY_STYLES.Electricity;
          const CatIcon = style.icon;

          return (
            <button
              key={index}
              type="button"
              onClick={() => toggleTip(index)}
              aria-pressed={isChecked}
              className={`eco-subcard text-left p-4 rounded-xl border cursor-pointer flex items-start gap-3 ${
                isChecked
                  ? 'bg-emerald-50/75 border-[#15803D] shadow-xs'
                  : 'bg-gray-50/60 border-gray-200/80 hover:bg-emerald-50/40'
              }`}
            >
              {/* Checkbox */}
              <span
                className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-all duration-300 ${
                  isChecked
                    ? 'bg-[#15803D] border-[#15803D] text-white scale-105'
                    : 'bg-white border-gray-300 text-transparent scale-100'
                }`}
              >
                <Check className={`w-3.5 h-3.5 transition-transform duration-200 ${isChecked ? 'scale-100' : 'scale-50'}`} />
              </span>

              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${style.badgeClass}`}
                  >
                    <CatIcon className="w-3 h-3" />
                    {style.label}
                  </span>

                  {tip.savedKg > 0 && (
                    <span className="text-[11px] font-semibold text-[#15803D]">
                      -{tip.savedKg} kg CO2/mo
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-[13px] text-gray-700 leading-relaxed">{tip.text}</p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
