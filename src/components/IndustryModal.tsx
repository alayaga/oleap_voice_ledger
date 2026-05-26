import { useState, useRef, useEffect } from 'react';
import { IndustryScenario } from '../types';
import { useUser, Task } from '../context/UserContext';

interface Props {
  scenario: IndustryScenario;
  onClose: () => void;
}

type Tab = '今日任务' | '更改' | '个人中心';
type TaskStatus = '已完成' | '待处理' | '延期完成' | '未完成' | '计划中';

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

export default function IndustryModal({ scenario, onClose }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('今日任务');
  const [personalSection, setPersonalSection] = useState<'incomplete' | 'tomorrow'>('incomplete');
  const [showRecordBtn, setShowRecordBtn] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const lastScrollTop = useRef(0);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listenTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    if (listenTimer.current) clearTimeout(listenTimer.current);
  }, []);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const st = e.currentTarget.scrollTop;
    const scrollingUp = st < lastScrollTop.current;
    lastScrollTop.current = st;
    if (scrollingUp) {
      setIsListening(false);
      setShowRecordBtn(false);
      if (hideTimer.current) clearTimeout(hideTimer.current);
      hideTimer.current = setTimeout(() => setShowRecordBtn(true), 3000);
    } else {
      if (hideTimer.current) clearTimeout(hideTimer.current);
      setShowRecordBtn(true);
    }
  };

  const handleRecordClick = () => {
    if (isListening) {
      setIsListening(false);
      if (listenTimer.current) clearTimeout(listenTimer.current);
    } else {
      setIsListening(true);
      // auto-stop after 15s
      listenTimer.current = setTimeout(() => setIsListening(false), 15000);
    }
  };

  const visible = activeTab === '今日任务' && showRecordBtn;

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
            {activeTab === '今日任务' && <TodayTasksContent />}
            {activeTab === '更改' && <EditContent scenario={scenario} />}
            {activeTab === '个人中心' && (
              <PersonalCenterContent section={personalSection} onSectionChange={setPersonalSection} />
            )}
          </div>
        </div>

        {/* Inline recording area — fixed above tabs */}
        <div className={`bg-white overflow-hidden transition-all duration-300 ${
          visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
        } ${isListening ? 'py-3' : 'py-2'}`}>
          {!isListening ? (
            /* Idle: circular mic button */
            <div className="flex justify-center">
              <button onClick={handleRecordClick}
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
            /* Listening: waveform + 我在听 */
            <button onClick={handleRecordClick}
              className="w-full flex flex-col items-center gap-2 px-6 active:opacity-70 transition-opacity">
              <div className="flex items-end gap-0.5 h-8">
                {Array.from({ length: 22 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-1 rounded-full bg-blue-500 voice-wave-bar"
                    style={{ animationDelay: `${(i * 0.06).toFixed(2)}s` }}
                  />
                ))}
              </div>
              <span className="text-sm font-semibold text-blue-600 tracking-wide">我在听</span>
            </button>
          )}
        </div>

        {/* Tab Navigation */}
        <div className="bg-white border-t border-gray-100 px-4 py-3 flex gap-2">
          {(['今日任务', '更改', '个人中心'] as Tab[]).map(tab => (
            <button key={tab} onClick={() => { setActiveTab(tab); setIsListening(false); }}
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

function TodayTasksContent() {
  const { todayTasks, updateTaskStatus } = useUser();
  const [pickerTaskId, setPickerTaskId] = useState<number | null>(null);
  const pickerTask = todayTasks.find(t => t.id === pickerTaskId);

  return (
    <div className="pt-4 pb-4">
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
    </div>
  );
}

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
      <div className="mt-3 bg-amber-50 rounded-xl p-3 border border-amber-100">
        <p className="text-xs text-amber-700 font-medium">示例口述</p>
        <p className="text-xs text-amber-600 mt-1 leading-relaxed line-clamp-3">{scenario.dictationSample}</p>
      </div>
    </div>
  );
}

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
      {/* User info card — synced with main page user */}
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

      {/* Section tabs — only incomplete and tomorrow */}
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

      {/* Task list with "add to today" button */}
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
