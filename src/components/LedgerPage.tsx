import { useState } from 'react';
import { INITIAL_LEDGER_ITEMS } from '../data';
import { LedgerItem } from '../types';

type StatusFilter = '全部' | '已审核' | '待校验' | '有异常';
type TaskStatus = '已完成' | '待处理' | '延期完成';

const STATUS_STYLE: Record<string, string> = {
  '已审核': 'bg-green-100 text-green-600',
  '待校验': 'bg-orange-100 text-orange-600',
  '有异常': 'bg-red-100 text-red-600',
};

const TASK_STATUS_STYLE: Record<string, string> = {
  '已完成': 'bg-green-100 text-green-600',
  '待处理': 'bg-orange-100 text-orange-600',
  '延期完成': 'bg-purple-100 text-purple-600',
};

const CHANGEABLE: TaskStatus[] = ['已完成', '待处理', '延期完成'];

function StatusPicker({ current, onSelect, onClose }: {
  current: string; onSelect: (s: TaskStatus) => void; onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40" onClick={onClose}>
      <div className="w-full max-w-sm bg-white rounded-t-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="px-4 py-3 border-b border-gray-100 text-center">
          <p className="text-sm font-semibold text-gray-800">更改处理状态</p>
        </div>
        {CHANGEABLE.map(s => (
          <button key={s} onClick={() => { onSelect(s); onClose(); }}
            className={`w-full px-4 py-4 text-sm border-b border-gray-50 flex items-center justify-between ${s === current ? 'text-blue-600 font-semibold' : 'text-gray-800'}`}>
            <span className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${s === '已完成' ? 'bg-green-500' : s === '待处理' ? 'bg-orange-400' : 'bg-purple-500'}`} />
              {s}
            </span>
            {s === current && <svg viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.5" className="w-4 h-4"><path d="M20 6L9 17l-5-5" /></svg>}
          </button>
        ))}
        <button onClick={onClose} className="w-full py-4 text-sm text-gray-400">取消</button>
      </div>
    </div>
  );
}

interface ExtendedLedgerItem extends LedgerItem {
  taskStatus?: TaskStatus;
}

export default function LedgerPage() {
  const [items, setItems] = useState<ExtendedLedgerItem[]>(
    INITIAL_LEDGER_ITEMS.map(i => ({ ...i, taskStatus: i.status === '已审核' ? '已完成' : '待处理' }))
  );
  const [filter, setFilter] = useState<StatusFilter>('全部');
  const [search, setSearch] = useState('');
  const [pickerItemId, setPickerItemId] = useState<string | null>(null);
  const [detailItem, setDetailItem] = useState<ExtendedLedgerItem | null>(null);

  const filtered = items.filter(item => {
    const matchFilter = filter === '全部' || item.status === filter;
    const matchSearch = !search || item.industryName.includes(search) || item.userType.includes(search) || item.dictationText.includes(search);
    return matchFilter && matchSearch;
  });

  const updateTaskStatus = (id: string, status: TaskStatus) => {
    setItems(prev => prev.map(i => i.id === id ? { ...i, taskStatus: status } : i));
  };

  const pickerItem = items.find(i => i.id === pickerItemId);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 pt-4 pb-3">
        <h2 className="text-base font-bold text-gray-900 mb-3">语音台账</h2>
        <div className="flex items-center gap-2 bg-gray-100 rounded-xl px-3 py-2.5">
          <svg viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" className="w-4 h-4 flex-shrink-0">
            <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
          </svg>
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="搜索行业、人员、内容..." className="flex-1 bg-transparent text-sm text-gray-800 outline-none" />
          {search && <button onClick={() => setSearch('')} className="text-gray-400 text-xs">✕</button>}
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 px-4 pb-3 overflow-x-auto">
        {(['全部', '已审核', '待校验', '有异常'] as StatusFilter[]).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`flex-shrink-0 text-xs font-medium rounded-full px-3 py-1.5 transition-all ${filter === f ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500'}`}>
            {f}
            {f !== '全部' && <span className="ml-1 opacity-70">{items.filter(i => i.status === f).length}</span>}
          </button>
        ))}
      </div>

      {/* Stats */}
      <div className="flex gap-2 px-4 pb-3">
        {[
          { label: '总记录', value: items.length, color: 'text-gray-800' },
          { label: '已完成', value: items.filter(i => i.taskStatus === '已完成').length, color: 'text-green-600' },
          { label: '待处理', value: items.filter(i => i.taskStatus === '待处理').length, color: 'text-orange-500' },
          { label: '延期', value: items.filter(i => i.taskStatus === '延期完成').length, color: 'text-purple-500' },
        ].map(s => (
          <div key={s.label} className="flex-1 bg-white rounded-xl p-2.5 shadow-sm border border-gray-50 text-center">
            <p className={`text-base font-bold ${s.color}`}>{s.value}</p>
            <p className="text-[10px] text-gray-400 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-4 pb-4 flex flex-col gap-2">
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <span className="text-4xl mb-3">📋</span>
            <p className="text-sm">暂无台账记录</p>
          </div>
        )}
        {filtered.map(item => (
          <div key={item.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-semibold text-gray-800">{item.industryName}</span>
                  <span className="text-[10px] text-gray-400">{item.userType}</span>
                </div>
                <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{item.dictationText}</p>
              </div>
              <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${STATUS_STYLE[item.status] ?? 'bg-gray-100 text-gray-500'}`}>
                  {item.status}
                </span>
                <button
                  onClick={() => setPickerItemId(item.id)}
                  className={`text-[10px] px-2 py-0.5 rounded-full active:scale-95 transition-all ${TASK_STATUS_STYLE[item.taskStatus ?? '待处理'] ?? 'bg-gray-100 text-gray-500'}`}
                >
                  {item.taskStatus ?? '待处理'} ▾
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-[10px] text-gray-400">{item.timestamp}</span>
                {item.audioDuration && (
                  <span className="text-[10px] text-blue-400 flex items-center gap-0.5">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3 h-3">
                      <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
                      <path d="M19 10v2a7 7 0 01-14 0v-2" />
                    </svg>
                    {item.audioDuration}
                  </span>
                )}
              </div>
              <button onClick={() => setDetailItem(item)} className="text-[10px] text-blue-500">查看详情 ›</button>
            </div>
          </div>
        ))}
      </div>

      {/* Status picker */}
      {pickerItemId && pickerItem && (
        <StatusPicker
          current={pickerItem.taskStatus ?? '待处理'}
          onSelect={s => updateTaskStatus(pickerItemId, s)}
          onClose={() => setPickerItemId(null)}
        />
      )}

      {/* Detail modal */}
      {detailItem && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50">
          <div className="w-full max-w-sm bg-white rounded-t-3xl overflow-hidden flex flex-col" style={{ maxHeight: '80vh' }}>
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <button onClick={() => setDetailItem(null)} className="w-8 h-8 flex items-center justify-center text-gray-400">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M18 6L6 18M6 6l12 12" /></svg>
              </button>
              <h3 className="text-sm font-semibold text-gray-900">台账详情</h3>
              <div className="w-8" />
            </div>
            <div className="overflow-y-auto px-4 py-4 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-gray-900">{detailItem.industryName}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_STYLE[detailItem.status] ?? 'bg-gray-100 text-gray-500'}`}>{detailItem.status}</span>
                <button onClick={() => setPickerItemId(detailItem.id)}
                  className={`text-xs px-2 py-0.5 rounded-full ${TASK_STATUS_STYLE[detailItem.taskStatus ?? '待处理']}`}>
                  {detailItem.taskStatus ?? '待处理'} ▾
                </button>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-400 mb-1">口述原文</p>
                <p className="text-sm text-gray-700 leading-relaxed">{detailItem.dictationText}</p>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                {Object.entries(detailItem.fields).map(([k, v], i, arr) => (
                  <div key={k} className={`flex items-center px-3 py-2.5 ${i < arr.length - 1 ? 'border-b border-gray-50' : ''}`}>
                    <span className="text-xs text-gray-400 w-20 flex-shrink-0">{k}</span>
                    <span className="text-sm text-gray-800 flex-1">{v}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-400 text-center">{detailItem.timestamp} · {detailItem.userType}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
