/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  Headphones, 
  Hand, 
  FileCode, 
  WifiOff, 
  ShieldAlert, 
  CheckCircle2, 
  Sparkles,
  ArrowRight
} from 'lucide-react';

export default function Advantages() {
  const advantages = [
    {
      num: '01',
      title: '硬件独家 · 嘈杂环境精准识别',
      description: '黄鹂智声降噪耳机，嘈杂环境识别率在98%以上，完全解决车间和户外手打识别不清、杂音重的问题。',
      detail: '独有耳道振动拾音与专属声学舱对立对冲降噪，95分贝打桩机底噪下提取晶莹剔透的一线员工口述声音。',
      icon: Headphones,
      badgeColor: 'bg-primary/10 text-primary',
    },
    {
      num: '02',
      title: '解放双手 · 高负荷专注本职',
      description: '戴手套、搬货、修车、配液、端菜、高空攀爬，双手全时腾空，无需拿出任何纸笔及触屏PDA。',
      detail: '结合骨传导触点和智能声音指令一键保存，前线工人做完工序即刻说完，工单自动扭转，安全且高效。',
      icon: Hand,
      badgeColor: 'bg-amber-100 text-amber-800',
    },
    {
      num: '03',
      title: '模板即用 · 自由组装自定义字段',
      description: '企业可自定义专属字段限制，零代码拖拽生成匹配全行业的语音单据，高柔性适配个性需求。',
      detail: '支持前台动态添加字段与自定义约束，AI模型毫秒级对齐语义，普通话与方言混合录入、首尾颠倒皆可归一。',
      icon: FileCode,
      badgeColor: 'bg-indigo-100 text-indigo-805',
    },
    {
      num: '04',
      title: '离线可用 · 极端偏僻点位不失联',
      description: '防空洞、地下管廊、山区大棚、大件冷库等无网络区域照常使用，联网时秒级同步云端。',
      detail: '耳机和软件端装载独立物理极简压缩词表，高危或弱网下将高精准离线缓存，确保数据录入不丢单。',
      icon: WifiOff,
      badgeColor: 'bg-cyan-100 text-cyan-805',
    },
    {
      num: '05',
      title: 'AI 自动校验 · 异常数据实时提醒',
      description: '异常数据及必填指标缺漏实时拦截，自动比对企业预设合理区间，不打断双手进行智能反问。',
      detail: '检测到诸如“水压过高0.8MPa”或“随访血压已溢出”时，AI进行标红、拦截并给出语音/高亮振动预警。',
      icon: ShieldAlert,
      badgeColor: 'bg-emerald-100 text-emerald-800',
    }
  ];

  return (
    <section className="bg-gray-50/50 py-16 lg:py-24 border-b border-gray-150" id="advantages">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Column */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>核心技术壁垒 ADVANTAGES</span>
          </div>
          <h2 className="text-2.5xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
            黄鹂智声：全场景通用核心优势
          </h2>
          <p className="text-gray-500 text-sm sm:text-base leading-relaxed">
            不仅是软件，更是软硬件深度绑定的高壁垒解决方案。我们从声音源头降噪，打通大模型提取到行业单据流水的商业闭环。
          </p>
        </div>

        {/* 5-Advantage Cards Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" id="advantages-grid">
          {advantages.map((adv, idx) => {
            const IconComponent = adv.icon;
            return (
              <div 
                key={idx} 
                className="bg-white border border-gray-200 p-6 sm:p-8 rounded-xl hover:border-primary/30 hover:shadow-md transition-all duration-150 text-left flex flex-col justify-between last:md:col-span-2 last:lg:col-span-1"
                id={`advantage-card-${idx}`}
              >
                <div className="space-y-4">
                  {/* Icon & Index badge header */}
                  <div className="flex items-center justify-between">
                    <div className={`p-3 rounded-lg ${adv.badgeColor}`}>
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-bold text-gray-300 font-mono tracking-widest">
                      {adv.num}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-base sm:text-[17px] font-bold text-gray-900 tracking-tight">
                    {adv.title}
                  </h3>

                  {/* Brief */}
                  <p className="text-[12.5px] leading-relaxed text-gray-650">
                    {adv.description}
                  </p>
                </div>

                {/* Sub-detail, showing enterprise compliance focus */}
                <div className="mt-6 pt-4 border-t border-gray-100">
                  <span className="text-[10px] font-bold text-gray-400 font-mono block uppercase tracking-wider mb-1">
                    技术底座 / 验证指标
                  </span>
                  <p className="text-[11px] text-gray-500 leading-relaxed italic">
                    {adv.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Dynamic decorative note below */}
        <div className="mt-12 bg-white border border-gray-200 p-6 rounded-xl flex flex-col md:flex-row items-center justify-between gap-6" id="advantage-footnote">
          <div className="flex items-center gap-3 text-left">
            <div className="p-2 rounded-full bg-primary/10 text-primary">
              <Sparkles className="w-5 h-5 animate-spin" style={{ animationDuration: '6s' }} />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-gray-900">对硬件性能有极端期待？</h4>
              <p className="text-[11px] text-gray-500 mt-0.5">
                黄鹂智声可提供多品牌适配适配包，或直接配套售卖专利防爆降噪颈挂耳机与骨传导演练机。
              </p>
            </div>
          </div>
          <a
            href="#customize"
            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary-dark text-white text-xs font-semibold rounded-md transition-colors"
          >
            <span>申请耳机免费试用用机组</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

      </div>
    </section>
  );
}
