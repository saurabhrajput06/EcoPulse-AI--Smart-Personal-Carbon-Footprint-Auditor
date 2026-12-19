import { Leaf } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="no-print w-full border-t border-gray-200/70 bg-white/70 backdrop-blur-sm py-4 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 text-xs text-gray-500 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Leaf className="w-3.5 h-3.5 text-[#15803D]" />
          <span className="font-semibold text-gray-800">EcoPulse AI</span>
          <span>— India-Calibrated Carbon Footprint Auditor</span>
        </div>
        <span>Electricity • Commute • Domestic LPG</span>
      </div>
    </footer>
  );
}
