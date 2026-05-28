import { useState, useRef, useCallback, useEffect } from 'react';
import type { PickTaskData, AiDraftResponse } from '../types/data-structure';
import { mapRawToTask } from '../types/data-structure';
import rawTasks from '../../../oleap_warehouse_voice_sorter/db_module/json_data/sorter_tasks.json';
import type { SorterTaskRaw } from '../types/data-structure';

// ─── Initial task list ────────────────────────────────────────────

const ALL_TASKS: PickTaskData[] = (rawTasks as SorterTaskRaw[]).map((raw, i) => mapRawToTask(raw, i));

// ─── Flow states ──────────────────────────────────────────────────

export type VoiceFlowState =
  | 'idle'
  | 'broadcasting'
  | 'recording'
  | 'uploading'
  | 'processing'
  | 'draft_ready';

// ─── Props ────────────────────────────────────────────────────────

interface Props {
  onDraftReady: (draft: AiDraftResponse, taskNo: string) => void;
  onDraftClear: () => void;
}

// ─── Component ────────────────────────────────────────────────────

export default function VoiceFlowBar({ onDraftReady, onDraftClear }: Props) {
  const [flowState, setFlowState] = useState<VoiceFlowState>('idle');
  const [recordingSec, setRecordingSec] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [showSkipConfirm, setShowSkipConfirm] = useState(false);
  const [confirmDraft, setConfirmDraft] = useState<AiDraftResponse | null>(null);
  const [confirming, setConfirming] = useState(false);

  const synthRef = useRef<SpeechSynthesis | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      window.speechSynthesis?.cancel();
    };
  }, []);

  const cleanupTimers = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // ─── Build broadcast text ───────────────────────────────────────

  const buildBroadcastText = useCallback((): string => {
    const pending = ALL_TASKS.filter(t => t.status === 'pending' || t.status === 'in_progress');
    if (pending.length === 0) return '所有任务已完成，暂无待分拣任务。';

    const t = pending[0];
    const parts: string[] = [];
    parts.push(`任务编号 ${ALL_TASKS.indexOf(t) + 1}。`);
    parts.push(`货架${t.shelfCode}，第${t.shelfLevel}层。`);
    parts.push(`箱号${t.boxNo}。`);
    parts.push(`商品${t.skuName}。`);
    parts.push(`应拣数量${t.expectedQty}件。`);
    if (t.remark) parts.push(`备注：${t.remark}。`);
    parts.push('请开始分拣，完成后口述结果。');
    return parts.join('');
  }, []);

  // ─── TTS Broadcast ──────────────────────────────────────────────

  const startBroadcast = useCallback(() => {
    const synth = window.speechSynthesis;
    if (!synth) {
      setErrorMsg('浏览器不支持语音播报');
      return;
    }

    setErrorMsg('');
    setFlowState('broadcasting');
    synth.cancel();

    const text = buildBroadcastText();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = 0.9;
    utterance.pitch = 1.0;

    // Try to find a Chinese voice
    const voices = synth.getVoices();
    const zhVoice = voices.find(v => v.lang.startsWith('zh')) || voices[0];
    if (zhVoice) utterance.voice = zhVoice;

    utterance.onend = () => {
      setFlowState('idle');
      // Auto-start recording after broadcast
      setTimeout(() => startRecording(), 500);
    };

    utterance.onerror = () => {
      setFlowState('idle');
      setErrorMsg('语音播报失败，请重试');
    };

    synthRef.current = synth;
    synth.speak(utterance);
  }, [buildBroadcastText]);

  // ─── Simulated Recording ────────────────────────────────────────
  // Demo mode: no real microphone, no real upload. Simulates the full flow.

  const startRecording = useCallback(() => {
    setErrorMsg('');
    setFlowState('recording');
    setRecordingSec(0);
    timerRef.current = setInterval(() => setRecordingSec(s => s + 1), 1000);

    // Auto-stop after 4 seconds to simulate user speaking
    setTimeout(() => {
      stopRecording();
    }, 4000);
  }, []);

  const stopRecording = useCallback(() => {
    cleanupTimers();
    setFlowState('processing');
    simulateProcessing();
  }, [cleanupTimers]);

  // Simulate backend: upload → ASR → AI draft
  const simulateProcessing = async () => {
    // Simulate upload delay
    await delay(600);

    // Generate a simulated transcript based on the first pending task
    const pending = ALL_TASKS.filter(t => t.status === 'pending' || t.status === 'in_progress');
    const target = pending[0];
    const simText = target
      ? `${target.shelfCode}货架${target.shelfLevel}层${target.boxNo}箱，${target.skuName}拿了${target.expectedQty}件，完成了`
      : '任务一完成，已全部拿完';

    // Simulate ASR + AI processing delay
    await delay(1200);

    // Generate mock AI draft
    const draft = mockGenerateDraft(simText, ALL_TASKS);

    if (draft.matchedTaskId) {
      setFlowState('draft_ready');
      setConfirmDraft(draft);
    } else {
      setFlowState('idle');
      setErrorMsg(`未匹配到任务。模拟转写："${simText}"`);
    }
  };

  // ─── Render ─────────────────────────────────────────────────────

  const formatTime = (s: number) =>
    `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  return (
    <div className="bg-white border-t border-gray-100 px-4 py-2.5">
      {/* Error */}
      {errorMsg && (
        <div className="mb-2 bg-red-50 rounded-lg px-3 py-1.5 border border-red-100 flex items-center justify-between">
          <span className="text-xs text-red-600">{errorMsg}</span>
          <button onClick={() => setErrorMsg('')} className="text-red-400 text-sm ml-2">✕</button>
        </div>
      )}

      {/* Idle: show broadcast button */}
      {flowState === 'idle' && (
        <button
          onClick={startBroadcast}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-all shadow-md shadow-blue-200"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
            <path d="M11 5L6 9H3v6h3l5 4V5z" />
            <path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07" />
          </svg>
          播报任务并开始分拣
        </button>
      )}

      {/* Broadcasting */}
      {flowState === 'broadcasting' && (
        <div className="flex items-center justify-center gap-3 py-2">
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="w-1.5 bg-blue-400 rounded-full animate-pulse"
                style={{ height: `${12 + Math.random() * 16}px`, animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
          <span className="text-sm text-blue-600 font-medium">正在播报任务...</span>
          <button onClick={() => setShowSkipConfirm(true)}
            className="text-xs text-gray-400 underline">跳过</button>
        </div>
      )}

      {/* Recording (simulated) */}
      {flowState === 'recording' && (
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
            <span className="text-sm font-semibold text-gray-800">模拟录音中</span>
            <span className="text-[10px] text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">Demo</span>
            <span className="text-xs text-gray-500 font-mono">{formatTime(recordingSec)}</span>
          </div>
          <button
            onClick={stopRecording}
            className="px-5 py-2 rounded-xl bg-red-500 text-white text-sm font-semibold active:scale-95 transition-all"
          >
            停止录音
          </button>
        </div>
      )}

      {/* Processing (simulated) */}
      {flowState === 'processing' && (
        <div className="flex items-center justify-center gap-3 py-2">
          <svg className="animate-spin w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
          <span className="text-sm text-gray-600 font-medium">
            AI 正在解析语音...
          </span>
          <span className="text-[10px] text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">模拟</span>
        </div>
      )}

      {/* Draft ready: brief status bar */}
      {flowState === 'draft_ready' && confirmDraft && (
        <div className="flex items-center justify-between px-2">
          <span className="text-sm text-green-600 font-medium">✓ AI 草稿已生成</span>
          <button
            onClick={() => { setFlowState('idle'); setConfirmDraft(null); onDraftClear(); }}
            className="text-xs text-blue-500 font-medium underline"
          >
            重新录入
          </button>
        </div>
      )}

      {/* ─── Task confirmation modal (after recording + AI) ──────── */}
      {confirmDraft && (
        <TaskConfirmModal
          draft={confirmDraft}
          tasks={ALL_TASKS}
          confirming={confirming}
          onConfirm={(editedUpdate) => {
            setConfirming(true);
            // Merge edited values into draft for PickTaskList to apply
            const updated = { ...confirmDraft, proposedUpdate: editedUpdate };
            onDraftReady(updated, updated.matchedTaskId);
            setTimeout(() => {
              setConfirming(false);
              setConfirmDraft(null);
              setFlowState('idle');
            }, 400);
          }}
          onReject={() => {
            setConfirmDraft(null);
            setFlowState('idle');
            onDraftClear();
          }}
        />
      )}

      {/* Skip confirmation dialog */}
      {showSkipConfirm && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 px-8">
          <div className="bg-white rounded-2xl p-6 w-full max-w-xs shadow-xl text-center">
            <div className="w-14 h-14 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-4">
              <svg viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" className="w-7 h-7">
                <path d="M12 9v4M12 17h.01" />
                <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              </svg>
            </div>
            <p className="text-base font-semibold text-gray-800 mb-1">跳过语音播报</p>
            <p className="text-sm text-gray-400 mb-5">
              跳过播报后将直接开始录音，口述分拣结果即可。确定要跳过吗？
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setShowSkipConfirm(false)}
                className="flex-1 py-2.5 rounded-xl bg-gray-100 text-gray-600 text-sm font-medium active:scale-95 transition-all"
              >
                继续播报
              </button>
              <button
                onClick={() => {
                  setShowSkipConfirm(false);
                  window.speechSynthesis?.cancel();
                  setFlowState('idle');
                  setTimeout(() => startRecording(), 400);
                }}
                className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold active:scale-95 transition-all"
              >
                确定跳过
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Task Confirm Modal (editable) ────────────────────────────────

function TaskConfirmModal({
  draft,
  tasks,
  confirming,
  onConfirm,
  onReject,
}: {
  draft: AiDraftResponse;
  tasks: PickTaskData[];
  confirming: boolean;
  onConfirm: (editedUpdate: Record<string, unknown>) => void;
  onReject: () => void;
}) {
  const matched = tasks.find(t => t.taskNo === draft.matchedTaskId);
  const isHighConf = draft.confidence >= 0.75;

  // Editable state – initialize from draft proposedUpdate or matched task
  const [edit, setEdit] = useState<Record<string, string>>({});
  const initRef = useRef(false);

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;
    const initial: Record<string, string> = {
      shelfCode: draft.proposedUpdate.shelfCode || matched?.shelfCode || '',
      shelfLevel: draft.proposedUpdate.shelfLevel || matched?.shelfLevel || '',
      boxNo: draft.proposedUpdate.boxNo || matched?.boxNo || '',
      skuName: draft.proposedUpdate.skuName || matched?.skuName || '',
      expectedQty: String(draft.proposedUpdate.expectedQty ?? matched?.expectedQty ?? ''),
      status: draft.proposedUpdate.status || matched?.status || 'pending',
      remark: draft.proposedUpdate.remark || matched?.remark || '',
    };
    setEdit(initial);
  }, []);

  const updateField = (key: string, value: string) => {
    setEdit(prev => ({ ...prev, [key]: value }));
  };

  const handleConfirm = () => {
    const editedUpdate = {
      shelfCode: edit.shelfCode,
      shelfLevel: edit.shelfLevel,
      boxNo: edit.boxNo,
      skuName: edit.skuName,
      expectedQty: Number(edit.expectedQty) || 0,
      status: edit.status as PickTaskData['status'],
      remark: edit.remark,
    };
    onConfirm(editedUpdate);
  };

  const isChanged = (key: string) => {
    if (!matched) return false;
    const draftVal = draft.proposedUpdate[key as keyof typeof draft.proposedUpdate];
    return draftVal !== undefined && String(draftVal) !== String(edit[key]);
  };

  const statusOptions: { value: string; label: string }[] = [
    { value: 'pending', label: '待分拣' },
    { value: 'in_progress', label: '进行中' },
    { value: 'completed', label: '已完成' },
    { value: 'exception', label: '有异常' },
  ];

  if (!matched) {
    return (
      <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 px-6">
        <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl text-center">
          <p className="text-base font-semibold text-gray-800 mb-2">未匹配到任务</p>
          <p className="text-sm text-gray-500 mb-4">{draft.confirmText}</p>
          <p className="text-xs text-gray-400 mb-4">转写：{draft.transcriptText}</p>
          <button onClick={onReject}
            className="w-full py-3 rounded-xl bg-gray-100 text-gray-600 text-sm font-medium">
            关闭
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/50">
      <div className="bg-white rounded-t-3xl sm:rounded-2xl w-full max-w-sm max-h-[90vh] overflow-y-auto shadow-xl">
        {/* Header */}
        <div className={`px-5 pt-5 pb-4 text-center ${
          isHighConf ? 'bg-green-50' : 'bg-red-50'
        } rounded-t-3xl sm:rounded-t-2xl`}>
          <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2 ${
            isHighConf ? 'bg-green-100' : 'bg-red-100'
          }`}>
            {isHighConf ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" className="w-6 h-6">
                <path d="M9 12l2 2 4-4" /><circle cx="12" cy="12" r="9" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2.5" className="w-6 h-6">
                <path d="M12 9v4M12 17h.01" />
                <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              </svg>
            )}
          </div>
          <h3 className="text-lg font-bold text-gray-900">AI 识别结果确认</h3>
          <div className="flex items-center justify-center gap-2 mt-1.5">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              draft.confidence >= 0.9 ? 'bg-green-200 text-green-700'
                : draft.confidence >= 0.75 ? 'bg-yellow-200 text-yellow-700'
                : 'bg-red-200 text-red-700'
            }`}>
              置信度 {Math.round(draft.confidence * 100)}%
            </span>
            <span className="text-xs text-gray-400">可修改下方字段后确认</span>
          </div>
        </div>

        {/* Transcription */}
        <div className="px-5 pt-4">
          <p className="text-xs text-gray-400 font-medium mb-1">语音转写文本</p>
          <p className="text-sm text-gray-700 bg-gray-50 rounded-xl p-3 leading-relaxed">
            {draft.transcriptText}
          </p>
        </div>

        {/* Editable task fields */}
        <div className="px-5 pt-3">
          <p className="text-xs text-gray-400 font-medium mb-2">任务信息（可修改）</p>
          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
            {/* taskNo — read only */}
            <div className="flex items-center px-3 py-2.5 border-b border-gray-50">
              <span className="text-xs text-gray-400 w-20 flex-shrink-0">任务编号</span>
              <span className="text-xs text-gray-500 text-right flex-1">{matched.taskNo}</span>
            </div>

            {/* shelfCode */}
            <EditableRow label="货架号" value={edit.shelfCode || ''} aiVal={draft.proposedUpdate.shelfCode}
              onChange={v => updateField('shelfCode', v)} />

            {/* shelfLevel — number input */}
            <EditableRow label="货架层号" value={edit.shelfLevel || ''} aiVal={draft.proposedUpdate.shelfLevel}
              onChange={v => updateField('shelfLevel', v)} type="number" suffix="层" />

            {/* boxNo */}
            <EditableRow label="箱号" value={edit.boxNo || ''} aiVal={draft.proposedUpdate.boxNo}
              onChange={v => updateField('boxNo', v)} />

            {/* skuName */}
            <EditableRow label="商品名称" value={edit.skuName || ''} aiVal={draft.proposedUpdate.skuName}
              onChange={v => updateField('skuName', v)} />

            {/* expectedQty — number input */}
            <EditableRow label="应拣数量" value={edit.expectedQty || ''} aiVal={draft.proposedUpdate.expectedQty ? String(draft.proposedUpdate.expectedQty) : undefined}
              onChange={v => updateField('expectedQty', v)} type="number" suffix="件" />

            {/* status — dropdown */}
            <div className={`flex items-center px-3 py-2.5 border-b border-gray-50 ${
              draft.proposedUpdate.status !== undefined ? 'bg-yellow-50' : ''
            }`}>
              <span className="text-xs text-gray-400 w-20 flex-shrink-0">完成状态</span>
              {draft.proposedUpdate.status !== undefined && (
                <span className="text-[9px] text-yellow-600 bg-yellow-200 rounded px-1 py-0.5 mr-1 flex-shrink-0">AI建议</span>
              )}
              <select
                value={edit.status || 'pending'}
                onChange={e => updateField('status', e.target.value)}
                className="flex-1 text-xs font-medium text-right bg-transparent outline-none py-1 cursor-pointer"
              >
                {statusOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            {/* remark */}
            <EditableRow label="备注" value={edit.remark || ''} aiVal={draft.proposedUpdate.remark}
              onChange={v => updateField('remark', v)} isLast />
          </div>
        </div>

        {/* Warnings */}
        {draft.warnings && draft.warnings.length > 0 && (
          <div className="px-5 pt-3">
            {draft.warnings.map((w, i) => (
              <div key={i} className="bg-red-50 rounded-lg px-3 py-2 border border-red-100 flex items-start gap-2">
                <span className="text-red-500 text-xs mt-0.5">⚠</span>
                <span className="text-xs text-red-600">{w}</span>
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="px-5 py-4 flex gap-2">
          <button
            onClick={onReject}
            className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-500 text-sm font-medium active:scale-95 transition-all"
          >
            驳回
          </button>
          <button
            onClick={handleConfirm}
            disabled={confirming}
            className="flex-1 py-3 rounded-xl bg-green-500 text-white text-sm font-semibold active:scale-95 transition-all shadow-md shadow-green-200 disabled:opacity-50"
          >
            {confirming ? '确认中...' : '✓ 确认写入'}
          </button>
        </div>

        <p className="text-[10px] text-gray-400 text-center pb-4 px-5">
          可直接修改上方字段，确认后写入任务列表
        </p>
      </div>
    </div>
  );
}

// ─── Editable Row ─────────────────────────────────────────────────

function EditableRow({
  label,
  value,
  aiVal,
  onChange,
  type = 'text',
  suffix,
  isLast,
}: {
  label: string;
  value: string;
  aiVal?: string;
  onChange: (v: string) => void;
  type?: 'text' | 'number';
  suffix?: string;
  isLast?: boolean;
}) {
  const hasAi = aiVal !== undefined;
  return (
    <div className={`flex items-center px-3 py-2.5 ${!isLast ? 'border-b border-gray-50' : ''} ${hasAi ? 'bg-yellow-50' : ''}`}>
      <span className="text-xs text-gray-400 w-20 flex-shrink-0">{label}</span>
      {hasAi && (
        <span className="text-[9px] text-yellow-600 bg-yellow-200 rounded px-1 py-0.5 mr-1 flex-shrink-0">AI建议</span>
      )}
      <div className="flex-1 flex items-center justify-end gap-0.5">
        <input
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          className={`text-xs font-medium text-right bg-transparent outline-none border-b border-dashed py-0.5 w-full max-w-[120px] ${
            hasAi ? 'border-yellow-300 text-yellow-800 focus:border-blue-400' : 'border-gray-200 text-gray-800 focus:border-blue-400'
          }`}
          min={type === 'number' ? 0 : undefined}
        />
        {suffix && <span className="text-xs text-gray-400 flex-shrink-0">{suffix}</span>}
      </div>
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ─── Mock AI draft generator (until backend endpoint is ready) ────

function mockGenerateDraft(
  transcriptText: string,
  tasks: PickTaskData[],
): AiDraftResponse {
  const text = transcriptText.toLowerCase();

  // Try to match by shelf code
  let matched = tasks.find(t =>
    t.status !== 'completed' && text.includes(t.shelfCode.toLowerCase()),
  );

  // Try to match by box number
  if (!matched) {
    matched = tasks.find(t =>
      t.status !== 'completed' && text.includes(t.boxNo.toLowerCase()),
    );
  }

  // Try to match by product name
  if (!matched) {
    matched = tasks.find(t =>
      t.status !== 'completed' && text.includes(t.skuName.toLowerCase()),
    );
  }

  // Fallback: match by task index mention
  const idxMatch = text.match(/任务\s*(\d+)/);
  if (!matched && idxMatch) {
    const idx = parseInt(idxMatch[1], 10) - 1;
    matched = tasks[idx];
  }

  // Fallback: first pending task
  if (!matched) {
    matched = tasks.find(t => t.status !== 'completed');
  }

  if (!matched) {
    return {
      draftId: '',
      matchedTaskId: '',
      confidence: 0,
      transcriptText,
      proposedUpdate: {},
      confirmText: '未匹配到对应任务',
      needsHumanConfirm: true,
      warnings: ['未匹配到任何任务，请重新口述'],
    };
  }

  // Extract quantity from speech
  const qtyMatch = text.match(/(\d+)\s*件/);
  const pickedQty = qtyMatch ? parseInt(qtyMatch[1], 10) : matched.expectedQty;

  const isComplete = text.includes('完成') || text.includes('拿完') || text.includes('拣完') || text.includes('好了');
  const status: PickTaskData['status'] = isComplete ? 'completed' : 'in_progress';

  return {
    draftId: `draft_${Date.now()}`,
    matchedTaskId: matched.taskNo,
    confidence: matched ? 0.85 : 0.4,
    transcriptText,
    proposedUpdate: {
      pickedQty,
      status,
      remark: `语音确认：${transcriptText}`,
    },
    confirmText: `识别为 ${matched.skuName}，已拣${pickedQty}件，状态更新为${status === 'completed' ? '已完成' : '进行中'}。是否确认？`,
    needsHumanConfirm: true,
    warnings: !isComplete ? ['用户未明确表示完成，请核实'] : [],
  };
}
