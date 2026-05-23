/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Headphones, Mail, PhoneCall, MapPin, ExternalLink } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-neutral-dark text-white pt-16 pb-8 border-t border-gray-800" id="footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Columns Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 border-b border-gray-800 pb-12 text-left">
          
          {/* Col 1: Brand Info */}
          <div className="space-y-4 md:col-span-1.5Col">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-primary text-white">
                <Headphones className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold tracking-tight text-base sm:text-lg">
                  黄鹂智声 · <span className="text-primary font-medium text-xs sm:text-sm">台账系统</span>
                </span>
                <span className="text-[9px] text-gray-500 font-mono tracking-widest">
                  ORIOLE VOICE AUDIT SYSTEMS
                </span>
              </div>
            </div>

            <p className="text-gray-400 text-xs leading-relaxed">
              北京黄鹂智声科技有限公司是领先的行业级航空物理降噪与声学感知解决方案商，结合端侧大语言模型，全面释放蓝领及民用、国防野外双手作业流水线。
            </p>

            <div className="flex gap-3">
              <span className="text-[10px] uppercase text-gray-500 font-mono border border-gray-700 px-2 py-0.5 rounded-sm">
                声学实验室认证
              </span>
              <span className="text-[10px] uppercase text-gray-500 font-mono border border-gray-700 px-2 py-0.5 rounded-sm">
                ISO9001质管
              </span>
            </div>
          </div>

          {/* Col 2: High frequency categories quick links */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 font-mono">
              适配高频示范
            </h4>
            <ul className="space-y-2 text-xs text-gray-400">
              <li><a href="#scenarios" className="hover:text-primary transition-colors">仓储物流 · 冷链抗冻冷库</a></li>
              <li><a href="#scenarios" className="hover:text-primary transition-colors">工业制造 · 设备巡检检测</a></li>
              <li><a href="#scenarios" className="hover:text-primary transition-colors">餐饮零售 · 水污染防油后厨</a></li>
              <li><a href="#scenarios" className="hover:text-primary transition-colors">物业工程 · 地下无网缓存录入</a></li>
              <li><a href="#scenarios" className="hover:text-primary transition-colors">政务网格 · 方言混合拾音采集</a></li>
            </ul>
          </div>

          {/* Col 3: Functional Links */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 font-mono">
              关于我们及系统导航
            </h4>
            <ul className="space-y-2 text-xs text-gray-400">
              <li><a href="#home" className="hover:text-primary transition-colors">系统首页</a></li>
              <li><a href="#scenarios" className="hover:text-primary transition-colors">14个行业场景库表</a></li>
              <li><a href="#demo" className="hover:text-primary transition-colors">降噪转码工作台</a></li>
              <li><a href="#advantages" className="hover:text-primary transition-colors">5大技术底座</a></li>
              <li><a href="#ledger" className="hover:text-primary transition-colors">企业后台台账控制台</a></li>
            </ul>
          </div>

          {/* Col 4: Corporate Contacts */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 font-mono">
              联系我们
            </h4>
            <ul className="space-y-3.5 text-xs text-gray-400">
              <li className="flex items-start gap-2.5">
                <PhoneCall className="w-4 h-4 text-primary shrink-0" />
                <div className="space-y-0.5">
                  <span className="block font-bold text-white text-sm font-mono leading-none">400-810-9988</span>
                  <span className="text-[10px] text-gray-500">（B端企业专线 / 软件集成适配）</span>
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-primary shrink-0" />
                <span>support@oriolevoice.com</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span>北京市海淀区前沿产业声学中心5号楼3层</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Footer bottom details */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-gray-550 text-xs text-center sm:text-left">
          <div className="space-y-1">
            <p className="text-gray-500">
              &copy; {currentYear} 北京黄鹂智声科技有限公司. 保留所有相关专利声学技术及算法权利.
            </p>
            <p className="text-[10px] text-gray-650">
              京ICP备20261314号-1 | 军工三级保密资质 | 安全性审核备案号: 京公网安备1101080203855号
            </p>
          </div>

          <div className="flex gap-4 text-[11px] text-gray-400 font-semibold">
            <a href="#customize" className="hover:text-primary transition-colors">免责声明</a>
            <span className="text-gray-700">|</span>
            <a href="#customize" className="hover:text-primary transition-colors">安全和隐私说明</a>
          </div>
        </div>

      </div>
    </footer>
  );
}
