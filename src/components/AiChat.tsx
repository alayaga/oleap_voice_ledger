import { useState, useRef, useEffect, useCallback } from 'react';
import { sendAiMessage, parseAiModifications, buildLogisticsSystemPrompt } from '../api/ai';
import { speechToText } from '../api/asr';
import { applyModifications, initStore } from '../api/warehouseStore';
import type { AiChatMessage, AiModification } from '../types/ai';

interface ChatMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  modifications?: AiModification[];
  pendingConfirm?: boolean;
}

type RecordState = 'idle' | 'recording' | 'transcribing' | 'done';

interface Props {
  onClose: () => void;
  scenarioName?: string;
}

export default function AiChat({ onClose, scenarioName }: Props) {
  const name = scenarioName ?? '仓储物流';

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 0,
      role: 'assistant',
      content: `你好，我是黄鹂智声AI助手小黄~ 我在「${name}」场景中为你服务。你可以用文字或语音向我提问，比如查询货物信息、修改台账记录等。`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [confirmItem, setConfirmItem] = useState<ChatMessage | null>(null);

  // Voice recording state
  const [recordState, setRecordState] = useState<RecordState>('idle');
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [waveHeights, setWaveHeights] = useState<number[]>(Array(18).fill(3));
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const waveTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll when messages change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, recordState]);

  // Initialize warehouse store from backend
  useEffect(() => { initStore(); }, []);

  // Cleanup timers and streams on unmount
  useEffect(() => () => {
    cleanupRecording();
  }, []);

  const cleanupRecording = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (waveTimerRef.current) clearInterval(waveTimerRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    timerRef.current = null;
    waveTimerRef.current = null;
  }, []);

  const sendToLLM = async (text: string) => {
    const userMsg: ChatMessage = { id: Date.now(), role: 'user', content: text };
    const history = [...messages, userMsg];
    setMessages(history);
    setLoading(true);

    try {
      // Build system prompt dynamically to always use latest store data
      const sysPrompt: AiChatMessage = {
        role: 'system',
        content: buildLogisticsSystemPrompt(name),
      };
      const apiMessages: AiChatMessage[] = [
        sysPrompt,
        ...history.map(m => ({ role: m.role, content: m.content } as AiChatMessage)),
      ];

      const res = await sendAiMessage(apiMessages);
      const content = res.choices[0]?.message?.content ?? '抱歉，我暂时无法回复。';
      const parsed = parseAiModifications(content);

      const assistantMsg: ChatMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content,
        modifications: parsed.modifications.length > 0 ? parsed.modifications : undefined,
        pendingConfirm: parsed.modifications.length > 0,
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch {
      setMessages(prev => [
        ...prev,
        { id: Date.now() + 1, role: 'assistant', content: '网络请求失败，请稍后重试。' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // ── Text input send ──
  const handleSendText = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput('');
    await sendToLLM(text);
  };

  // ── Voice recording ──
  const startRecording = async () => {
    cleanupRecording();
    chunksRef.current = [];
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.start(250);
      setRecordState('recording');
      setRecordSeconds(0);

      // Timer
      timerRef.current = setInterval(() => setRecordSeconds(s => s + 1), 1000);
      // Wave animation
      waveTimerRef.current = setInterval(
        () => setWaveHeights(Array.from({ length: 18 }, () => Math.random() * 24 + 4)),
        120,
      );
    } catch {
      setMessages(prev => [
        ...prev,
        { id: Date.now(), role: 'assistant', content: '无法访问麦克风，请检查浏览器权限设置。' },
      ]);
    }
  };

  const stopRecording = async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (waveTimerRef.current) clearInterval(waveTimerRef.current);
    setWaveHeights(Array(18).fill(3));

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: mediaRecorderRef.current?.mimeType ?? 'audio/webm' });
        mediaRecorderRef.current = null;

        // Stop the mic stream
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(t => t.stop());
          streamRef.current = null;
        }

        if (blob.size < 100) {
          setRecordState('idle');
          return;
        }

        setRecordState('transcribing');

        try {
          const transcription = await speechToText(blob);
          setRecordState('done');
          await sendToLLM(transcription);
          setRecordState('idle');
        } catch {
          setRecordState('idle');
          setMessages(prev => [
            ...prev,
            { id: Date.now(), role: 'assistant', content: '语音识别失败，请重试或使用文字输入。' },
          ]);
        }
      };
      mediaRecorderRef.current.stop();
    } else {
      setRecordState('idle');
    }
  };

  const cancelRecording = () => {
    cleanupRecording();
    chunksRef.current = [];
    setRecordState('idle');
    setRecordSeconds(0);
    setWaveHeights(Array(18).fill(3));
  };

  // ── Confirm / Reject modifications ──
  const handleConfirm = async (msg: ChatMessage, accepted: boolean) => {
    if (accepted && msg.modifications && msg.modifications.length > 0) {
      const updatedNos = await applyModifications(msg.modifications);

      setMessages(prev =>
        prev.map(m => {
          if (m.id !== msg.id) return m;
          return {
            ...m,
            pendingConfirm: false,
            content: updatedNos.length > 0
              ? m.content + `\n\n✅ 已确认修改，后端数据库及分拣任务列表已同步更新（${updatedNos.length} 条记录）。`
              : m.content + '\n\n⚠️ 已确认，但未匹配到对应任务，请手动核对。',
            modifications: undefined,
          };
        }),
      );
    } else {
      setMessages(prev =>
        prev.map(m => {
          if (m.id !== msg.id) return m;
          return {
            ...m,
            pendingConfirm: false,
            content: m.content + '\n\n❌ 已取消修改。',
            modifications: undefined,
          };
        }),
      );
    }
    setConfirmItem(null);
  };

  const handleRetryModify = (msg: ChatMessage) => {
    setConfirmItem(msg);
  };

  // ── Format helpers ──
  const formatTime = (s: number) =>
    `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  const isMicActive = recordState !== 'idle';

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50">
      <div className="w-full max-w-sm bg-white rounded-t-3xl overflow-hidden flex flex-col" style={{ height: '92vh' }}>

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 flex-shrink-0">
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center text-gray-500">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
              <span className="text-white text-xs">🐦</span>
            </div>
            <span className="text-sm font-semibold text-gray-800">AI 助手小黄</span>
            {recordState === 'transcribing' && (
              <span className="text-[10px] text-blue-500 bg-blue-50 rounded-full px-2 py-0.5 animate-pulse">识别中...</span>
            )}
          </div>
          <div className="w-8" />
        </div>

        {/* Warehouse DB context badge */}
        <div className="bg-amber-50 border-b border-amber-100 px-4 py-1.5 flex items-center gap-1.5 flex-shrink-0">
          <svg viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2" className="w-3.5 h-3.5">
            <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
            <rect x="3" y="3" width="18" height="18" rx="2" />
          </svg>
          <span className="text-[10px] text-amber-700">已加载「{name}」货架数据库 · {scenarioName ? 6 : 7} 条记录</span>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3 bg-gray-50">
          {messages.map(msg => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] ${msg.role === 'user' ? 'order-1' : ''}`}>
                {msg.role === 'user' ? (
                  <div className="bg-blue-600 text-white rounded-2xl rounded-br-md px-4 py-2.5">
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl rounded-bl-md px-4 py-2.5 shadow-sm border border-gray-100">
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">
                      {msg.modifications && msg.pendingConfirm
                        ? renderWithHighlights(msg.content, msg.modifications)
                        : msg.content}
                    </p>

                    {msg.pendingConfirm && msg.modifications && msg.modifications.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-100">
                        <p className="text-xs text-gray-400 mb-2">确认执行以上修改？</p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleConfirm(msg, true)}
                            className="flex-1 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold active:scale-95 transition-all"
                          >
                            确认修改
                          </button>
                          <button
                            onClick={() => handleConfirm(msg, false)}
                            className="flex-1 py-2 rounded-xl bg-gray-100 text-gray-600 text-xs font-medium active:scale-95 transition-all"
                          >
                            取消
                          </button>
                        </div>
                      </div>
                    )}

                    {!msg.pendingConfirm && msg.modifications && !msg.content.includes('已确认') && !msg.content.includes('已取消') && (
                      <button
                        onClick={() => handleRetryModify(msg)}
                        className="mt-2 text-xs text-blue-500 underline"
                      >
                        重新审核
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-white rounded-2xl rounded-bl-md px-4 py-3 shadow-sm border border-gray-100">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}

          {/* Recording indicator */}
          {recordState === 'recording' && (
            <div className="flex justify-end">
              <div className="bg-red-50 border border-red-200 rounded-2xl rounded-br-md px-4 py-2.5">
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-xs text-red-600 font-medium">录音中 {formatTime(recordSeconds)}</span>
                </div>
                <div className="flex items-end gap-0.5 h-6">
                  {waveHeights.map((h, i) => (
                    <div key={i}
                      className="w-1 rounded-full bg-red-400 voice-wave-bar"
                      style={{ height: `${h}px`, animationDelay: `${(i * 0.06).toFixed(2)}s` }} />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Recording control bar (shown when recording) */}
        {recordState === 'recording' && (
          <div className="bg-white border-t border-gray-100 px-4 py-3 flex items-center justify-center gap-4 flex-shrink-0">
            <button
              onClick={cancelRecording}
              className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center active:scale-95"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" className="w-5 h-5">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
            <button
              onClick={stopRecording}
              className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center shadow-lg active:scale-95 transition-all"
            >
              <svg viewBox="0 0 24 24" fill="white" className="w-8 h-8">
                <rect x="3" y="3" width="18" height="18" rx="3" />
              </svg>
            </button>
            <span className="text-xs text-gray-400 w-10 text-center">停止</span>
          </div>
        )}

        {/* Transcribing state */}
        {recordState === 'transcribing' && (
          <div className="bg-white border-t border-gray-100 px-4 py-3 flex items-center justify-center gap-3 flex-shrink-0">
            <svg className="animate-spin w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
            </svg>
            <span className="text-sm text-gray-500">千问语音识别中...</span>
          </div>
        )}

        {/* Input area (shown when not recording) */}
        {!isMicActive && (
          <div className="bg-white border-t border-gray-100 px-4 py-3 flex-shrink-0">
            <div className="flex items-center gap-2 bg-gray-100 rounded-2xl px-4 py-2">
              {/* Mic button */}
              <button
                onClick={startRecording}
                disabled={loading}
                className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center flex-shrink-0 active:scale-95 transition-all disabled:opacity-40"
                title="语音输入"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-4 h-4">
                  <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
                  <path d="M19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8" />
                </svg>
              </button>

              <input
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleSendText(); }}
                placeholder="输入文字或点击麦克风语音提问..."
                disabled={loading}
                className="flex-1 bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
              />

              {/* Send button */}
              <button
                onClick={handleSendText}
                disabled={loading || !input.trim()}
                className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center flex-shrink-0 active:scale-95 transition-all disabled:opacity-40"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" className="w-4 h-4">
                  <path d="M22 2L11 13" />
                  <path d="M22 2l-7 20-4-9-9-4 20-7z" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Confirm modal */}
      {confirmItem && confirmItem.modifications && (
        <ConfirmModal
          message={confirmItem}
          onAccept={() => handleConfirm(confirmItem, true)}
          onReject={() => handleConfirm(confirmItem, false)}
          onClose={() => setConfirmItem(null)}
        />
      )}
    </div>
  );
}

// ─── Highlight renderer ──────────────────────────────────────────

function renderWithHighlights(content: string, modifications: AiModification[]): React.ReactNode {
  const parts: React.ReactNode[] = [];
  let remaining = content;

  modifications.forEach((mod, i) => {
    const idx = remaining.indexOf(mod.suggested);
    if (idx === -1) return;

    if (idx > 0) {
      parts.push(<span key={`txt-${i}`}>{remaining.slice(0, idx)}</span>);
    }

    parts.push(
      <mark key={`hl-${i}`} className="bg-yellow-200 text-gray-900 rounded px-0.5">
        {remaining.slice(idx, idx + mod.suggested.length)}
      </mark>,
    );

    remaining = remaining.slice(idx + mod.suggested.length);
  });

  if (remaining) {
    parts.push(<span key="rest">{remaining}</span>);
  }

  return parts.length > 0 ? <>{parts}</> : content;
}

// ─── Confirmation modal ──────────────────────────────────────────

function ConfirmModal({
  message,
  onAccept,
  onReject,
  onClose,
}: {
  message: ChatMessage;
  onAccept: () => void;
  onReject: () => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/60">
      <div className="w-full max-w-sm bg-white rounded-t-3xl overflow-hidden flex flex-col" style={{ maxHeight: '85vh' }}>
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center text-gray-400">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
          <h3 className="text-sm font-semibold text-gray-900">确认AI修改</h3>
          <div className="w-8" />
        </div>

        <div className="overflow-y-auto px-4 py-4 flex flex-col gap-4">
          <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
            <p className="text-xs text-blue-600 leading-relaxed">
              AI 助手建议了以下 {message.modifications?.length ?? 0} 项修改，请逐项核对。修改内容已用
              <mark className="bg-yellow-200 rounded px-0.5">黄色底色</mark>标出。
            </p>
          </div>

          {message.modifications?.map((mod, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
              <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100">
                <span className="text-xs font-semibold text-gray-700">修改 {i + 1}：{mod.field}</span>
              </div>
              <div className="px-4 py-3 flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400 w-12">原值</span>
                  <span className="text-sm text-gray-500 line-through bg-gray-50 rounded px-2 py-0.5 flex-1">
                    {mod.original}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-blue-500 w-12">AI建议</span>
                  <mark className="text-sm text-gray-900 bg-yellow-200 rounded px-2 py-0.5 flex-1">
                    {mod.suggested}
                  </mark>
                </div>
              </div>
            </div>
          ))}

          <div className="bg-amber-50 rounded-xl p-3 border border-amber-100">
            <p className="text-xs text-amber-700 font-medium mb-1">AI 回复原文</p>
            <p className="text-xs text-amber-600 leading-relaxed">{message.content}</p>
          </div>
        </div>

        <div className="px-4 py-3 border-t border-gray-100 bg-white flex gap-2">
          <button
            onClick={onReject}
            className="flex-1 py-3 rounded-2xl bg-gray-100 text-gray-600 text-sm font-medium active:scale-95 transition-all"
          >
            全部拒绝
          </button>
          <button
            onClick={onAccept}
            className="flex-1 py-3 rounded-2xl bg-blue-600 text-white text-sm font-semibold shadow-md shadow-blue-200 active:scale-95 transition-all"
          >
            确认全部修改
          </button>
        </div>
      </div>
    </div>
  );
}
