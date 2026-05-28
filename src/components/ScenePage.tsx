import { useState } from 'react';
import { INDUSTRIES_DATA } from '../data';
import { IndustryScenario } from '../types';
import IndustryModal from './IndustryModal';

const INDUSTRY_STYLE: Record<string, { bg: string; icon: string }> = {
  logistics:    { bg: 'bg-blue-50',   icon: '📦' },
  catering:     { bg: 'bg-orange-50', icon: '🍽️' },
  manufacturing:{ bg: 'bg-gray-100',  icon: '⚙️' },
  property:     { bg: 'bg-green-50',  icon: '🏢' },
  outfield:     { bg: 'bg-lime-50',   icon: '🌿' },
  autorepair:   { bg: 'bg-slate-100', icon: '🔧' },
  medical:      { bg: 'bg-red-50',    icon: '🏥' },
  farming:      { bg: 'bg-yellow-50', icon: '🌾' },
  security:     { bg: 'bg-indigo-50', icon: '🛡️' },
  grid:         { bg: 'bg-amber-50',  icon: '⚡' },
  construction: { bg: 'bg-orange-50', icon: '🏗️' },
  sales:        { bg: 'bg-purple-50', icon: '📊' },
  housekeeping: { bg: 'bg-teal-50',   icon: '🧹' },
  campus:       { bg: 'bg-cyan-50',   icon: '🎓' },
};

export default function ScenePage() {
  const [selected, setSelected] = useState<IndustryScenario | null>(null);

  if (!selected) {
    return (
      <div className="px-4 py-4">
        <div className="mb-4">
          <h2 className="text-base font-bold text-gray-900">选择作业场景</h2>
          <p className="text-xs text-gray-400 mt-0.5">选择行业，查看字段配置与输出预览</p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {INDUSTRIES_DATA.map(s => {
            const style = INDUSTRY_STYLE[s.id] ?? { bg: 'bg-gray-100', icon: '📋' };
            return (
              <button key={s.id} onClick={() => setSelected(s)}
                className="flex flex-col items-center gap-2 bg-white rounded-2xl p-3 shadow-sm border border-gray-50 active:scale-95 transition-all">
                <div className={`w-12 h-12 rounded-xl ${style.bg} flex items-center justify-center`}>
                  <span className="text-2xl">{style.icon}</span>
                </div>
                <span className="text-[11px] text-gray-700 font-medium text-center leading-tight">{s.name}</span>
                <span className="text-[9px] text-gray-400 text-center leading-tight">{s.userType}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return <IndustryModal scenario={selected} onClose={() => setSelected(null)} />;
}
