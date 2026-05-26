import { useState, useEffect, useRef } from 'react';
import { useUser, Task } from '../context/UserContext';

interface Props { onClose: () => void; }

type RecordState = 'idle' | 'recording' | 'processing' | 'result';
type Mode = 'record' | 'assistant';
type AssistantState = 'idle' | 'announcing' | 'waiting_reply' | 'confirmed' | 'asking_time' | 'countdown' | 'check_again' | 'still_pending' | 'all_done';

const SAMPLE_TRANSCRIPTIONS = [
  { text: '仓库A区，货架3排2层，苹果汁48箱，生产日期2026年3月15日，保质期12个月', fields: { 位置: '仓库A区 货架3排2层', 品名: '苹果汁', 数量: '48箱', 生产日期: '2026-03-15', 保质期: '12个月' } },
  { text: '冷库B区出库，冷冻猪肉，200公斤，批次号BZ20260520，操作员张三', fields: { 区域: '冷库B区', 操作: '出库', 品名: '冷冻猪肉', 重量: '200kg', 批次号: 'BZ20260520', 操作员: '张三' } },
  { text: '质检异常，A栋3楼，设备编号M-2024，发现漏油，需要维修', fields: { 类型: '质检异常', 位置: 'A栋3楼', 设备编号: 'M-2024', 问题: '漏油', 处理: '需要维修' } },
];

export default function VoiceAssistant({ onClose }: Props) {
  const { todayTasks, updateTaskStatus, addToToday } = useUser();
  const [mode, setMode] = useState<Mode>('record');
  const [recordState, setRecordState] = useState<RecordState>('idle');
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [transcription, setTranscription] = useState('');
  const [extractedFields, setExtractedFields] = useState<Record<string, string>>({});
  const [savedToLedger, setSavedToLedger] = useState(false);
  const [waveHeights, setWaveHeights] = useState<number[]>(Array(20).fill(3));
  const [pausedAt, setPausedAt] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [recordHistory, setRecordHistory] = useState<{ text: string; time: string; fields: Record<string, string> }[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const waveRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Assistant state
  const pendingTasks = todayTasks.filter(t => t.status === '待处理');
  const [aState, setAState] = useState<AssistantState>('idle');
  const [taskIndex, setTaskIndex] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const [log, setLog] = useState<{ role: 'system' | 'user'; text: string }[]>([]);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const logEndRef = useRef<HTMLDivElement>(null);
  const currentTask = pendingTasks[taskIndex] ?? null;

  const addLog = (role: 'system' | 'user', text: string) =>
    setLog(prev => [...prev, { role, text }]);

  useEffect(() => { logEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [log]);
  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (waveRef.current) clearInterval(waveRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);
  }, []);

  const startRecording = () => {
    if (isPaused) {
      setIsPaused(false);
      timerRef.current = setInterval(() => setRecordSeconds(s => s + 1), 1000);
      waveRef.current = setInterval(() => setWaveHeights(Array(20).fill(0).map(() => Math.random() * 28 + 4)), 120);
      return;
    }
    setRecordState('recording');
    setRecordSeconds(0);
    setSavedToLedger(false);
    setTranscription('');
    setExtractedFields({});
    timerRef.current = setInterval(() => setRecordSeconds(s => s + 1), 1000);
    waveRef.current = setInterval(() => setWaveHeights(Array(20).fill(0).map(() => Math.random() * 28 + 4)), 120);
  };

  const pauseRecording = () => {
    setIsPaused(true);
    setPausedAt(recordSeconds);
    if (timerRef.current) clearInterval(timerRef.current);
    if (waveRef.current) clearInterval(waveRef.current);
    setWaveHeights(Array(20).fill(3));
  };

  const stopRecording = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (waveRef.current) clearInterval(waveRef.current);
    setIsPaused(false);
    setWaveHeights(Array(20).fill(3));
    setRecordState('processing');
    setTimeout(() => {
      const sample = SAMPLE_TRANSCRIPTIONS[Math.floor(Math.random() * SAMPLE_TRANSCRIPTIONS.length)];
      setTranscription(sample.text);
      setExtractedFields(sample.fields);
      setRecordState('result');
    }, 1800);
  };

  const saveToLedger = () => {
    setSavedToLedger(true);
    const now = new Date();
    setRecordHistory(prev => [{
      text: transcription,
      time: `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`,
      fields: extractedFields,
    }, ...prev]);
  };

  const resetRecord = () => {
    setRecordState('idle');
    setRecordSeconds(0);
    setTranscription('');
    setExtractedFields({});
    setSavedToLedger(false);
    setIsPaused(false);
  };

  const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  // Assistant handlers
  const handleStart = () => {
    if (pendingTasks.length === 0) { setAState('all_done'); addLog('system', '今日所有任务已完成，辛苦了！'); return; }
    setAState('announcing');
    addLog('system', `播报第 ${taskIndex + 1} 条任务：「${pendingTasks[taskIndex].title}」，请完成后告知。`);
    setTimeout(() => setAState('waiting_reply'), 800);
  };

  const handleDone = () => {
    if (!currentTask) return;
    addLog('user', '已完成');
    addLog('system', `「${currentTask.title}」已完成。`);
    updateTaskStatus(currentTask.id, '已完成');
    setAState('confirmed');
    const next = taskIndex + 1;
    if (next >= pendingTasks.length) {
      setTimeout(() => { setAState('all_done'); addLog('system', '今日所有待处理任务已全部完成！'); }, 800);
    } else {
      setTimeout(() => {
        setTaskIndex(next);
        setAState('announcing');
        addLog('system', `下一条任务：「${pendingTasks[next].title}」，请完成后告知。`);
        setTimeout(() => setAState('waiting_reply'), 600);
      }, 1000);
    }
  };

  const handleNeedTime = () => { setAState('asking_time'); addLog('system', '好的，大概需要多长时间？（分钟）'); };

  const handleSetTime = (minutes: number) => {
    addLog('user', `大约需要 ${minutes} 分钟`);
    addLog('system', `好的，${minutes} 分钟后我会再次提醒您。`);
    setCountdown(minutes * 60);
    setAState('countdown');
    countdownRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countdownRef.current!);
          setAState('check_again');
          addLog('system', `${minutes} 分钟到了，「${currentTask?.title}」完成了吗？`);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleDefer = () => {
    if (!currentTask) return;
    addLog('user', '延期完成');
    addLog('system', `已将「${currentTask.title}」标记为延期完成。`);
    updateTaskStatus(currentTask.id, '延期完成');
    const next = taskIndex + 1;
    if (next >= pendingTasks.length) {
      setTimeout(() => { setAState('all_done'); addLog('system', '所有任务已处理完毕。'); }, 800);
    } else {
      setTimeout(() => {
        setTaskIndex(next);
        setAState('announcing');
        addLog('system', `下一条任务：「${pendingTasks[next].title}」，请完成后告知。`);
        setTimeout(() => setAState('waiting_reply'), 600);
      }, 1000);
    }
  };

  const handleStillPending = () => {
    addLog('user', '还没完成');
    addLog('system', '好的，任务已暂停播报。需要时请再次点击耳机按钮唤醒。');
    setAState('still_pending');
  };

  const formatCountdown = (s: number) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50">
      <div className="w-full max-w-sm bg-white rounded-t-3xl overflow-hidden flex flex-col" style={{ height: '92vh' }}>

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center text-gray-400">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M18 6L6 18M6 6l12 12" /></svg>
          </button>
          <h2 className="text-base font-semibold text-gray-900">语音录入</h2>
          <div className="w-8" />
        </div>

        {/* Mode tabs */}
        <div className="flex bg-gray-100 mx-4 mt-3 rounded-xl p-1">
          {([['record', '🎙️ 语音录入'], ['assistant', '🤖 任务助手']] as const).map(([m, label]) => (
            <button key={m} onClick={() => setMode(m)}
              className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${mode === m ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400'}`}>
              {label}
            </button>
          ))}
        </div>

        {/* ── Record Mode ── */}
        {mode === 'record' && (
          <div className="flex-1 overflow-y-auto flex flex-col">
            <div className="flex flex-col items-center px-4 pt-6 pb-4">

              {/* Waveform */}
              <div className="flex items-center gap-0.5 h-10 mb-4">
                {waveHeights.map((h, i) => (
                  <div key={i} className={`w-1.5 rounded-full transition-all duration-100 ${recordState === 'recording' && !isPaused ? 'bg-blue-500' : 'bg-gray-200'}`}
                    style={{ height: `${recordState === 'recording' && !isPaused ? h : 4}px` }} />
                ))}
              </div>

              {/* Timer */}
              <p className={`text-3xl font-mono font-bold mb-1 ${recordState === 'recording' ? 'text-blue-600' : 'text-gray-300'}`}>
                {formatTime(recordSeconds)}
              </p>
              <p className="text-xs text-gray-400 mb-6">
                {recordState === 'idle' && '按住录音按钮开始'}
                {recordState === 'recording' && !isPaused && '正在录音...'}
                {recordState === 'recording' && isPaused && `已暂停 · 已录 ${formatTime(pausedAt ?? 0)}`}
                {recordState === 'processing' && 'AI 解析中...'}
                {recordState === 'result' && '解析完成，请确认'}
              </p>

              {/* Main recording button */}
              {(recordState === 'idle' || recordState === 'recording') && (
                <div className="flex items-center gap-6">
                  {recordState === 'recording' && (
                    <button onClick={pauseRecording}
                      className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center active:scale-95 transition-all">
                      {isPaused ? (
                        <svg viewBox="0 0 24 24" fill="#2563eb" className="w-5 h-5"><polygon points="5 3 19 12 5 21 5 3" /></svg>
                      ) : (
                        <svg viewBox="0 0 24 24" fill="#6b7280" className="w-5 h-5"><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></svg>
                      )}
                    </button>
                  )}

                  <button
                    onMouseDown={recordState === 'idle' ? startRecording : undefined}
                    onClick={recordState === 'recording' && isPaused ? startRecording : undefined}
                    className={`w-20 h-20 rounded-full flex items-center justify-center shadow-xl active:scale-95 transition-all ${
                      recordState === 'recording' && !isPaused
                        ? 'bg-blue-600 shadow-blue-300 ring-4 ring-blue-200 ring-offset-2'
                        : 'bg-blue-600 shadow-blue-200'
                    }`}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-9 h-9">
                      <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
                      <path d="M19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8" />
                    </svg>
                  </button>

                  {recordState === 'recording' && (
                    <button onClick={stopRecording}
                      className="w-12 h-12 rounded-full bg-red-50 border-2 border-red-200 flex items-center justify-center active:scale-95 transition-all">
                      <svg viewBox="0 0 24 24" fill="#ef4444" className="w-5 h-5"><rect x="3" y="3" width="18" height="18" rx="2" /></svg>
                    </button>
                  )}
                </div>
              )}

              {recordState === 'processing' && (
                <div className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center">
                  <svg className="animate-spin w-10 h-10 text-blue-500" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                  </svg>
                </div>
              )}
            </div>

            {/* Result */}
            {recordState === 'result' && (
              <div className="px-4 pb-4 flex flex-col gap-3">
                <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                  <p className="text-xs text-gray-400 mb-2 font-medium">识别文本</p>
                  <p className="text-sm text-gray-800 leading-relaxed">{transcription}</p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-gray-50 flex items-center justify-between">
                    <p className="text-xs font-semibold text-gray-700">AI 提取字段</p>
                    <span className="text-[10px] text-green-500 bg-green-50 rounded px-1.5 py-0.5">{Object.keys(extractedFields).length} 个字段</span>
                  </div>
                  {Object.entries(extractedFields).map(([k, v], i, arr) => (
                    <div key={k} className={`flex items-center px-4 py-2.5 ${i < arr.length - 1 ? 'border-b border-gray-50' : ''}`}>
                      <span className="text-xs text-gray-400 w-20 flex-shrink-0">{k}</span>
                      <input defaultValue={v} className="flex-1 text-sm text-gray-800 outline-none bg-transparent text-right" />
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button onClick={resetRecord} className="flex-1 py-3 rounded-2xl bg-gray-100 text-gray-600 text-sm font-medium">重新录音</button>
                  <button onClick={saveToLedger} disabled={savedToLedger}
                    className={`flex-1 py-3 rounded-2xl text-sm font-semibold transition-all ${savedToLedger ? 'bg-green-500 text-white' : 'bg-blue-600 text-white shadow-md shadow-blue-200'}`}>
                    {savedToLedger ? '✓ 已保存' : '保存到台账'}
                  </button>
                </div>
              </div>
            )}

            {/* History */}
            {recordHistory.length > 0 && recordState === 'idle' && (
              <div className="px-4 pb-4">
                <p className="text-xs font-semibold text-gray-500 mb-2">本次录入记录</p>
                <div className="flex flex-col gap-2">
                  {recordHistory.map((r, i) => (
                    <div key={i} className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] text-gray-400">{r.time}</span>
                        <span className="text-[10px] text-green-500 bg-green-50 rounded px-1.5 py-0.5">{Object.keys(r.fields).length} 字段</span>
                      </div>
                      <p className="text-xs text-gray-600 line-clamp-2">{r.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Assistant Mode ── */}
        {mode === 'assistant' && (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className={`px-4 py-2 text-xs font-medium text-center ${
              aState === 'all_done' ? 'bg-green-50 text-green-600' :
              aState === 'countdown' ? 'bg-blue-50 text-blue-600' :
              aState === 'waiting_reply' || aState === 'check_again' ? 'bg-orange-50 text-orange-600' :
              'bg-gray-50 text-gray-500'
            }`}>
              {aState === 'idle' && `待处理任务 ${pendingTasks.length} 条，点击开始播报`}
              {aState === 'announcing' && '正在播报...'}
              {aState === 'waiting_reply' && '等待您的回复'}
              {aState === 'confirmed' && '已记录，准备下一条...'}
              {aState === 'asking_time' && '请选择预计完成时间'}
              {aState === 'countdown' && `倒计时 ${formatCountdown(countdown)} 后再次提醒`}
              {aState === 'check_again' && '时间到，请确认任务状态'}
              {aState === 'still_pending' && '播报已暂停，点击耳机按钮唤醒'}
              {aState === 'all_done' && '🎉 今日任务全部处理完毕！'}
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-2 bg-gray-50">
              {log.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full gap-3 text-gray-400">
                  <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center">
                    <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="1.5" className="w-8 h-8">
                      <path d="M3 18v-6a9 9 0 0118 0v6M21 19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3zM3 19a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-2-2H3z" />
                    </svg>
                  </div>
                  <p className="text-sm text-center">点击下方按钮<br/>开始耳机任务播报</p>
                  <p className="text-xs text-gray-300">待处理任务 {pendingTasks.length} 条</p>
                </div>
              )}
              {log.map((entry, i) => (
                <div key={i} className={`flex ${entry.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {entry.role === 'system' && (
                    <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mr-2 mt-0.5">
                      <span className="text-xs">🐦</span>
                    </div>
                  )}
                  <div className={`max-w-[75%] px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                    entry.role === 'system' ? 'bg-white text-gray-800 shadow-sm rounded-tl-sm' : 'bg-blue-600 text-white rounded-tr-sm'
                  }`}>{entry.text}</div>
                </div>
              ))}
              <div ref={logEndRef} />
            </div>

            <div className="bg-white border-t border-gray-100 px-4 py-3 flex flex-col gap-2">
              {(aState === 'idle' || aState === 'still_pending') && (
                <button onClick={handleStart}
                  className="w-full py-3 rounded-2xl bg-blue-600 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-md shadow-blue-200">
                  <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-5 h-5">
                    <path d="M3 18v-6a9 9 0 0118 0v6M21 19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3zM3 19a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-2-2H3z" />
                  </svg>
                  开始耳机播报
                </button>
              )}
              {aState === 'countdown' && (
                <button onClick={() => { clearInterval(countdownRef.current!); setAState('check_again'); addLog('system', `您提前唤醒了助手，「${currentTask?.title}」完成了吗？`); }}
                  className="w-full py-3 rounded-2xl bg-blue-50 text-blue-600 text-sm font-semibold">
                  提前唤醒（已完成）
                </button>
              )}
              {aState === 'waiting_reply' && (
                <div className="flex gap-2">
                  <button onClick={handleDone} className="flex-1 py-3 rounded-2xl bg-green-500 text-white text-sm font-semibold">✓ 已完成</button>
                  <button onClick={handleNeedTime} className="flex-1 py-3 rounded-2xl bg-orange-100 text-orange-600 text-sm font-semibold">⏱ 需要时间</button>
                  <button onClick={handleDefer} className="flex-1 py-3 rounded-2xl bg-purple-100 text-purple-600 text-sm font-semibold">延期</button>
                </div>
              )}
              {aState === 'asking_time' && (
                <div className="flex gap-2">
                  {[5, 10, 15, 30].map(m => (
                    <button key={m} onClick={() => handleSetTime(m)}
                      className="flex-1 py-3 rounded-2xl bg-blue-50 text-blue-600 text-sm font-semibold">{m}分钟</button>
                  ))}
                </div>
              )}
              {aState === 'check_again' && (
                <div className="flex gap-2">
                  <button onClick={handleDone} className="flex-1 py-3 rounded-2xl bg-green-500 text-white text-sm font-semibold">✓ 已完成</button>
                  <button onClick={handleDefer} className="flex-1 py-3 rounded-2xl bg-purple-100 text-purple-600 text-sm font-semibold">延期完成</button>
                  <button onClick={handleStillPending} className="flex-1 py-3 rounded-2xl bg-gray-100 text-gray-600 text-sm font-semibold">暂停</button>
                </div>
              )}
              {aState === 'all_done' && (
                <button onClick={onClose} className="w-full py-3 rounded-2xl bg-green-500 text-white text-sm font-semibold">完成，关闭助手</button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
