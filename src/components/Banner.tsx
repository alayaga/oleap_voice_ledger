/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Headphones, CheckCircle2, ShieldCheck, Zap, ArrowRight, Table } from 'lucide-react';

export default function Banner() {
  const stats = [
    { label: '工业抗噪底限', value: '95dB+', desc: '阻绝冲击、风机等噪音' },
    { label: '混合口述识别率', value: '98.4%', desc: '医学/多方言语料优化' },
    { label: '台账生成时效', value: '秒级', desc: '口述完毕即刻输出' },
    { label: '适配前线行业', value: '14+', desc: '一键自定义预设模板' },
  ];

  return (
    <section className="relative overflow-hidden bg-white pt-12 pb-20 lg:pt-16 lg:pb-24 border-b border-gray-100" id="home">
      {/* Decorative background grid pattern */}
      <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#165DFF_1px,transparent_1px)] [background-size:16px_16px]"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Text Content Block */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-8 text-left">
            {/* Tagline */}
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary-light text-primary rounded-full text-xs font-semibold uppercase tracking-wider">
              <span className="flex h-2 w-2 rounded-full bg-primary animate-ping"></span>
              <span>2026 产业语音交互前沿方案</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3.5xl sm:text-5xl lg:text-5.5xl font-extrabold text-gray-900 tracking-tight leading-tight" id="hero-heading">
              <span className="block text-gray-900">嘈杂环境 · 解放双手</span>
              <span className="block text-primary mt-2 sm:mt-3 leading-none pb-1">
                语音口述自动生成结构化单据台账
              </span>
            </h1>

            {/* Supporting Subtitle */}
            <p className="text-base sm:text-lg text-gray-600 max-w-2xl leading-relaxed">
              专门针对仓库冷库、高噪声车间、餐饮油腻后厨、市政电力工程等高负荷、双手占用场景。
              结合<strong>黄鹂智声降噪耳机</strong>，高噪环境无卡顿、自适应离线保存，口述化繁为简，助推流水线生产力飞跃。
            </p>

            {/* Feature badgets */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
              {[
                { title: "软硬件独家一体化", desc: "声触感与大语言模型融合" },
                { title: "一键离线保存", desc: "微网无网，自动本地留档" },
                { title: "按字段智能对齐", desc: "无惧复杂语法及前后颠倒" }
              ].map((f, idx) => (
                <div key={idx} className="flex items-start gap-2 bg-gray-50/70 p-3 rounded-lg border border-gray-100">
                  <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                  <div>
                    <h4 className="text-xs font-semibold text-gray-800">{f.title}</h4>
                    <p className="text-[11px] text-gray-500 mt-0.5">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <a
                href="#demo"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-primary hover:bg-primary-dark text-white rounded-lg font-semibold text-sm transition-all shadow-md shadow-primary/20"
                id="hero-cta-demo"
              >
                <span>立即在线演示体验</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#scenarios"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-white border border-gray-200 hover:border-gray-300 text-gray-700 hover:text-gray-900 rounded-lg font-semibold text-sm transition-all"
                id="hero-cta-scenarios"
              >
                <span>查看14个行业场景</span>
              </a>
            </div>
          </div>

          {/* Interactive Flow Diagram Display */}
          <div className="lg:col-span-5 relative" id="hero-interactive-preview">
            <div className="relative bg-gray-55 bg-gradient-to-br from-gray-50 to-white border border-gray-200 p-6 rounded-2xl shadow-xl">
              {/* Noise wave header */}
              <div className="flex items-center justify-between border-b border-gray-150 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Headphones className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-800">黄鹂降噪耳机录入端</h4>
                    <span className="text-[10px] text-emerald-600 font-mono flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                      实时连接中 | 降噪环境 (92dB)
                    </span>
                  </div>
                </div>
                <span className="text-[10px] px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-sm font-semibold border border-emerald-200">
                  物理屏蔽95%
                </span>
              </div>

              {/* Step 1: Input text visual */}
              <div className="space-y-3.5 text-left text-xs">
                <div>
                  <span className="text-gray-400 font-mono text-[10px] block mb-1">【步骤 1：口述输入】</span>
                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-150 relative">
                    <p className="text-gray-700 italic font-medium leading-relaxed">
                      &ldquo;我是冷库小张，一会送了冷冻三文鱼120箱回来，规格5kg，已经稳妥放冷库A区04排1架子上面了，刚才测了没毛病全合格，做个入库单！&rdquo;
                    </p>
                    <div className="absolute right-2 bottom-1.5 flex items-center gap-0.5 text-primary text-[10px]">
                      <span className="w-1 h-3 bg-primary rounded-xs voice-wave-bar" style={{animationDelay: '0.1s'}}></span>
                      <span className="w-1 h-4 bg-primary rounded-xs voice-wave-bar" style={{animationDelay: '0.3s'}}></span>
                      <span className="w-1 h-2 bg-primary rounded-xs voice-wave-bar" style={{animationDelay: '0.5s'}}></span>
                    </div>
                  </div>
                </div>

                {/* Transducer Arrow */}
                <div className="flex justify-center -my-1 text-primary">
                  <div className="flex flex-col items-center">
                    <div className="w-0.5 h-4 bg-primary-light"></div>
                    <span className="text-[9px] font-mono font-semibold tracking-wider bg-primary-light px-2 py-0.5 rounded-full text-primary scale-90">
                      黄鹂结构化多轮抽取
                    </span>
                    <div className="w-0.5 h-4 bg-primary-light"></div>
                  </div>
                </div>

                {/* Step 2: Output schema table visual */}
                <div>
                  <span className="text-gray-400 font-mono text-[10px] block mb-1">【步骤 2：自动对齐生成台账】</span>
                  <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-xs">
                    <div className="bg-primary px-3 py-1.5 text-[11px] font-bold text-white flex justify-between items-center">
                      <span className="flex items-center gap-1"><Table className="w-3.5 h-3.5" /> 结构化入库台账</span>
                      <span className="text-[10px] font-mono opacity-80">PROCESSED</span>
                    </div>
                    <table className="w-full text-[11px] border-collapse">
                      <tbody>
                        <tr className="border-b border-gray-100">
                          <td className="w-1/3 bg-gray-50 px-2.5 py-1.5 text-gray-500 font-medium">单据类型</td>
                          <td className="px-2.5 py-1.5 text-primary font-semibold">入库单</td>
                        </tr>
                        <tr className="border-b border-gray-100">
                          <td className="bg-gray-50 px-2.5 py-1.5 text-gray-500 font-medium">货物名称</td>
                          <td className="px-2.5 py-1.5 text-gray-800 font-medium">冷冻三文鱼</td>
                        </tr>
                        <tr className="border-b border-gray-100">
                          <td className="bg-gray-50 px-2.5 py-1.5 text-gray-500 font-medium">库位编码</td>
                          <td className="px-2.5 py-1.5 text-gray-800 font-medium">A区-04排-12架</td>
                        </tr>
                        <tr className="border-b border-gray-100">
                          <td className="bg-gray-50 px-2.5 py-1.5 text-gray-500 font-medium">数量状态</td>
                          <td className="px-2.5 py-1.5 text-emerald-600 font-semibold flex items-center gap-1">
                            <span>120箱 / 合格</span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            {/* Soft decorative elements under the card */}
            <div className="absolute -bottom-6 -left-6 w-12 h-12 bg-primary/20 rounded-full blur-xl"></div>
            <div className="absolute -top-6 -right-6 w-20 h-20 bg-primary/10 rounded-full blur-2xl"></div>
          </div>
        </div>

        {/* Stats Block */}
        <div className="mt-16 lg:mt-24 grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4 border-t border-gray-150 pt-10" id="stats-block">
          {stats.map((s, index) => (
            <div key={index} className="text-center md:text-left md:border-r md:border-gray-100 last:border-0 pl-0 md:pl-6 first:pl-0">
              <span className="block text-3xl sm:text-4xl font-extrabold text-primary tracking-tight font-mono">
                {s.value}
              </span>
              <span className="block text-sm font-bold text-gray-800 mt-1">{s.label}</span>
              <span className="block text-xs text-gray-500 mt-1">{s.desc}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
