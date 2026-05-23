/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Building2, 
  Phone, 
  Layers, 
  Cpu, 
  Send, 
  CheckCircle,
  HelpCircle,
  Headphones,
  Settings,
  X
} from 'lucide-react';

export default function CustomForm() {
  const [company, setCompany] = useState('');
  const [contact, setContact] = useState('');
  const [phone, setPhone] = useState('');
  const [erpType, setErpType] = useState('none');
  const [headsetQty, setHeadsetQty] = useState('10-50');
  const [industry, setIndustry] = useState('logistics');
  const [notes, setNotes] = useState('');

  const [isSubmitSuccess, setIsSubmitSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company || !contact || !phone) {
      alert('请完整填写企业名称、联系人及联系电话！');
      return;
    }

    setIsSubmitSuccess(true);
  };

  const handleReset = () => {
    setCompany('');
    setContact('');
    setPhone('');
    setErpType('none');
    setHeadsetQty('10-50');
    setNotes('');
    setIsSubmitSuccess(false);
  };

  return (
    <section className="bg-gray-50/50 py-16 lg:py-24 border-b border-gray-150" id="customize">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Informational column (Left) */}
          <div className="lg:col-span-6 space-y-6 text-left" id="custom-info">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-bold">
              <Settings className="w-3.5 h-3.5" />
              <span>企业级专属部署 SERVICES</span>
            </div>
            
            <h2 className="text-2.5xl sm:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight">
              支持企业级深度整合定制服务
            </h2>
            
            <p className="text-gray-650 text-sm sm:text-base leading-relaxed">
              黄鹂智声降噪系统可随心对接入各类复杂的数据库，满足数据保密、专网物理隔离、以及多硬件跨区域协同的要求。
            </p>

            {/* Custom bullets */}
            <div className="space-y-4 pt-1">
              {[
                {
                  title: '专有模型私有化部署',
                  desc: '可向大型工程提供专网独立物理服务器搭建，离线口述台账100%不出内网，绝对数据安全。'
                },
                {
                  title: '主流 ERP 深度无缝对接',
                  desc: '支持通过标准 Open API 回传与对接 SAP、用友Yonyou、金蝶Kingdee、微信企业号及自建资产系统。'
                },
                {
                  title: '批量耳机定制声纹校准',
                  desc: '提供工业级专利防爆防风噪颈挂耳麦，支持批量前线员工声纹比对及混合录入指令集匹配。'
                }
              ].map((b, i) => (
                <div key={i} className="flex gap-3">
                  <div className="h-5 w-5 rounded-full bg-primary/15 text-primary flex items-center justify-center font-mono font-bold text-[10px] shrink-0 mt-0.5">
                    {i + 1}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-900">{b.title}</h4>
                    <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{b.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Form column (Right) */}
          <div className="lg:col-span-6" id="custom-form-wrapper">
            <div className="bg-white border border-gray-205 rounded-xl shadow-xl p-6 sm:p-8 relative">
              <h3 className="text-base sm:text-lg font-bold text-gray-905 border-b border-gray-150 pb-3 mb-6 text-left">
                获取黄鹂语音台账解决方案咨询及免费样机
              </h3>

              <form onSubmit={handleSubmit} className="space-y-4 text-left">
                {/* Company & Contact names */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-400 font-mono uppercase mb-1.5">
                      企业名称 <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        placeholder="请输入完整企业或机构名称"
                        value={company}
                        disabled={isSubmitSuccess}
                        onChange={(e) => setCompany(e.target.value)}
                        className="w-full text-xs text-gray-800 bg-white border border-gray-300 rounded-lg pl-9 pr-3 py-2.5 focus:outline-hidden focus:border-primary focus:ring-1 focus:ring-primary"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-400 font-mono uppercase mb-1.5">
                      联络客服 / 姓名 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="如何称呼您，如'秦经理'"
                      value={contact}
                      disabled={isSubmitSuccess}
                      onChange={(e) => setContact(e.target.value)}
                      className="w-full text-xs text-gray-800 bg-white border border-gray-300 rounded-lg px-3 py-2.5 focus:outline-hidden focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </div>

                {/* Contact phone */}
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 font-mono uppercase mb-1.5">
                    联系电话 / 手机号 <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      placeholder="方便专家致电或发送技术台账的电话号"
                      value={phone}
                      disabled={isSubmitSuccess}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full text-xs text-gray-800 bg-white border border-gray-300 rounded-lg pl-9 pr-3 py-2.5 focus:outline-hidden focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </div>

                {/* Industry template & ERP Option */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-400 font-mono uppercase mb-1.5">
                      主推应用行业
                    </label>
                    <select
                      value={industry}
                      disabled={isSubmitSuccess}
                      onChange={(e) => setIndustry(e.target.value)}
                      className="w-full text-xs text-gray-805 bg-white border border-gray-300 rounded-lg p-2.5 focus:outline-hidden focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer"
                    >
                      <option value="logistics">仓储物流仓配</option>
                      <option value="manufacturing">车间设备制造</option>
                      <option value="catering">餐饮后厨配送</option>
                      <option value="autorepair">维修汽配技工</option>
                      <option value="healthcare">基层巡访医疗</option>
                      <option value="property">物业与电力工程</option>
                      <option value="other">多元复合行业</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-400 font-mono uppercase mb-1.5">
                      ERP或协同系统对接
                    </label>
                    <select
                      value={erpType}
                      disabled={isSubmitSuccess}
                      onChange={(e) => setErpType(e.target.value)}
                      className="w-full text-xs text-gray-805 bg-white border border-gray-300 rounded-lg p-2.5 focus:outline-hidden focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer"
                    >
                      <option value="none">暂不对接 (仅需本地台账生成)</option>
                      <option value="sap">SAP / Oracle ERP</option>
                      <option value="kingdee">金蝶 Kingdee / 用友 Yonyou</option>
                      <option value="wechat">企业微信 / 钉钉平台内置</option>
                      <option value="custom">企业完全自定义 API 接口</option>
                    </select>
                  </div>
                </div>

                {/* Headsets scale & details */}
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 font-mono uppercase mb-1.5">
                    预计匹配录入耳机总台数
                  </label>
                  <div className="flex gap-4">
                    {['少于10台', '10-50台', '50-200台', '200台以上'].map((range) => (
                      <label key={range} className="flex items-center gap-1.5 text-xs text-gray-700 cursor-pointer">
                        <input
                          type="radio"
                          name="headsetQty"
                          value={range}
                          checked={headsetQty === range || (range === '10-50台' && headsetQty === '10-50')}
                          disabled={isSubmitSuccess}
                          onChange={() => setHeadsetQty(range)}
                          className="text-primary focus:ring-primary"
                        />
                        <span>{range}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Extra specifications */}
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 font-mono uppercase mb-1.5">
                    特定要求说明或业务痛点 (选填)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="如: 手套极厚冷库极冷、需防爆等级、或者偏好挂耳麦克风等..."
                    value={notes}
                    disabled={isSubmitSuccess}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full text-xs text-gray-800 bg-white border border-gray-300 rounded-lg p-3 focus:outline-hidden focus:border-primary focus:ring-1 focus:ring-primary resize-none"
                  ></textarea>
                </div>

                {/* CTA Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitSuccess}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 bg-primary hover:bg-primary-dark text-white rounded-lg text-xs font-bold transition-all shadow-md shadow-primary/20 disabled:bg-gray-100 disabled:shadow-none cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>预约申请专属方案与耳机样机</span>
                </button>
              </form>

              {/* Success Overlay Dialog inside the container */}
              {isSubmitSuccess && (
                <div className="absolute inset-0 bg-white/95 rounded-xl flex flex-col items-center justify-center p-6 text-center space-y-4">
                  <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <CheckCircle className="w-6 h-6" />
                  </div>
                  <div className="space-y-1 max-w-sm">
                    <h4 className="text-base font-bold text-gray-900">咨询申请提交成功！</h4>
                    <p className="text-xs text-gray-500 leading-relaxed">
                      黄鹂智声B端解决方案专家正对 <strong>{company || '贵司'}</strong> 提报的场景进行首批词语评测。我们将在 <strong>2 个小时内</strong> 致电 <strong>{phone}</strong> 核实并免费寄出耳麦测试样机。
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-md text-xs font-semibold transition-colors mt-2 cursor-pointer"
                  >
                    <span>重新填报其它需求</span>
                  </button>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
