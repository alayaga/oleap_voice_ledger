import { useState } from 'react';
import { INDUSTRIES_DATA } from '../data';
import { IndustryScenario } from '../types';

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

function generateTasks(scenario: IndustryScenario) {
  const base = Object.keys(scenario.fields);
  return [
    { id: 1, title: `${scenario.userType}任务一：${base[0] ?? '物品'}清点`, status: 'pending' as const, detail: scenario.dictationSample.slice(0, 40) + '...' },
    { id: 2, title: `${scenario.userType}任务二：${base[1] ?? '数量'}核对`, status: 'pending' as const, detail: '请核对数量并确认无误后回复' },
    { id: 3, title: `${scenario.userType}任务三：异常上报`, status: 'pending' as const, detail: '如有异常请口述异常情况，无异常请回复"正常"' },
    { id: 4, title: `${scenario.userType}任务四：完成汇总`, status: 'pending' as const, detail: '请口述今日完成情况汇总' },
  ];
}

type TaskStatus = 'pending' | 'done' | 'deferred' | 'skipped';
type BroadcastState = 'idle' | 'broadcasting' | 'waiting' | 'paused' | 'done';

interface SceneTask { id: number; title: string; status: TaskStatus; detail: string; }

export default function ScenePage() {
  const [selected, setSelected] = useState<IndustryScenario | null>(null);
  const [tasks, setTasks] = useState<SceneTask[]>([]);
  const [broadcastState, setBroadcastState] = useState<BroadcastState>('idle');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [log, setLog] = useState<{ role: 'system' | 'user'; text: string }[]>([]);
  const [btConnected, setBtConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);

  const addLog = (role: 'system' | 'user', text: string) =>
    setLog(prev => [...prev, { role, text }]);

  const handleSelectIndustry = (s: IndustryScenario) => {
    setSelected(s);
    setTasks(generateTasks(s));
    setBroadcastState('idle');
    setCurrentIdx(0);
    setLog([]);
  };

  const connectBluetooth = () => {
    setConnecting(true);
    setTimeout(() => { setConnecting(false); setBtConnected(true); }, 1500);
  };

  const startBroadcast = () => {
    if (!tasks.length) return;
    setBroadcastState('broadcasting');
    addLog('system', `🎧 开始播报「${selected?.name}」任务清单，共 ${tasks.length} 条任务。`);
    setTimeout(() => {
      addLog('system', `第 1 条：${tasks[0].title}。${tasks[0].detail}`);
      setBroadcastState('waiting');
    }, 800);
  };

  const handleTaskAction = (action: 'done' | 'defer' | 'skip') => {
    const task = tasks[currentIdx];
    if (!task) return;
    const labels = { done: '已完成', defer: '延期完成', skip: '跳过' };
    const statusMap: Record<string, TaskStatus> = { done: 'done', defer: 'deferred', skip: 'skipped' };
    addLog('user', labels[action]);
    addLog('system', `「${task.title}」已标记为${labels[action]}。`);
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: statusMap[action] } : t));
    const next = currentIdx + 1;
    if (next >= tasks.length) {
      setTimeout(() => {
        setBroadcastState('done');
        addLog('system', '🎉 所有任务已播报完毕，感谢您的配合！');
      }, 600);
    } else {
      setCurrentIdx(next);
      setBroadcastState('broadcasting');
      setTimeout(() => {
        addLog('system', `第 ${next + 1} 条：${tasks[next].title}。${tasks[next].detail}`);
        setBroadcastState('waiting');
      }, 800);
    }
  };

  const resetScene = () => {
    setSelected(null);
    setTasks([]);
    setBroadcastState('idle');
    setCurrentIdx(0);
    setLog([]);
  };

  const doneCount = tasks.filter(t => t.status === 'done').length;
  const deferCount = tasks.filter(t => t.status === 'deferred').length;

  if (!selected) {
    return (
      <div className="px-4 py-4">
        <div className="mb-4">
          <h2 className="text-base font-bold text-gray-900">选择作业场景</h2>
          <p className="text-xs text-gray-400 mt-0.5">选择行业后，系统将通过耳机播报任务清单</p>
        </div>

        {/* BT status */}
        <div className={`flex items-center justify-between rounded-2xl p-3 mb-4 ${btConnected ? 'bg-green-50 border border-green-100' : 'bg-blue-50 border border-blue-100'}`}>
          <div className="flex items-center gap-2">
            <span className="text-lg">{btConnected ? '🎧' : '🔵'}</span>
            <div>
              <p className="text-xs font-semibold text-gray-800">{btConnected ? '蓝牙耳机已连接' : '未连接蓝牙耳机'}</p>
              <p className="text-[10px] text-gray-400">{btConnected ? '可开始语音播报' : '连接后可使用耳机播报功能'}</p>
            </div>
          </div>
          {!btConnected && (
            <button onClick={connectBluetooth} disabled={connecting}
              className="text-xs bg-blue-600 text-white rounded-lg px-3 py-1.5 font-medium disabled:opacity-60">
              {connecting ? '连接中...' : '连接'}
            </button>
          )}
          {btConnected && <span className="text-xs text-green-600 font-medium">✓ 就绪</span>}
        </div>

        <div className="grid grid-cols-3 gap-3">
          {INDUSTRIES_DATA.map(s => {
            const style = INDUSTRY_STYLE[s.id] ?? { bg: 'bg-gray-100', icon: '📋' };
            return (
              <button key={s.id} onClick={() => handleSelectIndustry(s)}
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

  const style = INDUSTRY_STYLE[selected.id] ?? { bg: 'bg-gray-100', icon: '📋' };

  return (
    <div className="flex flex-col h-full">
      {/* Scene header */}
      <div className="px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-500 flex items-center gap-3">
        <button onClick={resetScene} className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
          <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-4 h-4"><path d="M15 18l-6-6 6-6" /></svg>
        </button>
        <div className={`w-9 h-9 rounded-xl ${style.bg} flex items-center justify-center flex-shrink-0`}>
          <span className="text-xl">{style.icon}</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white font-bold text-sm">{selected.name}</p>
          <p className="text-blue-100 text-[10px]">{selected.userType} · {tasks.length} 条任务</p>
        </div>
        {broadcastState !== 'idle' && (
          <div className="flex gap-1">
            <span className="text-[10px] bg-white/20 text-white rounded px-1.5 py-0.5">✓ {doneCount}</span>
            {deferCount > 0 && <span className="text-[10px] bg-white/20 text-white rounded px-1.5 py-0.5">延 {deferCount}</span>}
          </div>
        )}
      </div>

      {/* Task list */}
      <div className="px-4 py-3 border-b border-gray-100">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {tasks.map((t, i) => (
            <div key={t.id} className={`flex-shrink-0 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium border ${
              i === currentIdx && broadcastState !== 'idle' && broadcastState !== 'done'
                ? 'bg-blue-600 text-white border-blue-600'
                : t.status === 'done' ? 'bg-green-50 text-green-600 border-green-200'
                : t.status === 'deferred' ? 'bg-purple-50 text-purple-600 border-purple-200'
                : t.status === 'skipped' ? 'bg-gray-50 text-gray-400 border-gray-200'
                : 'bg-gray-50 text-gray-500 border-gray-200'
            }`}>
              <span>{t.status === 'done' ? '✓' : t.status === 'deferred' ? '延' : t.status === 'skipped' ? '跳' : i + 1}</span>
              <span className="max-w-[80px] truncate">{t.title.split('：')[1] ?? t.title}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Conversation */}
      <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-2 bg-gray-50">
        {log.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-gray-400">
            <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center">
              <span className="text-3xl">🎧</span>
            </div>
            <p className="text-sm text-center font-medium text-gray-600">耳机播报任务助手</p>
            <p className="text-xs text-center text-gray-400 leading-relaxed">
              系统将通过耳机逐条播报任务<br/>您只需口头回复完成情况
            </p>
            <div className="bg-blue-50 rounded-xl p-3 w-full border border-blue-100">
              <p className="text-xs text-blue-700 font-medium mb-1">痛点解决方案</p>
              <p className="text-xs text-blue-600 leading-relaxed">{selected.painPoint}</p>
            </div>
          </div>
        )}
        {log.map((entry, i) => (
          <div key={i} className={`flex ${entry.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {entry.role === 'system' && (
              <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mr-2 mt-0.5">
                <span className="text-xs">🎧</span>
              </div>
            )}
            <div className={`max-w-[78%] px-3 py-2 rounded-2xl text-sm leading-relaxed ${
              entry.role === 'system' ? 'bg-white text-gray-800 shadow-sm rounded-tl-sm' : 'bg-blue-600 text-white rounded-tr-sm'
            }`}>{entry.text}</div>
          </div>
        ))}
      </div>

      {/* Action bar */}
      <div className="bg-white border-t border-gray-100 px-4 py-3">
        {broadcastState === 'idle' && (
          <button onClick={startBroadcast}
            className="w-full py-3.5 rounded-2xl bg-blue-600 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-blue-200">
            <span className="text-lg">🎧</span> 开始耳机播报任务
          </button>
        )}
        {broadcastState === 'waiting' && (
          <div className="flex flex-col gap-2">
            <p className="text-xs text-center text-gray-400 mb-1">当前任务：{tasks[currentIdx]?.title}</p>
            <div className="flex gap-2">
              <button onClick={() => handleTaskAction('done')} className="flex-1 py-3 rounded-2xl bg-green-500 text-white text-sm font-semibold">✓ 已完成</button>
              <button onClick={() => handleTaskAction('defer')} className="flex-1 py-3 rounded-2xl bg-purple-100 text-purple-600 text-sm font-semibold">延期</button>
              <button onClick={() => handleTaskAction('skip')} className="flex-1 py-3 rounded-2xl bg-gray-100 text-gray-500 text-sm font-semibold">跳过</button>
            </div>
          </div>
        )}
        {broadcastState === 'broadcasting' && (
          <div className="flex items-center justify-center gap-2 py-3">
            <svg className="animate-spin w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
            </svg>
            <span className="text-sm text-blue-600 font-medium">正在播报...</span>
          </div>
        )}
        {broadcastState === 'done' && (
          <div className="flex gap-2">
            <button onClick={resetScene} className="flex-1 py-3 rounded-2xl bg-gray-100 text-gray-600 text-sm font-medium">返回选择</button>
            <button onClick={() => { setTasks(generateTasks(selected)); setBroadcastState('idle'); setCurrentIdx(0); setLog([]); }}
              className="flex-1 py-3 rounded-2xl bg-blue-600 text-white text-sm font-semibold">再次播报</button>
          </div>
        )}
      </div>
    </div>
  );
}
