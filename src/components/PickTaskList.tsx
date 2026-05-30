import { useState, useEffect, useMemo } from 'react';
import type { PickTaskData, PickTaskStatus } from '../types/data-structure';
import {
  getTasks, subscribe, initStore,
  createAiDraft, confirmAiDraft, rejectAiDraft,
  type AiDraft,
} from '../api/warehouseStore';

const STATUS_LABEL: Record<string, string> = {
  pending: '待处理', in_progress: '进行中', completed: '已完成', exception: '异常',
};
const STATUS_STYLE: Record<string, string> = {
  pending: 'bg-gray-100 text-gray-600',
  in_progress: 'bg-orange-100 text-orange-600',
  completed: 'bg-green-100 text-green-600',
  exception: 'bg-red-100 text-red-600',
};
const STATUS_DOT: Record<string, string> = {
  pending: 'bg-gray-400', in_progress: 'bg-orange-500', completed: 'bg-green-500', exception: 'bg-red-500',
};
const STATUS_OPTIONS: PickTaskStatus[] = ['pending', 'in_progress', 'completed', 'exception'];

export default function PickTaskList() {
  const [tasks, setTasks] = useState<PickTaskData[]>(() => [...getTasks()]);
  const [voiceText, setVoiceText] = useState('');
  const [draftLoading, setDraftLoading] = useState(false);
  const [activeDraft, setActiveDraft] = useState<AiDraft | null>(null);
  const [editedFields, setEditedFields] = useState<Record<string, string>>({});
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    initStore().then(() => setTasks([...getTasks()]));
    return subscribe(() => setTasks([...getTasks()]));
  }, []);

  // When draft arrives, initialize edited fields from proposed update
  useEffect(() => {
    if (!activeDraft) { setEditedFields({}); return; }
    try {
      const proposed = JSON.parse(activeDraft.proposed_update_json || '{}') as Record<string, string>;
      setEditedFields({ ...proposed });
    } catch { setEditedFields({}); }
  }, [activeDraft]);

  const isMatchedByDraft = (task: PickTaskData) =>
    activeDraft?.matched_task_id !== null && activeDraft?.matched_task_id !== undefined
    && task.taskNo === tasks.find(t => t.id === activeDraft.matched_task_id)?.taskNo;

  const matchedTask = useMemo(() =>
    activeDraft?.matched_task_id ? tasks.find(t => t.id === activeDraft.matched_task_id) : null,
  [activeDraft, tasks]);

  // Voice → AI draft
  const generateDraft = async () => {
    if (!voiceText.trim()) return;
    setDraftLoading(true);
    try {
      const draft = await createAiDraft(voiceText.trim());
      setActiveDraft(draft);
      // Update local tasks if AI matched and proposed changes
      if (draft.matched_task_id !== null) {
        try {
          const proposed = JSON.parse(draft.proposed_update_json || '{}') as Record<string, string>;
          if (Object.keys(proposed).length > 0) {
            setTasks(prev => prev.map(t =>
              t.id === draft.matched_task_id ? { ...t, ...proposed, status: (proposed.status as PickTaskStatus) || t.status } : t
            ));
          }
        } catch {}
      }
    } catch (err) {
      console.error('Draft generation failed:', err);
    } finally {
      setDraftLoading(false);
    }
  };

  // Confirm draft → apply to backend
  const confirmDraft = async () => {
    if (!activeDraft?.id) return;
    setConfirming(true);
    try {
      const result = await confirmAiDraft(activeDraft.id, {
        status: editedFields.status,
        remark: editedFields.remark,
      });
      // Update local task
      setTasks(prev => prev.map(t => t.id === result.task.id ? result.task : t));
      setActiveDraft(null);
      setEditedFields({});
    } catch (err) {
      console.error('Confirm draft failed:', err);
    } finally {
      setConfirming(false);
    }
  };

  // Reject draft
  const rejectDraft = async () => {
    if (!activeDraft?.id) return;
    try {
      await rejectAiDraft(activeDraft.id);
    } catch {}
    setActiveDraft(null);
    setEditedFields({});
  };

  const pendingCount = tasks.filter(t => t.status === 'pending' || t.status === 'in_progress').length;
  const completedCount = tasks.filter(t => t.status === 'completed').length;

  const draftChangedFields = (): Set<string> => {
    if (!activeDraft?.matched_task_id || !matchedTask) return new Set();
    const s = new Set<string>();
    try {
      const proposed = JSON.parse(activeDraft.proposed_update_json || '{}');
      const before = JSON.parse(activeDraft.extracted_json || '{}');
      for (const k of Object.keys(proposed)) {
        if (proposed[k] !== undefined && String(proposed[k]) !== String(before[k] ?? (matchedTask as unknown as Record<string, unknown>)[k] ?? '')) {
          s.add(k);
        }
      }
    } catch {}
    return s;
  };

  const changedKeys = useMemo(draftChangedFields, [activeDraft, matchedTask]);

  return (
    <div className="pt-4 pb-24">
      {/* Summary */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-800">分拣任务清单</h3>
        <div className="flex gap-3 text-[10px] text-gray-400">
          <span>待处理 <span className="text-orange-500 font-semibold">{pendingCount}</span></span>
          <span>已完成 <span className="text-green-500 font-semibold">{completedCount}</span></span>
        </div>
      </div>

      {/* Voice input bar */}
      <div className="mb-3 bg-white rounded-2xl border border-gray-200 shadow-sm p-3">
        <textarea
          value={voiceText}
          onChange={e => setVoiceText(e.target.value)}
          placeholder="输入语音内容，如：A-01货架2层BOX-001箱无线蓝牙耳机15个已完成"
          className="w-full text-xs bg-gray-50 rounded-xl p-2.5 outline-none min-h-[48px] resize-none border border-gray-100 focus:border-blue-200"
          rows={2}
        />
        <div className="flex items-center justify-between mt-2">
          <span className="text-[10px] text-gray-400">
            {draftLoading ? '⏳ AI 分析中...' : '输入拣货口述内容后生成 AI 草稿'}
          </span>
          <button
            onClick={generateDraft}
            disabled={draftLoading || !voiceText.trim()}
            className="text-[10px] px-4 py-1.5 rounded-xl bg-blue-600 text-white font-medium active:scale-95 transition-all disabled:opacity-50"
          >
            {draftLoading ? '分析中...' : '生成 AI 草稿'}
          </button>
        </div>
      </div>

      {/* Unmatched draft warning */}
      {activeDraft && !activeDraft.matched_task_id && (
        <div className="mb-3 rounded-xl p-3 bg-amber-50 border border-amber-200 text-xs">
          <p className="text-amber-700 font-medium">AI 未能明确匹配到任务</p>
          <p className="text-amber-600 mt-1">"{activeDraft.transcript_text || voiceText}"</p>
          <button onClick={rejectDraft} className="mt-2 text-[10px] px-3 py-1 rounded-lg bg-amber-200 text-amber-800">关闭草稿</button>
        </div>
      )}

      {/* Task cards */}
      <div className="flex flex-col gap-2.5">
        {tasks.map((task, idx) => {
          const matched = isMatchedByDraft(task);
          const isDone = task.status === 'completed';

          return (
            <div
              key={task.taskNo}
              className={`relative bg-white rounded-2xl shadow-sm border transition-all ${
                matched ? 'border-amber-300 bg-amber-50/30' : 'border-gray-100'
              } ${isDone && !matched ? 'opacity-65' : ''}`}
            >
              {/* AI ribbon */}
              {matched && (
                <div className="absolute -top-1 right-3 bg-amber-400 text-white text-[9px] px-2 py-0.5 rounded-b-md font-medium z-10">
                  AI 建议
                </div>
              )}

              {/* Accent bar */}
              {matched && <div className="absolute left-0 top-3 bottom-3 w-[3px] bg-amber-400 rounded-r" />}

              {/* Header */}
              <div className="flex items-center justify-between px-3.5 pt-3 pb-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-gray-400 w-4">{idx + 1}</span>
                  <span className={`w-2 h-2 rounded-full ${STATUS_DOT[task.status]}`} />
                  <span className="text-xs font-mono text-gray-500">{task.taskNo}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${STATUS_STYLE[task.status]}`}>
                    {STATUS_LABEL[task.status]}
                  </span>
                  {matched && editedFields.status && editedFields.status !== task.status && (
                    <span className="text-[10px] text-amber-500 line-through">{STATUS_LABEL[task.status]}</span>
                  )}
                </div>
              </div>

              {/* Field grid */}
              <div className="px-3.5 pb-2">
                <div className="bg-gray-50 rounded-xl p-3 grid grid-cols-2 gap-x-3 gap-y-2">
                  <FieldCell label="货架号" value={task.shelfCode} />
                  <FieldCell label="货架层数" value={`${task.shelfLevel}层`} />
                  <FieldCell label="箱号" value={task.boxNo} mono />
                  <FieldCell label="应拣数量" value={`${task.expectedQty} 件`} />
                  <FieldCell label="商品名称" value={task.skuName} span={2} />

                  {/* Inline editable remark when matched */}
                  {matched ? (
                    <div className="col-span-2 flex flex-col gap-1">
                      <span className="text-[10px] text-gray-400">备注</span>
                      <input
                        value={editedFields.remark || ''}
                        onChange={e => setEditedFields(prev => ({ ...prev, remark: e.target.value }))}
                        className="text-xs bg-white border border-amber-300 rounded-lg px-2 py-1.5 outline-none focus:border-amber-500"
                        placeholder="输入备注..."
                      />
                      {task.remark && editedFields.remark !== task.remark && (
                        <span className="text-[10px] text-gray-400 line-through">原：{task.remark}</span>
                      )}
                    </div>
                  ) : task.remark ? (
                    <div className="col-span-2 mt-1 rounded-lg px-2.5 py-1.5 text-[10px] bg-amber-50 text-amber-700 border border-amber-100">
                      <span className="font-medium mr-1">备注：</span>{task.remark}
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Inline draft panel (only for matched card) */}
              {matched && activeDraft && (
                <div className="mx-3.5 mb-3 bg-white rounded-xl border border-amber-200 p-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-medium text-amber-700">
                      AI 草稿 · 置信度 {Math.round((activeDraft.confidence || 0) * 100)}%
                    </span>
                    <span className="text-[9px] text-amber-500">模型: {activeDraft.model}</span>
                  </div>

                  {/* Evidence */}
                  <div className="text-[10px] text-amber-600 bg-amber-50/70 rounded-lg px-2 py-1.5">
                    识别依据：{matchedTask?.shelfCode} / {matchedTask?.shelfLevel}层 / {matchedTask?.boxNo} / {matchedTask?.skuName}
                  </div>

                  {/* Status editor */}
                  <div className="flex flex-wrap gap-1.5">
                    {STATUS_OPTIONS.map(s => (
                      <button
                        key={s}
                        onClick={() => setEditedFields(prev => ({ ...prev, status: s }))}
                        className={`text-[10px] px-2.5 py-1 rounded-full border transition-all ${
                          editedFields.status === s
                            ? 'bg-amber-400 text-white border-amber-400'
                            : 'bg-white text-gray-500 border-gray-200'
                        }`}
                      >
                        {STATUS_LABEL[s]}
                      </button>
                    ))}
                  </div>

                  {/* Confirm text */}
                  <p className="text-[10px] text-gray-500">{activeDraft.confirm_text || '是否确认写入？'}</p>

                  {/* Warnings */}
                  {(() => {
                    try {
                      const warnings = JSON.parse(activeDraft.warnings_json || '[]') as string[];
                      if (warnings.length === 0) return null;
                      return (
                        <div className="space-y-1">
                          {warnings.map((w, i) => (
                            <div key={i} className="text-[10px] text-red-600 bg-red-50 rounded px-2 py-1">{w}</div>
                          ))}
                        </div>
                      );
                    } catch { return null; }
                  })()}

                  {/* Actions */}
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={rejectDraft}
                      className="flex-1 py-2 text-[10px] font-medium rounded-xl bg-gray-100 text-gray-600 active:scale-95"
                    >
                      驳回
                    </button>
                    <button
                      onClick={confirmDraft}
                      disabled={confirming}
                      className="flex-1 py-2 text-[10px] font-medium rounded-xl bg-blue-600 text-white active:scale-95 disabled:opacity-60"
                    >
                      {confirming ? '写入中...' : '确认写入'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-[10px] text-gray-400 text-center mt-3">共 {tasks.length} 条任务</p>
    </div>
  );
}

// ─── Field cell ────────────────────────────────────────────────────

function FieldCell({ label, value, mono, span }: {
  label: string; value: string; mono?: boolean; span?: number;
}) {
  return (
    <div className={`flex flex-col gap-0.5 ${span === 2 ? 'col-span-2' : ''}`}>
      <span className="text-[10px] text-gray-400">{label}</span>
      <span className={`text-xs font-medium ${mono ? 'font-mono text-gray-700' : 'text-gray-800'}`}>
        {value}
      </span>
    </div>
  );
}
