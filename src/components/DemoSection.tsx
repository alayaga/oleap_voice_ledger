/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { INDUSTRIES_DATA } from '../data';
import { IndustryScenario, LedgerItem } from '../types';
import { 
  Headphones, 
  Mic, 
  Sparkles, 
  Save, 
  RefreshCw, 
  Plus, 
  FileText, 
  Check, 
  Layers, 
  VolumeX, 
  Cpu, 
  Database,
  ArrowRight,
  Volume2
} from 'lucide-react';

interface DemoSectionProps {
  selectedScenario: IndustryScenario;
  onSelectScenario: (scenario: IndustryScenario) => void;
  onAddLedgerItem: (item: LedgerItem) => void;
}

export default function DemoSection({ 
  selectedScenario, 
  onSelectScenario, 
  onAddLedgerItem 
}: DemoSectionProps) {
  const [dictationText, setDictationText] = useState(selectedScenario.dictationSample);
  const [customFields, setCustomFields] = useState<Record<string, string>>({ ...selectedScenario.fields });
  const [parsedResults, setParsedResults] = useState<Record<string, string> | null>(null);
  
  // Animation/Interaction States
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isParsing, setIsParsing] = useState(false);
  const [parseStep, setParseStep] = useState(0);
  const [customKey, setCustomKey] = useState('');
  const [customValue, setCustomValue] = useState('');
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMsg, setNotificationMsg] = useState('');

  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Sync state whenever the selected scenario changes from parent (e.g., clicked card from ScenarioSection)
  useEffect(() => {
    setDictationText(selectedScenario.dictationSample);
    setCustomFields({ ...selectedScenario.fields });
    // Reset parsed results, ready for fresh user click
    setParsedResults(null); 
  }, [selectedScenario]);

  // Clean intervals on unmount
  useEffect(() => {
    return () => {
      if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
    };
  }, []);

  // Simulate Earphone Voice Input Recording
  const startRecordingSimulation = () => {
    if (isRecording) {
      // Manual stop
      stopRecordingSimulation();
      return;
    }

    setIsRecording(true);
    setRecordingSeconds(0);
    setDictationText(''); // Typewriter effect empty initially
    setParsedResults(null);

    let progressText = selectedScenario.dictationSample;
    let typedIndex = 0;

    recordingIntervalRef.current = setInterval(() => {
      setRecordingSeconds((prev) => {
        const nextSec = prev + 1;
        // Simple mock incremental speech text typing
        const charsToType = Math.ceil((progressText.length / 5)); // type over 5 seconds
        const nextLength = Math.min(progressText.length, (nextSec * charsToType));
        setDictationText(progressText.slice(0, nextLength));

        if (nextSec >= 5) {
          clearInterval(recordingIntervalRef.current!);
          setIsRecording(false);
          triggerToast('黄鹂智声高降噪拾音完成！');
        }
        return nextSec;
      });
    }, 1000);
  };

  const stopRecordingSimulation = () => {
    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
    }
    setIsRecording(false);
    setDictationText(selectedScenario.dictationSample);
    triggerToast('手动终止，已还原模板完整指令！');
  };

  // Toast Helper
  const triggerToast = (msg: string) => {
    setNotificationMsg(msg);
    setShowNotification(true);
    setTimeout(() => {
      setShowNotification(false);
    }, 3000);
  };

  // Structured Ledger generation animation
  const handleGenerateStructure = () => {
    if (!dictationText.trim()) {
      triggerToast('请输入或选择语音口述例文！');
      return;
    }

    setIsParsing(true);
    setParseStep(0);

    // Simulated parsing timeline representing high-end DSP filtering + LLM extraction
    const interval = setInterval(() => {
      setParseStep((prev) => {
        const nextStep = prev + 1;
        if (nextStep >= 3) {
          clearInterval(interval);
          setIsParsing(false);
          
          // Generate actual parsed results matching the preset. 
          // If the text is the default sample, match outputPreview. 
          // If the user modified the text, simulate an extraction matching fields with some values.
          const isDefaultText = dictationText.trim() === selectedScenario.dictationSample.trim();
          
          if (isDefaultText) {
            setParsedResults({ ...selectedScenario.outputPreview });
          } else {
            // Simulated NLP parameter parsing based on current fields
            const mockExtracted: Record<string, string> = {};
            Object.keys(customFields).forEach((key) => {
              // Try to find matching words
              if (key === '单据类型') {
                mockExtracted[key] = dictationText.includes('入库') ? '入库单' : dictationText.includes('限期整改') ? '巡检异常单' : '常规表单';
              } else if (key === '责任人' || key === '记录员' || key === '作业人' || key === '盘点人') {
                mockExtracted[key] = '陈技术员';
              } else {
                mockExtracted[key] = '智能提取: ' + (dictationText.slice(0, 10) + '...');
              }
            });
            setParsedResults(mockExtracted);
          }
          triggerToast('台账生成成功，可预览与核对！');
        }
        return nextStep;
      });
    }, 600);
  };

  // Define steps descriptions
  const parsingSteps = [
    { title: "物理智声深度滤波", desc: "消减95dB环境风机、噪音底电平..." },
    { title: "语音对齐与声码纠错", desc: "混合方言与专业专有词汇匹配中..." },
    { title: "大语言模型结构化提取", desc: "映射预设字段，剔除冗余字词并对齐..." }
  ];

  // Add field key function
  const handleAddField = () => {
    if (!customKey.trim()) return;
    setCustomFields({
      ...customFields,
      [customKey.trim()]: customValue.trim() || '无约束限制'
    });
    setCustomKey('');
    setCustomValue('');
    triggerToast(`字段「${customKey}」添加成功！`);
  };

  // Remove custom field
  const handleRemoveField = (k: string) => {
    const updated = { ...customFields };
    delete updated[k];
    setCustomFields(updated);
    if (parsedResults) {
      const updatedParsed = { ...parsedResults };
      delete updatedParsed[k];
      setParsedResults(updatedParsed);
    }
  };

  // Submit back into main ledger view
  const handleSaveToLedger = () => {
    if (!parsedResults) return;

    const newItem: LedgerItem = {
      id: `LEDGER-${Date.now().toString().slice(-6)}`,
      industryName: selectedScenario.name,
      userType: selectedScenario.userType.split('、')[0] || '一线员工',
      fields: parsedResults,
      dictationText: dictationText,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      status: '已审核',
      audioDuration: `${12 + Math.floor(Math.random() * 15)}秒`
    };

    onAddLedgerItem(newItem);
    triggerToast('成功将该笔结构化台账保存至流水底册！');
    
    // Auto scroll to ledger section
    setTimeout(() => {
      const ledgerSec = document.getElementById('ledger');
      if (ledgerSec) {
        ledgerSec.scrollIntoView({ behavior: 'smooth' });
      }
    }, 800);
  };

  return (
    <section className="bg-white py-16 lg:py-24 border-b border-gray-150 relative" id="demo">
      {/* Toast Notification */}
      {showNotification && (
        <div className="fixed top-20 right-4 z-50 bg-neutral-dark text-white text-xs sm:text-sm font-semibold px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 border border-gray-700 animate-slide-in">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{notificationMsg}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Block */}
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>核心交互演示 PLAYGROUND</span>
          </div>
          <h2 className="text-2.5xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
            黄鹂智声 · 在线语音模拟演示区
          </h2>
          <p className="text-gray-500 text-sm">
            您可以自主下拉挑选行业场景（加载对应字段词包），模拟降噪耳机麦克风口述，并实时观看AI输出高排版台账的过程。
          </p>
        </div>

        {/* 3-column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Preset Field Templates */}
          <div className="lg:col-span-3 space-y-6" id="demo-templates-col">
            <div className="bg-gray-50/60 p-5 rounded-xl border border-gray-200">
              <h3 className="text-sm font-bold text-gray-900 border-b border-gray-150 pb-2.5 mb-4 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-primary" />
                <span>1. 选择场景与预设字段</span>
              </h3>

              {/* Scenario drop down */}
              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 uppercase mb-1.5 font-mono">
                    行业模板切换
                  </label>
                  <select
                    value={selectedScenario.id}
                    onChange={(e) => {
                      const found = INDUSTRIES_DATA.find(s => s.id === e.target.value);
                      if (found) onSelectScenario(found);
                    }}
                    className="w-full text-xs font-bold text-gray-800 bg-white border border-gray-300 rounded-lg p-2.5 focus:outline-hidden focus:border-primary cursor-pointer hover:bg-gray-50"
                  >
                    {INDUSTRIES_DATA.map((ind) => (
                      <option key={ind.id} value={ind.id}>
                        {ind.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Defined Fields Preview */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[11px] font-bold text-gray-400 font-mono uppercase">
                    <span>预定义字段结构 ({Object.keys(customFields).length})</span>
                    <span className="text-primary-dark">支持自定义</span>
                  </div>
                  
                  {/* Fields list */}
                  <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                    {Object.entries(customFields).map(([k, desc]) => (
                      <div key={k} className="flex items-center justify-between bg-white text-[11px] px-2.5 py-1.5 rounded-md border border-gray-200 text-gray-700">
                        <span className="font-bold text-gray-800 shrink-0">{k}</span>
                        <div className="flex items-center gap-1.5 overflow-hidden">
                          <span className="text-gray-400 text-[10px] truncate max-w-[90px]" title={desc}>
                            {desc}
                          </span>
                          <button
                            onClick={() => handleRemoveField(k)}
                            className="bg-transparent text-gray-400 hover:text-red-500 font-bold p-0.5"
                            title="删除此约束字段"
                          >
                            &times;
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Add Custom Fields form (Demonstrates template extensibility) */}
                <div className="pt-2 border-t border-gray-150">
                  <span className="block text-[10px] font-bold text-gray-400 uppercase mb-2">添加企业个性化字段</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      placeholder="字段名.如'批号'"
                      value={customKey}
                      onChange={(e) => setCustomKey(e.target.value)}
                      className="bg-white border border-gray-300 text-[10px] p-2 rounded-md focus:outline-hidden text-gray-800"
                    />
                    <input
                      type="text"
                      placeholder="释义或约束"
                      value={customValue}
                      onChange={(e) => setCustomValue(e.target.value)}
                      className="bg-white border border-gray-300 text-[10px] p-2 rounded-md focus:outline-hidden text-gray-800"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddField}
                    className="w-full mt-2 inline-flex items-center justify-center gap-1 py-1.5 border border-dashed border-gray-300 hover:border-primary rounded-md text-[10px] text-gray-500 hover:text-primary transition-all font-semibold cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>添加约束字段</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Middle Column: Voice input/Dictation box */}
          <div className="lg:col-span-5 space-y-6" id="demo-dictation-col">
            <div className="border border-gray-200 rounded-xl overflow-hidden shadow-xs flex flex-col h-full bg-white">
              
              {/* Box title, mimicking active hardware connection */}
              <div className="bg-neutral-dark text-white px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Headphones className="w-4 h-4 text-primary" />
                  <span className="text-xs font-bold tracking-wide">2. 降噪耳机拾音录入区</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                  <span className="text-[10px] text-emerald-400 font-mono tracking-wider">HL-PRO LINKED</span>
                </div>
              </div>

              {/* Box Body */}
              <div className="p-5 flex-1 flex flex-col space-y-4">
                
                {/* Simulated Waveform Panel */}
                <div className="bg-gray-950 p-4 rounded-lg relative overflow-hidden h-28 flex flex-col justify-between">
                  <div className="flex justify-between items-start z-10">
                    <span className="text-[9px] text-gray-500 font-mono">EAR CANAL DSP MIC : OFF-LINE MODE</span>
                    {isRecording ? (
                      <span className="text-[10px] text-red-500 bg-red-950/50 border border-red-800/40 px-2 py-0.5 rounded-sm font-semibold tracking-widest animate-pulse flex items-center gap-1">
                        ● 口述进行中 0:0{recordingSeconds}s
                      </span>
                    ) : (
                      <span className="text-[10px] text-gray-400 bg-gray-900 border border-gray-800 px-2 py-0.5 rounded-sm">
                        耳麦就绪-高降噪
                      </span>
                    )}
                  </div>

                  {/* Sound Wave Blocks */}
                  {isRecording ? (
                    <div className="flex items-end justify-center gap-1.5 h-10 my-1 z-10">
                      {[1.2, 0.4, 1.8, 1.5, 0.6, 2.1, 1.3, 0.5, 1.9, 2.5, 1.1, 0.3, 1.6, 2.0, 0.8, 1.2, 0.5, 1.4].map((h, i) => (
                        <div
                          key={i}
                          className="w-1.5 bg-primary rounded-full voice-wave-bar"
                          style={{
                            height: `${h * 15}px`,
                            animationDelay: `${i * 0.08}s`
                          }}
                        ></div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-1 text-gray-600 my-1 py-2 text-xs">
                      <VolumeX className="w-4 h-4 text-gray-500" />
                      <span>安静。点击下方按钮模拟耳麦麦克风录入</span>
                    </div>
                  )}

                  {/* Environment indicator */}
                  <div className="flex justify-between items-end z-10">
                    <span className="text-[9.5px] text-primary-light font-medium">设备抗噪等级: B+ (95dB车间风口)</span>
                    <span className="text-[9px] text-gray-500 font-mono">SYS_v2.4.9</span>
                  </div>
                  
                  {/* Tech Grid Background effect */}
                  <div className="absolute inset-0 bg-[radial-gradient(#165DFF_0.5px,transparent_0.5px)] [background-size:10px_10px] opacity-[0.1] pointer-events-none"></div>
                </div>

                {/* Voice to text Textarea */}
                <div className="space-y-1.5 text-left flex-1 flex flex-col">
                  <div className="flex justify-between items-center">
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider font-mono">
                      语音流转码文本 (可人工编辑微调)
                    </label>
                    <button
                      type="button"
                      onClick={() => setDictationText('')}
                      className="text-gray-400 hover:text-red-500 text-[10px] font-semibold transition-colors"
                    >
                      清空输入框
                    </button>
                  </div>
                  <textarea
                    rows={5}
                    value={dictationText}
                    onChange={(e) => setDictationText(e.target.value)}
                    placeholder="等待模拟录音或在此处手动输入/微调一线的口述语音内容..."
                    className="w-full text-xs font-medium text-gray-805 placeholder-gray-400 p-3 bg-gray-50 rounded-lg border border-gray-200 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-primary focus:border-primary resize-none flex-1 leading-relaxed"
                  ></textarea>
                </div>

                {/* Interactive Action Buttons */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    onClick={startRecordingSimulation}
                    className={`inline-flex items-center justify-center gap-2.5 py-3 rounded-lg text-xs font-bold transition-all shadow-md ${
                      isRecording 
                        ? 'bg-red-500 hover:bg-red-600 text-white shadow-red-150' 
                        : 'bg-primary-light hover:bg-primary-light/80 text-primary hover:text-primary-dark shadow-primary-light'
                    }`}
                    id="btn-simulate-record"
                  >
                    <Mic className={`w-4 h-4 ${isRecording ? 'animate-bounce' : ''}`} />
                    <span>{isRecording ? '终结口述拾音' : '模拟耳机口述(5s)'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleGenerateStructure}
                    disabled={isRecording || isParsing}
                    className="inline-flex items-center justify-center gap-2 py-3 bg-primary hover:bg-primary-dark text-white rounded-lg text-xs font-bold transition-all shadow-md shadow-primary/20 disabled:bg-gray-300 disabled:shadow-none cursor-pointer"
                    id="btn-parse-data"
                  >
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>智能解析生成台账</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: AI Structuring Outputs results */}
          <div className="lg:col-span-4 space-y-6" id="demo-results-col">
            <div className="border border-gray-200 rounded-xl overflow-hidden shadow-xs flex flex-col bg-white min-h-[442px]">
              
              {/* Result header */}
              <div className="bg-primary/5 border-b border-gray-150 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2 text-primary">
                  <Database className="w-4 h-4" />
                  <span className="text-xs font-bold tracking-wide">3. 实时AI结构化输出单据</span>
                </div>
                {parsedResults && (
                  <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-sm font-semibold flex items-center gap-1">
                    <Check className="w-3 h-3" /> 已对齐
                  </span>
                )}
              </div>

              {/* Parsing State Overlay */}
              <div className="p-5 flex-1 flex flex-col justify-between relative">
                {isParsing ? (
                  <div className="absolute inset-0 bg-white/95 z-25 flex flex-col items-center justify-center p-6 space-y-6">
                    {/* Spinning wheel */}
                    <div className="relative flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full border-2 border-primary-light border-t-primary animate-spin"></div>
                      <Cpu className="w-5 h-5 text-primary absolute animate-pulse" />
                    </div>

                    {/* Step descriptions */}
                    <div className="w-full text-center space-y-2 max-w-xs">
                      <p className="text-xs font-bold text-gray-800 tracking-wide">
                        {parsingSteps[parseStep]?.title || "AI 深度降噪中..."}
                      </p>
                      <p className="text-[11px] text-gray-500 font-medium">
                        {parsingSteps[parseStep]?.desc || "正在进行智能语义映射..."}
                      </p>
                      
                      {/* Step index bars */}
                      <div className="flex gap-1.5 justify-center pt-2">
                        {[0, 1, 2].map((sIndex) => (
                          <div 
                            key={sIndex} 
                            className={`h-1.5 rounded-full transition-all duration-300 ${
                              sIndex <= parseStep ? 'w-6 bg-primary' : 'w-2 bg-gray-200'
                            }`}
                          ></div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : null}

                {/* Main Results panel */}
                {!parsedResults ? (
                  <div className="flex-1 flex flex-col items-center justify-center py-12 text-center text-xs text-gray-400 space-y-3">
                    <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center border border-dashed border-gray-300">
                      <FileText className="w-5 h-5 text-gray-400" />
                    </div>
                    <div className="max-w-[220px]">
                      <p className="font-bold text-gray-600">等待智能解析结果...</p>
                      <p className="text-[10px] text-gray-400 mt-1 leading-relaxed">
                        请在左侧设定字段后，录入或手动微调语音文本，再点击“智能解析生成台账”按钮。
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 text-left flex-1">
                    
                    {/* Status header */}
                    <div className="bg-emerald-50/50 p-3 rounded-lg border border-emerald-100/50 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs text-emerald-800 font-bold">
                        <Check className="w-4 h-4 text-emerald-500" />
                        <span>自动语法及异常校验 passed</span>
                      </div>
                      <p className="text-[10.5px] text-gray-500 leading-relaxed font-semibold">
                        未检测到数值异常与必填项真空。已依据《{selectedScenario.name}对应规则》完成自动语义归档。
                      </p>
                    </div>

                    {/* Result Schema Table */}
                    <div className="bg-white border border-gray-150 rounded-lg overflow-hidden">
                      <div className="bg-gray-50 border-b border-gray-150 px-3 py-2 text-[10px] font-bold text-gray-400 font-mono flex justify-between">
                        <span>提取字段 KEY</span>
                        <span>解析所得 VALUE</span>
                      </div>
                      <div className="divide-y divide-gray-100 max-h-64 overflow-y-auto">
                        {Object.entries(parsedResults).map(([k, v]) => (
                          <div key={k} className="px-3 py-2 flex items-center justify-between text-xs hover:bg-gray-50/50 transition-colors">
                            <span className="font-bold text-gray-600 text-[11px] shrink-0">{k}</span>
                            <span className="text-gray-800 font-semibold bg-gray-50/90 text-[11px] px-2 py-0.5 rounded-sm truncate max-w-[170px]" title={v}>
                              {v}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Meta review data */}
                    <div className="flex items-center justify-between text-[10px] text-gray-400 pt-1 font-mono uppercase">
                      <span>抽取耗时：150ms</span>
                      <span>校验可信度：99.2%</span>
                    </div>
                  </div>
                )}

                {/* Bottom Action: Save to permanent business ledger */}
                <div className="pt-4 border-t border-gray-100 mt-4">
                  <button
                    type="button"
                    onClick={handleSaveToLedger}
                    disabled={!parsedResults}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-200 text-white disabled:text-gray-400 rounded-lg text-xs font-bold transition-all shadow-md shadow-emerald-700/10 disabled:shadow-none cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>核对无误 · 流水归档保存</span>
                  </button>
                  <span className="block text-[10px] text-gray-400 text-center mt-2">
                    归档后将保存至流水底册，在下方台账卡片和表格中呈现
                  </span>
                </div>

              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
