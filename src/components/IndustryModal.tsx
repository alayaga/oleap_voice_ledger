import { useState, useRef, useEffect, useCallback } from 'react';
import { IndustryScenario } from '../types';
import { useUser, Task } from '../context/UserContext';
import PickTaskList from './PickTaskList';
import VoiceFlowBar from './VoiceFlowBar';
import type { AiDraftResponse, PickTaskData } from '../types/data-structure';

interface Props {
  scenario: IndustryScenario;
  onClose: () => void;
}

type Tab = '今日任务' | '更改' | '个人中心';
type TaskStatus = '已完成' | '待处理' | '延期完成' | '未完成' | '计划中';
type RecordState = 'idle' | 'recording' | 'processing' | 'result';

const YESTERDAY_INCOMPLETE: Task[] = [
  { id: 101, time: '昨天 16:45', title: '月末库存汇总', status: '未完成', fields: 6 },
  { id: 102, time: '昨天 18:00', title: '供应商对账单录入', status: '未完成', fields: 4 },
];

const TOMORROW_TASKS: Task[] = [
  { id: 201, time: '明天 09:00', title: '供应商到货验收', status: '计划中', fields: 4 },
  { id: 202, time: '明天 14:00', title: '季度盘点准备', status: '计划中', fields: 8 },
];

const STATUS_STYLE: Record<string, string> = {
  '已完成': 'bg-green-100 text-green-600',
  '待处理': 'bg-orange-100 text-orange-600',
  '延期完成': 'bg-purple-100 text-purple-600',
  '未完成': 'bg-red-100 text-red-600',
  '计划中': 'bg-blue-100 text-blue-600',
};

const CHANGEABLE_STATUSES: TaskStatus[] = ['已完成', '待处理', '延期完成'];

function StatusPicker({ current, onSelect, onClose }: {
  current: string; onSelect: (s: TaskStatus) => void; onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40" onClick={onClose}>
      <div className="w-full max-w-sm bg-white rounded-t-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="px-4 py-3 border-b border-gray-100 text-center">
          <p className="text-sm font-semibold text-gray-800">更改任务状态</p>
        </div>
        {CHANGEABLE_STATUSES.map(s => (
          <button key={s} onClick={() => { onSelect(s); onClose(); }}
            className={`w-full px-4 py-4 text-sm border-b border-gray-50 flex items-center justify-between ${s === current ? 'text-blue-600 font-semibold' : 'text-gray-800'}`}>
            <span>{s}</span>
            {s === current && <svg viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.5" className="w-4 h-4"><path d="M20 6L9 17l-5-5" /></svg>}
          </button>
        ))}
        <button onClick={onClose} className="w-full py-4 text-sm text-gray-400">取消</button>
      </div>
    </div>
  );
}

// Generate mock extracted fields using the scenario's actual field keys
function mockExtract(scenario: IndustryScenario): { transcription: string; fields: Record<string, string> } {
  const fieldKeys = Object.keys(scenario.fields);
  const outputEntries = Object.entries(scenario.outputPreview);
  const extracted: Record<string, string> = {};

  if (outputEntries.length > 0) {
    outputEntries.forEach(([k, v]) => { extracted[k] = v; });
  } else {
    fieldKeys.forEach((k) => { extracted[k] = `${k}示例值`; });
  }

  return {
    transcription: scenario.dictationSample,
    fields: extracted,
  };
}

export default function IndustryModal({ scenario, onClose }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('今日任务');
  const [personalSection, setPersonalSection] = useState<'incomplete' | 'tomorrow'>('incomplete');
  const [showRecordBtn, setShowRecordBtn] = useState(true);
  const [recordState, setRecordState] = useState<RecordState>('idle');
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [waveHeights, setWaveHeights] = useState<number[]>(Array(22).fill(3));
  const [transcription, setTranscription] = useState('');
  const [extractedFields, setExtractedFields] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [recordHistory, setRecordHistory] = useState<{ time: string; fields: Record<string, string>; transcription: string }[]>([]);
  const [aiDraft, setAiDraft] = useState<AiDraftResponse | null>(null);
  const lastScrollTop = useRef(0);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const waveRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cleanupTimers = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (waveRef.current) clearInterval(waveRef.current);
  }, []);

  useEffect(() => () => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    cleanupTimers();
  }, [cleanupTimers]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const st = e.currentTarget.scrollTop;
    const scrollingUp = st < lastScrollTop.current;
    lastScrollTop.current = st;
    if (scrollingUp) {
      setShowRecordBtn(false);
      if (hideTimer.current) clearTimeout(hideTimer.current);
      hideTimer.current = setTimeout(() => setShowRecordBtn(true), 3000);
    } else {
      if (hideTimer.current) clearTimeout(hideTimer.current);
      setShowRecordBtn(true);
    }
  };

  const startRecording = () => {
    if (isPaused) {
      setIsPaused(false);
      timerRef.current = setInterval(() => setRecordSeconds(s => s + 1), 1000);
      waveRef.current = setInterval(() => setWaveHeights(Array(22).fill(0).map(() => Math.random() * 28 + 4)), 120);
      return;
    }
    setRecordState('recording');
    setRecordSeconds(0);
    setSaved(false);
    setTranscription('');
    setExtractedFields({});
    timerRef.current = setInterval(() => setRecordSeconds(s => s + 1), 1000);
    waveRef.current = setInterval(() => setWaveHeights(Array(22).fill(0).map(() => Math.random() * 28 + 4)), 120);
  };

  const pauseRecording = () => {
    setIsPaused(true);
    cleanupTimers();
    setWaveHeights(Array(22).fill(3));
  };

  const stopRecording = () => {
    cleanupTimers();
    setIsPaused(false);
    setWaveHeights(Array(22).fill(3));
    setRecordState('processing');
    setTimeout(() => {
      const result = mockExtract(scenario);
      setTranscription(result.transcription);
      setExtractedFields(result.fields);
      setRecordState('result');
    }, 1500);
  };

  const saveToLedger = () => {
    setSaved(true);
    const now = new Date();
    setRecordHistory(prev => [{
      time: `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`,
      fields: extractedFields,
      transcription,
    }, ...prev]);
  };

  const resetRecord = () => {
    setRecordState('idle');
    setRecordSeconds(0);
    setTranscription('');
    setExtractedFields({});
    setSaved(false);
    setIsPaused(false);
  };

  const formatTime = (s: number) =>
    `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  const isRecording = recordState === 'recording';
  const visible = activeTab === '今日任务' && showRecordBtn && recordState !== 'result' && scenario.id !== 'logistics';

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50">
      <div className="w-full max-w-sm bg-white rounded-t-3xl overflow-hidden flex flex-col" style={{ height: '92vh' }}>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto bg-gray-50" onScroll={handleScroll}>
          <div className="bg-gradient-to-r from-blue-600 to-blue-500 px-4 pt-4 pb-6">
            <div className="flex items-center justify-between mb-3">
              <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-4 h-4">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
              <h2 className="text-white font-bold text-base">{scenario.name}</h2>
              <div className="w-8" />
            </div>
            <p className="text-blue-100 text-xs">{scenario.userType}</p>
            <p className="text-white/80 text-xs mt-1 line-clamp-2">{scenario.highlight}</p>
          </div>

          <div className="px-4 -mt-3">
            {activeTab === '今日任务' && scenario.id === 'logistics' && (
              <PickTaskList
                scenarioId={scenario.id}
                aiDraft={aiDraft}
                onConfirmDraft={(_taskNo, _update) => {
                  setAiDraft(null);
                }}
              />
            )}
            {activeTab === '今日任务' && scenario.id !== 'logistics' && (
              <TodayTasksContent
                scenario={scenario}
                recordState={recordState}
                recordSeconds={recordSeconds}
                isPaused={isPaused}
                waveHeights={waveHeights}
                transcription={transcription}
                extractedFields={extractedFields}
                saved={saved}
                recordHistory={recordHistory}
                formatTime={formatTime}
                onStartRecord={startRecording}
                onPause={pauseRecording}
                onStop={stopRecording}
                onSave={saveToLedger}
                onReset={resetRecord}
              />
            )}
            {activeTab === '更改' && <EditContent scenario={scenario} />}
            {activeTab === '个人中心' && (
              <PersonalCenterContent section={personalSection} onSectionChange={setPersonalSection} />
            )}
          </div>
        </div>

        {/* Inline recording button — fixed above tabs (hidden when showing result) */}
        {visible && (
          <div className={`bg-white overflow-hidden transition-all duration-300 py-2 ${visible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            {!isRecording ? (
              <div className="flex justify-center">
                <button onClick={startRecording}
                  className="flex flex-col items-center gap-1 group active:scale-95 transition-all">
                  <div className="w-14 h-14 rounded-full bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-200">
                    <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-7 h-7">
                      <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
                      <path d="M19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8" />
                    </svg>
                  </div>
                  <span className="text-xs text-gray-500 font-medium">录入</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-5 px-6">
                <button onClick={pauseRecording}
                  className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center active:scale-95 transition-all">
                  {isPaused ? (
                    <svg viewBox="0 0 24 24" fill="#2563eb" className="w-5 h-5"><polygon points="5 3 19 12 5 21 5 3" /></svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="#6b7280" className="w-5 h-5"><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></svg>
                  )}
                </button>
                <div className="flex items-end gap-0.5 h-8">
                  {waveHeights.map((h, i) => (
                    <div key={i} className={`w-1 rounded-full transition-all duration-100 ${!isPaused ? 'bg-blue-500 voice-wave-bar' : 'bg-gray-200'}`}
                      style={{ height: `${!isPaused ? h : 4}px`, animationDelay: `${(i * 0.06).toFixed(2)}s` }} />
                  ))}
                </div>
                <button onClick={stopRecording}
                  className="w-10 h-10 rounded-full bg-red-50 border-2 border-red-200 flex items-center justify-center active:scale-95 transition-all">
                  <svg viewBox="0 0 24 24" fill="#ef4444" className="w-5 h-5"><rect x="3" y="3" width="18" height="18" rx="2" /></svg>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Voice flow bar for logistics scenario */}
        {activeTab === '今日任务' && scenario.id === 'logistics' && (
          <VoiceFlowBar
            onDraftReady={(draft, _taskNo) => setAiDraft(draft)}
            onDraftClear={() => setAiDraft(null)}
          />
        )}

        {/* Tab Navigation */}
        <div className="bg-white border-t border-gray-100 px-4 py-3 flex gap-2">
          {(['今日任务', '更改', '个人中心'] as Tab[]).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === tab ? 'bg-blue-600 text-white shadow-md shadow-blue-200' : 'bg-gray-100 text-gray-500'
              }`}>
              {tab}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── TodayTasksContent ────────────────────────────────────────────

function TodayTasksContent({
  scenario, recordState, recordSeconds, isPaused, waveHeights,
  transcription, extractedFields, saved, recordHistory, formatTime,
  onStartRecord, onPause, onStop, onSave, onReset,
}: {
  scenario: IndustryScenario;
  recordState: RecordState;
  recordSeconds: number;
  isPaused: boolean;
  waveHeights: number[];
  transcription: string;
  extractedFields: Record<string, string>;
  saved: boolean;
  recordHistory: { time: string; fields: Record<string, string>; transcription: string }[];
  formatTime: (s: number) => string;
  onStartRecord: () => void;
  onPause: () => void;
  onStop: () => void;
  onSave: () => void;
  onReset: () => void;
}) {
  const { todayTasks, updateTaskStatus } = useUser();
  const [pickerTaskId, setPickerTaskId] = useState<number | null>(null);
  const pickerTask = todayTasks.find(t => t.id === pickerTaskId);

  if (recordState === 'processing') {
    return (
      <div className="pt-6 pb-8 flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center">
          <svg className="animate-spin w-8 h-8 text-blue-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
        </div>
        <p className="text-sm font-semibold text-gray-700">AI 正在解析语音...</p>
        <p className="text-xs text-gray-400">正在识别并提取「{scenario.name}」台账字段</p>
      </div>
    );
  }

  if (recordState === 'result') {
    const fieldCount = Object.keys(extractedFields).length;
    return (
      <div className="pt-4 pb-4 flex flex-col gap-3">
        {/* Transcription */}
        <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
          <p className="text-xs text-gray-400 mb-2 font-medium">识别文本</p>
          <p className="text-sm text-gray-800 leading-relaxed">{transcription}</p>
        </div>

        {/* Extracted fields — using scenario's field template */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-4 py-2.5 border-b border-gray-50 flex items-center justify-between">
            <p className="text-xs font-semibold text-gray-700">AI 提取字段 · {scenario.name}</p>
            <span className="text-[10px] text-green-500 bg-green-50 rounded px-1.5 py-0.5">{fieldCount} 个字段</span>
          </div>
          {Object.entries(extractedFields).map(([k, v], i, arr) => (
            <div key={k} className={`flex items-center px-4 py-2.5 ${i < arr.length - 1 ? 'border-b border-gray-50' : ''}`}>
              <span className="text-xs text-gray-400 w-24 flex-shrink-0">{k}</span>
              <input defaultValue={v} className="flex-1 text-sm text-gray-800 outline-none bg-transparent text-right" />
            </div>
          ))}
        </div>

        {/* Action buttons */}
        <div className="flex gap-2">
          <button onClick={onReset} className="flex-1 py-3 rounded-2xl bg-gray-100 text-gray-600 text-sm font-medium">
            重新录入
          </button>
          <button onClick={onSave} disabled={saved}
            className={`flex-1 py-3 rounded-2xl text-sm font-semibold transition-all ${
              saved ? 'bg-green-500 text-white' : 'bg-blue-600 text-white shadow-md shadow-blue-200'
            }`}>
            {saved ? '✓ 已保存到台账' : '保存到台账'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-4 pb-4">
      {/* Scenario info prompt */}
      <div className="bg-blue-50 rounded-xl p-3 border border-blue-100 mb-4">
        <p className="text-xs text-blue-700 font-medium mb-1">🎙️ {scenario.name} · 语音录入</p>
        <p className="text-xs text-blue-600 leading-relaxed">点击下方麦克风按钮，口述{scenario.userType}的工作内容，AI 将自动提取 {Object.keys(scenario.fields).length} 个字段并填入台账。</p>
      </div>

      {/* Tasks */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-800">今日任务</h3>
        <span className="text-xs text-gray-400">共 {todayTasks.length} 项</span>
      </div>
      <div className="flex flex-col gap-2">
        {todayTasks.map(task => (
          <div key={task.id} className="bg-white rounded-xl p-3 shadow-sm border border-gray-50 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
              <span className="text-lg">📋</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 truncate">{task.title}</p>
              <p className="text-xs text-gray-400 mt-0.5">{task.time} · {task.fields} 个字段</p>
            </div>
            <button
              onClick={() => setPickerTaskId(task.id)}
              className={`text-xs px-2 py-1 rounded-full flex-shrink-0 active:scale-95 transition-all ${STATUS_STYLE[task.status] ?? 'bg-gray-100 text-gray-500'}`}
            >
              {task.status} ▾
            </button>
          </div>
        ))}
      </div>
      {pickerTaskId !== null && pickerTask && (
        <StatusPicker
          current={pickerTask.status}
          onSelect={s => updateTaskStatus(pickerTaskId, s)}
          onClose={() => setPickerTaskId(null)}
        />
      )}

      {/* Recording history */}
      {recordHistory.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-semibold text-gray-500 mb-2">本次录入记录</p>
          <div className="flex flex-col gap-2">
            {recordHistory.map((r, i) => (
              <div key={i} className="bg-white rounded-xl p-3 shadow-sm border border-gray-50">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-gray-400">{r.time}</span>
                  <span className="text-[10px] text-green-500 bg-green-50 rounded px-1.5 py-0.5">{Object.keys(r.fields).length} 字段</span>
                </div>
                <p className="text-xs text-gray-600 line-clamp-2">{r.transcription}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── EditContent ──────────────────────────────────────────────────

function EditContent({ scenario }: { scenario: IndustryScenario }) {
  return (
    <div className="pt-4 pb-4">
      <h3 className="text-sm font-semibold text-gray-800 mb-3">字段配置</h3>
      <div className="bg-white rounded-xl shadow-sm border border-gray-50 overflow-hidden">
        {Object.entries(scenario.fields).map(([key, desc], i, arr) => (
          <div key={key} className={`flex items-center justify-between px-4 py-3 ${i < arr.length - 1 ? 'border-b border-gray-50' : ''}`}>
            <div>
              <p className="text-sm font-medium text-gray-800">{key}</p>
              <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
            </div>
            <button className="text-xs text-blue-500 bg-blue-50 px-2.5 py-1 rounded-lg">编辑</button>
          </div>
        ))}
      </div>

      {/* Output Preview */}
      {scenario.outputPreview && Object.keys(scenario.outputPreview).length > 0 && (
        <div className="mt-3 bg-blue-50 rounded-xl p-3 border border-blue-100">
          <p className="text-xs text-blue-700 font-medium mb-2">输出预览</p>
          <div className="bg-white rounded-lg overflow-hidden border border-blue-100">
            {Object.entries(scenario.outputPreview).map(([key, val], i, arr) => (
              <div key={key} className={`flex items-center px-3 py-2 ${i < arr.length - 1 ? 'border-b border-gray-50' : ''}`}>
                <span className="text-xs text-gray-400 w-24 flex-shrink-0">{key}</span>
                <span className="text-xs text-gray-800 flex-1">{val}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-3 bg-amber-50 rounded-xl p-3 border border-amber-100">
        <p className="text-xs text-amber-700 font-medium">示例口述</p>
        <p className="text-xs text-amber-600 mt-1 leading-relaxed">{scenario.dictationSample}</p>
      </div>
    </div>
  );
}

// ─── PersonalCenterContent ────────────────────────────────────────

function PersonalCenterContent({
  section,
  onSectionChange,
}: {
  section: 'incomplete' | 'tomorrow';
  onSectionChange: (s: 'incomplete' | 'tomorrow') => void;
}) {
  const { user, addToToday } = useUser();
  const [addedIds, setAddedIds] = useState<Set<number>>(new Set());

  const tasks = section === 'incomplete' ? YESTERDAY_INCOMPLETE : TOMORROW_TASKS;

  const handleAddToToday = (task: Task) => {
    addToToday(task);
    setAddedIds(prev => new Set(prev).add(task.id));
  };

  const completedCount = 1;
  const pendingCount = 2;

  return (
    <div className="pt-4 pb-4">
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-50 flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center overflow-hidden flex-shrink-0">
          {user.avatar ? (
            <img src={user.avatar} className="w-full h-full object-cover" alt="avatar" />
          ) : (
            <svg viewBox="0 0 24 24" fill="white" className="w-6 h-6">
              <path d="M12 12c2.2 0 4-1.8 4-4s-1.8-4-4-4-4 1.8-4 4 1.8 4 4 4zm0 2c-2.7 0-8 1.3-8 4v2h16v-2c0-2.7-5.3-4-8-4z"/>
            </svg>
          )}
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-800">{user.name}</p>
          <p className="text-xs text-gray-400 mt-0.5">今日完成 {completedCount} 项 · 待处理 {pendingCount} 项</p>
        </div>
      </div>

      <div className="flex gap-2 mb-3">
        {[
          { key: 'incomplete' as const, label: '昨日未完成', icon: '⚠️' },
          { key: 'tomorrow' as const, label: '明日任务', icon: '📅' },
        ].map(s => (
          <button
            key={s.key}
            onClick={() => onSectionChange(s.key)}
            className={`flex-1 py-2.5 rounded-xl text-xs font-medium transition-all flex flex-col items-center gap-0.5 ${
              section === s.key ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500'
            }`}
          >
            <span>{s.icon}</span>
            <span>{s.label}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        {tasks.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-sm">暂无记录</div>
        ) : (
          tasks.map(task => {
            const added = addedIds.has(task.id);
            return (
              <div key={task.id} className="bg-white rounded-xl p-3 shadow-sm border border-gray-50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                    <span className="text-lg">📋</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{task.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{task.time}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full flex-shrink-0 ${STATUS_STYLE[task.status]}`}>
                    {task.status}
                  </span>
                </div>
                <button
                  onClick={() => handleAddToToday(task)}
                  disabled={added}
                  className={`mt-2 w-full py-1.5 rounded-lg text-xs font-medium transition-all ${
                    added
                      ? 'bg-green-50 text-green-600 border border-green-200'
                      : 'bg-blue-50 text-blue-600 border border-blue-200 active:bg-blue-100'
                  }`}
                >
                  {added ? '✓ 已添加到今日任务' : '+ 添加到今日任务'}
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
