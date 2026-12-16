import { useState } from 'react';
import { Check, Copy, Sparkles } from 'lucide-react';

export default function AiPlanCard({ recommendations = [] }) {
  const [copied, setCopied] = useState(false);

  if (!recommendations || recommendations.length === 0) return null;

  const handleCopyPlan = () => {
    const text = recommendations.map((tip, i) => `${i + 1}. ${tip}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="bg-white rounded-2xl border border-gray-200/80 shadow-[0_8px_30px_rgba(17,24,39,0.05)] p-6 sm:p-8 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#15803D] flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">AI 30-Day Reduction Plan</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              {recommendations.length} personalized suggestions tailored to your electricity, commute, and LPG usage
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopyPlan}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:text-white hover:bg-[#15803D] bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-lg transition-all duration-200 cursor-pointer shrink-0"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Copied Plan</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy All Tips</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {recommendations.map((tip, index) => (
          <div
            key={index}
            className="group p-4 rounded-xl bg-gray-50/70 border border-gray-200/80 hover:bg-emerald-50/50 hover:border-emerald-300 hover:-translate-y-0.5 hover:shadow-xs transition-all duration-200 flex items-start gap-3"
          >
            <span className="w-6 h-6 rounded-lg bg-emerald-100 text-[#15803D] group-hover:bg-[#15803D] group-hover:text-white transition-colors duration-200 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
              {index + 1}
            </span>
            <p className="text-xs sm:text-[13px] text-gray-700 leading-relaxed">{tip}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
