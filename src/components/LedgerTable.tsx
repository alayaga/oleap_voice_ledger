/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { LedgerItem } from '../types';
import { 
  Play, 
  Pause, 
  Trash2, 
  Download, 
  Search, 
  FileSpreadsheet, 
  Calendar, 
  CheckCircle2, 
  AlertTriangle, 
  Edit,
  SlidersHorizontal,
  Volume2,
  X,
  Plus
} from 'lucide-react';

interface LedgerTableProps {
  items: LedgerItem[];
  onDeleteItem: (id: string) => void;
  onUpdateStatus: (id: string, state: '已审核' | '待校验' | '有异常') => void;
}

export default function LedgerTable({ items, onDeleteItem, onUpdateStatus }: LedgerTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('全部');
  const [selectedItemForDetail, setSelectedItemForDetail] = useState<LedgerItem | null>(null);
  
  // Audio playback simulation states
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [audioTimer, setAudioTimer] = useState(0);
  const [audioInterval, setAudioInterval] = useState<any>(null);

  const simulateAudio = (id: string) => {
    if (playingId === id) {
      // Pause
      clearInterval(audioInterval);
      setPlayingId(null);
      setAudioTimer(0);
      return;
    }

    if (audioInterval) clearInterval(audioInterval);
    setPlayingId(id);
    setAudioTimer(0);

    const interval = setInterval(() => {
      setAudioTimer((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setPlayingId(null);
          return 0;
        }
        return prev + 5;
      });
    }, 150);
    setAudioInterval(interval);
  };

  // Filter items based on search and selected filter status
  const filteredItems = items.filter((item) => {
    const matchesSearch = 
      item.industryName.includes(searchTerm) || 
      item.dictationText.includes(searchTerm) ||
      item.id.includes(searchTerm);
    
    const matchesStatus = statusFilter === '全部' || item.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleExportCSV = () => {
    if (filteredItems.length === 0) return;
    
    // Simple mock download CSV trigger
    const headers = ['台账编码', '宿主行业', '记录角色', '口述原文', '记录时间', '状态'];
    const rows = filteredItems.map(item => [
      item.id,
      item.industryName,
      item.userType,
      item.dictationText.replace(/,/g, '，'),
      item.timestamp,
      item.status
    ]);

    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `黄鹂语音台账导出_${new Date().toLocaleDateString()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section className="bg-white py-16 lg:py-24 border-b border-gray-150" id="ledger">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Grid */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-10 text-left">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full text-xs font-bold">
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>流水底册 CONTROL PANEL</span>
            </div>
            <h2 className="text-2.5xl sm:text-3.5xl font-extrabold text-gray-900 tracking-tight">
              台账记录审核与底册区
            </h2>
            <p className="text-gray-500 text-sm max-w-2xl">
              系统录入底流水，在此统一进行声像对齐。管理员可随时收听一线耳机的原始无损录像，并与抽取的结构化参数核实比对。
            </p>
          </div>

          <button
            onClick={handleExportCSV}
            className="shrink-0 inline-flex items-center gap-2 px-4.5 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-lg text-xs font-bold transition-all shadow-md shadow-primary/10 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>导出选中台账至 CSV Excel</span>
          </button>
        </div>

        {/* Filters and Search toolbar */}
        <div className="bg-gray-50 p-4 rounded-xl border border-gray-150 flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
          {/* Left search */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="搜索台账编码/行业/口述关键词..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-lg pl-10 pr-4 py-2 text-xs focus:outline-hidden focus:border-primary focus:ring-1 focus:ring-primary text-gray-800"
            />
          </div>

          {/* Right state filter */}
          <div className="flex items-center gap-2 self-end md:self-auto w-full md:w-auto">
            <SlidersHorizontal className="w-4 h-4 text-gray-400" />
            <span className="text-xs text-gray-400 font-bold font-mono uppercase">状态过滤：</span>
            <div className="flex gap-1 bg-white p-1 rounded-lg border border-gray-250">
              {['全部', '已审核', '待校验', '有异常'].map((state) => (
                <button
                  key={state}
                  onClick={() => setStatusFilter(state)}
                  className={`px-3 py-1 text-xs rounded-md font-semibold transition-all cursor-pointer ${
                    statusFilter === state
                      ? 'bg-primary-light text-primary'
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  {state}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Ledger lists (Custom Styled Table + Cards layout) */}
        <div className="border border-gray-200 rounded-xl overflow-hidden shadow-xs bg-white text-left">
          {filteredItems.length === 0 ? (
            <div className="py-20 text-center text-xs text-gray-400 space-y-2">
              <p className="font-bold text-gray-600">未检索到关联台账底封</p>
              <p className="text-[10px] text-gray-400">请尝试更换检索关键字，或在上方在线演示体验区创建归一几条流水记录。</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                {/* Table Head */}
                <thead className="bg-gray-50/75 border-b border-gray-205 text-gray-500 font-bold font-mono text-[10px] uppercase">
                  <tr>
                    <th className="px-6 py-4">流水台账编码</th>
                    <th className="px-6 py-4">应用行业场景</th>
                    <th className="px-6 py-4">口述录像审计</th>
                    <th className="px-6 py-4">抽出关键指标</th>
                    <th className="px-6 py-4">写入时间</th>
                    <th className="px-6 py-4">核验状态</th>
                    <th className="px-6 py-4 text-center">系统操作</th>
                  </tr>
                </thead>
                
                {/* Table Body */}
                <tbody className="divide-y divide-gray-150 font-medium text-gray-700">
                  {filteredItems.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50/30 transition-colors">
                      {/* ID */}
                      <td className="px-6 py-4.5 font-bold font-mono text-gray-900">
                        {item.id}
                      </td>

                      {/* Industry */}
                      <td className="px-6 py-4.5">
                        <div className="flex flex-col">
                          <span className="font-bold text-gray-900">{item.industryName}</span>
                          <span className="text-[10px] text-gray-400 mt-0.5">{item.userType}</span>
                        </div>
                      </td>

                      {/* Audio listen & oral text preview */}
                      <td className="px-6 py-4.5 max-w-xs">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => simulateAudio(item.id)}
                            className={`p-2 rounded-full shrink-0 transition-colors cursor-pointer ${
                              playingId === item.id 
                                ? 'bg-primary text-white' 
                                : 'bg-primary-light text-primary hover:bg-primary/20'
                            }`}
                            title="播放耳机拾回底噪录像"
                          >
                            {playingId === item.id ? (
                              <Pause className="w-3.5 h-3.5" />
                            ) : (
                              <Play className="w-3.5 h-3.5 pl-0.5" />
                            )}
                          </button>
                          
                          {/* Audio visual progress bar or dictated text */}
                          <div className="flex flex-col flex-1 min-w-0">
                            {playingId === item.id ? (
                              <div className="space-y-1">
                                <span className="text-[9px] text-primary block font-mono">正在还原解调无噪人声..</span>
                                <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                                  <div className="bg-primary h-full transition-all duration-150" style={{ width: `${audioTimer}%` }}></div>
                                </div>
                              </div>
                            ) : (
                              <span className="text-gray-500 truncate block text-[11px]" title={item.dictationText}>
                                {item.dictationText}
                              </span>
                            )}
                            <span className="text-[9px] text-gray-400 mt-1 font-mono flex items-center gap-1">
                              <Volume2 className="w-3 h-3" />
                              物理时长：{item.audioDuration || '15秒'} (无损对齐)
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Extracted Fields preview badge column */}
                      <td className="px-6 py-4.5">
                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                          {Object.entries(item.fields).slice(0, 3).map(([key, val]) => (
                            <span key={key} className="inline-flex text-[10px] bg-gray-100 text-gray-700 font-semibold px-2 py-0.5 rounded-sm" title={`${key}:${val}`}>
                              {key}: <strong className="text-gray-900 ml-0.5 font-bold">{val}</strong>
                            </span>
                          ))}
                          {Object.keys(item.fields).length > 3 && (
                            <span className="text-[9px] text-gray-450 font-mono font-bold bg-transparent px-1">
                              +{Object.keys(item.fields).length - 3}项..
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Timestamp */}
                      <td className="px-6 py-4.5 text-gray-500 font-mono text-[11px] whitespace-nowrap">
                        {item.timestamp}
                      </td>

                      {/* Status badge */}
                      <td className="px-6 py-4.5 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold rounded-full ${
                          item.status === '已审核'
                            ? 'bg-emerald-50/70 text-emerald-700 border border-emerald-200'
                            : item.status === '待校验'
                            ? 'bg-amber-50/70 text-amber-700 border border-amber-200'
                            : 'bg-red-50/70 text-red-750 border border-red-200'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            item.status === '已审核' ? 'bg-emerald-500' : item.status === '待校验' ? 'bg-amber-500' : 'bg-red-500'
                          }`}></span>
                          {item.status}
                        </span>
                      </td>

                      {/* System controls */}
                      <td className="px-6 py-4.5 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setSelectedItemForDetail(item)}
                            className="p-1 px-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-md text-[11px] text-gray-650 font-bold transition-all hover:text-primary cursor-pointer"
                          >
                            <span>精细核准</span>
                          </button>
                          
                          <button
                            onClick={() => onDeleteItem(item.id)}
                            className="p-1.5 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-md transition-colors cursor-pointer"
                            title="废除删除单据"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Detail Inspection Modal component */}
        {selectedItemForDetail && (
          <div className="fixed inset-0 bg-gray-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in-element">
            <div className="bg-white border border-gray-200 shadow-2xl rounded-xl max-w-2xl w-full flex flex-col overflow-hidden text-left animate-slide-up-element">
              
              {/* Modal header */}
              <div className="bg-neutral-dark text-white px-6 py-4 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold flex items-center gap-2">
                    <span>审核中心 / 流水编码：</span>
                    <span className="font-mono text-primary-light select-all">{selectedItemForDetail.id}</span>
                  </h3>
                  <p className="text-[10px] text-gray-400 mt-0.5">创建来源行业：{selectedItemForDetail.industryName}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedItemForDetail(null)}
                  className="bg-transparent text-gray-400 hover:text-white font-bold p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
                {/* Section 1: Audio Playback audit */}
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                      <Volume2 className="w-4 h-4 text-primary" />
                      <span>1. 一线耳机语音声像数据</span>
                    </h4>
                    <p className="text-[10.5px] text-gray-500">
                      录音自: {selectedItemForDetail.userType} 耳道骨传导极精拾音通道
                    </p>
                  </div>
                  <button 
                    type="button"
                    onClick={() => simulateAudio(selectedItemForDetail.id)}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 bg-primary hover:bg-primary-dark text-white rounded-md text-xs font-semibold select-none"
                  >
                    {playingId === selectedItemForDetail.id ? '正在回放中..' : '播放降噪前声像'}
                  </button>
                </div>

                {/* Section 2: Transcribed baseline */}
                <div className="space-y-1.5">
                  <span className="block text-[11px] font-bold text-gray-400 uppercase font-mono">2. 一线语音流文本原文转写</span>
                  <div className="p-3 bg-gray-50 rounded-lg text-gray-805 leading-relaxed italic text-xs font-medium border border-gray-150">
                    &ldquo;{selectedItemForDetail.dictationText}&rdquo;
                  </div>
                </div>

                {/* Section 3: Extracted parameter sheet */}
                <div className="space-y-2">
                  <span className="block text-[11px] font-bold text-gray-400 uppercase font-mono">3. 模型结构化提取并对齐字段</span>
                  <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-150 text-gray-400 text-[10px] font-bold font-mono">
                          <th className="px-4 py-2 w-1/3 text-left">对齐字段 KEY</th>
                          <th className="px-4 py-2 text-left">写入值 VALUE</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 font-semibold text-gray-750">
                        {Object.entries(selectedItemForDetail.fields).map(([k, v]) => (
                          <tr key={k} className="hover:bg-gray-50/50">
                            <td className="px-4 py-2.5 text-gray-500">{k}</td>
                            <td className="px-4 py-2.5 text-gray-900 bg-gray-50/60 font-bold">{v}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Status Toggle control inside dialog */}
                <div className="pt-4 border-t border-gray-150 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-1.5">
                    <SlidersHorizontal className="w-4 h-4 text-gray-400" />
                    <span className="text-xs font-bold text-gray-650">更改该单据核查终态:</span>
                  </div>
                  <div className="flex bg-gray-100 p-1 rounded-lg border border-gray-200">
                    {(['已审核', '待校验', '有异常'] as const).map((st) => (
                      <button
                        key={st}
                        onClick={() => {
                          onUpdateStatus(selectedItemForDetail.id, st);
                          setSelectedItemForDetail({
                            ...selectedItemForDetail,
                            status: st
                          });
                        }}
                        className={`px-3 py-1 text-[11px] font-bold rounded-md transition-all ${
                          selectedItemForDetail.status === st
                            ? st === '已审核' ? 'bg-emerald-600 text-white' : st === '待校验' ? 'bg-amber-500 text-white' : 'bg-red-500 text-white'
                            : 'text-gray-500 hover:text-gray-800'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* Modal controls */}
              <div className="bg-gray-50 px-6 py-4 border-t border-gray-150 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedItemForDetail(null)}
                  className="px-4 py-2 hover:bg-gray-100 border border-gray-300 text-gray-600 rounded-md text-xs font-bold transition-all cursor-pointer"
                >
                  <span>取消审查</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateStatus(selectedItemForDetail.id, '已审核');
                    setSelectedItemForDetail(null);
                  }}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs font-bold transition-all cursor-pointer"
                >
                  <span>确证无误 · 核准通过并归档</span>
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </section>
  );
}
