/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { INDUSTRIES_DATA } from '../data';
import { IndustryScenario } from '../types';
import { 
  Users, 
  AlertCircle, 
  ListTodo, 
  Volume2, 
  Cpu, 
  Sparkles, 
  ArrowRight, 
  Layers, 
  ChevronRight,
  ClipboardList,
  Flame,
  CornerDownRight,
  Database,
  ArrowDownToLine
} from 'lucide-react';

interface ScenarioSectionProps {
  onSelectScenario: (scenario: IndustryScenario) => void;
}

export default function ScenarioSection({ onSelectScenario }: ScenarioSectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>('全部');

  const categories = ['全部', '工业与科技', '物资与流通', '消费与流通', '综合与服务', '社会治理'];

  const filteredScenarios = activeCategory === '全部'
    ? INDUSTRIES_DATA
    : INDUSTRIES_DATA.filter(s => s.category === activeCategory);

  return (
    <section className="bg-gray-50/50 py-16 lg:py-24 border-b border-gray-150" id="scenarios">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Block */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-bold">
            <Layers className="w-3.5 h-3.5" />
            <span>行业场景库 CATALOG</span>
          </div>
          <h2 className="text-2.5xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
            适配14大行业大批量高频作业场景
          </h2>
          <p className="text-gray-500 text-sm sm:text-base leading-relaxed">
            告别低效打字与高差错的手记，黄鹂智声专为高复杂度的工科车间、冷链配送、公共服务及安保量身配置垂直模型。
          </p>

          {/* Filtering Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 pt-4">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-full border transition-all duration-150 ${
                  activeCategory === cat
                    ? 'bg-primary text-white border-primary shadow-xs'
                    : 'bg-white hover:bg-gray-50 text-gray-600 border-gray-200'
                }`}
                id={`cat-filter-${cat}`}
              >
                {cat} 
                <span className="ml-1 text-[10px] opacity-75">
                  ({cat === '全部' ? INDUSTRIES_DATA.length : INDUSTRIES_DATA.filter(s => s.category === cat).length})
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Scenarios Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="scenarios-grid">
          {filteredScenarios.map((sc, index) => (
            <div
              key={sc.id}
              className="group flex flex-col bg-white border border-gray-200 hover:border-primary/40 rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-1.5 hover:shadow-lg card-target-element"
              id={`scenario-card-${sc.id}`}
            >
              {/* Card Header */}
              <div className="px-5 py-4 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                    <span className="w-1.5 h-3.5 bg-primary rounded-xs"></span>
                    {sc.name}
                  </h3>
                  <span className="text-[10px] text-gray-400 font-mono mt-0.5 block uppercase tracking-wider">
                    {sc.id} · {sc.category}
                  </span>
                </div>
                <button
                  onClick={() => {
                    onSelectScenario(sc);
                    // Smooth scroll to demo section
                    const demoSec = document.getElementById('demo');
                    if (demoSec) {
                      demoSec.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-primary-light hover:bg-primary text-primary hover:text-white rounded-md text-xs font-semibold tracking-wide transition-all duration-150 cursor-pointer"
                  title="立刻载入模拟进行语音演练"
                >
                  <ArrowDownToLine className="w-3.5 h-3.5 shrink-0" />
                  <span>载入测试</span>
                </button>
              </div>

              {/* Card Body - Content */}
              <div className="p-5 flex-1 space-y-4 text-left text-xs text-gray-600">
                {/* 1. 使用人群 */}
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-gray-800 font-bold">
                    <Users className="w-3.5 h-3.5 text-gray-500" />
                    <span>使用人群</span>
                  </div>
                  <p className="text-gray-600 pl-5 text-[11px] leading-relaxed font-semibold">
                    {sc.userType}
                  </p>
                </div>

                {/* 2. 现有痛点 */}
                <div className="space-y-1 bg-red-50/50 p-2.5 rounded-lg border border-red-100/50">
                  <div className="flex items-center gap-1.5 text-red-700 font-bold">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>现有痛点</span>
                  </div>
                  <p className="text-red-800/90 pl-5 text-[11px] leading-relaxed">
                    {sc.painPoint}
                  </p>
                </div>

                {/* 3. 预设固定字段 */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-gray-800 font-bold">
                    <ListTodo className="w-3.5 h-3.5 text-gray-500" />
                    <span>预设固定字段</span>
                  </div>
                  <div className="flex flex-wrap gap-1 pl-5">
                    {Object.keys(sc.fields).map((itemKey) => (
                      <span
                        key={itemKey}
                        className="inline-block px-2 py-0.5 bg-gray-100 text-gray-600 rounded-sm font-mono text-[10px]"
                        title={sc.fields[itemKey]}
                      >
                        {itemKey}
                      </span>
                    ))}
                  </div>
                </div>

                {/* 4. 语音口述示例 */}
                <div className="space-y-1 bg-primary-light/30 p-2.5 rounded-lg border border-primary/10">
                  <div className="flex items-center gap-1.5 text-primary-dark font-bold">
                    <Volume2 className="w-3.5 h-3.5 text-primary" />
                    <span>语音口述示例</span>
                  </div>
                  <p className="text-gray-700 pl-5 text-[11px] leading-relaxed italic font-medium">
                    &ldquo;{sc.dictationSample}&rdquo;
                  </p>
                </div>

                {/* 5. AI结构化输出预览 */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-emerald-850 font-bold">
                    <Database className="w-3.5 h-3.5 text-emerald-500" />
                    <span>AI 结构化输出预览</span>
                  </div>
                  <div className="pl-5 border-l-2 border-emerald-500/30 space-y-1">
                    {Object.entries(sc.outputPreview).map(([k, v]) => (
                      <div key={k} className="flex justify-between text-[11px] py-0.5 border-b border-gray-50 pl-1 last:border-0">
                        <span className="text-gray-400 font-medium">{k}：</span>
                        <span className="text-gray-800 font-semibold truncate max-w-[180px]" title={v}>{v}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 6. 核心亮点 */}
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-amber-800 font-bold">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>核心亮点</span>
                  </div>
                  <p className="text-gray-800 pl-5 text-[11px] leading-relaxed font-semibold">
                    {sc.highlight}
                  </p>
                </div>
              </div>

              {/* Card Footer */}
              <div className="px-5 py-3.5 bg-gray-50/50 border-t border-gray-100 text-right mt-auto group-hover:bg-primary-light/10 transition-colors">
                <button
                  type="button"
                  onClick={() => {
                    onSelectScenario(sc);
                    const demoSec = document.getElementById('demo');
                    if (demoSec) {
                      demoSec.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-gray-500 group-hover:text-primary transition-colors cursor-pointer"
                >
                  <span>以此数据测试演练</span>
                  <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
