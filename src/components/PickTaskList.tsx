import { useState, useMemo, useEffect, useRef } from 'react';
import rawTasks from '../../../oleap_warehouse_voice_sorter/db_module/json_data/sorter_tasks.json';
import type { SorterTaskRaw } from '../types/data-structure';
import {
  mapRawToTask,
  STATUS_LABEL,
  type PickTaskData,
  type PickTaskStatus,
  type AiDraftResponse,
} from '../types/data-structure';

// ─── Import raw JSON & map ────────────────────────────────────────

const ALL_TASKS: PickTaskData[] = (rawTasks as SorterTaskRaw[]).map((raw, i) => mapRawToTask(raw, i));

// ─── Status style config ──────────────────────────────────────────

const STATUS_STYLE: Record<PickTaskStatus, string> = {
  pending: 'bg-gray-100 text-gray-600',
  in_progress: 'bg-orange-100 text-orange-600',
  completed: 'bg-green-100 text-green-600',
  exception: 'bg-red-100 text-red-600',
};

const STATUS_DOT: Record<PickTaskStatus, string> = {
  pending: 'bg-gray-400',
  in_progress: 'bg-orange-500',
  completed: 'bg-green-500',
  exception: 'bg-red-500',
};

// ─── Props ────────────────────────────────────────────────────────

interface Props {
  scenarioId?: string;
  aiDraft?: AiDraftResponse | null;
  onConfirmDraft?: (taskNo: string, update: Partial<PickTaskData>) => void;
}

// ─── Component ────────────────────────────────────────────────────

export default function PickTaskList({ scenarioId: _scenarioId, aiDraft, onConfirmDraft }: Props) {
  const [tasks, setTasks] = useState<PickTaskData[]>(ALL_TASKS);
  const prevDraftRef = useRef<string | null>(null);

  // Auto-apply AI draft changes when draft comes from modal confirmation
  useEffect(() => {
    if (!aiDraft?.matchedTaskId) return;
    if (aiDraft.draftId === prevDraftRef.current) return;
    prevDraftRef.current = aiDraft.draftId;

    const update = aiDraft.proposedUpdate;
    setTasks(prev =>
      prev.map(t =>
        t.taskNo === aiDraft.matchedTaskId
          ? {
              ...t,
              status: (update.status as PickTaskStatus) || t.status,
              remark: update.remark || t.remark,
            }
          : t,
      ),
    );
    onConfirmDraft?.(aiDraft.matchedTaskId, update as Partial<PickTaskData>);
  }, [aiDraft, onConfirmDraft]);

  const startTask = (taskNo: string) => {
    setTasks(prev =>
      prev.map(t =>
        t.taskNo === taskNo && t.status === 'pending'
          ? { ...t, status: 'in_progress' as PickTaskStatus }
          : t,
      ),
    );
  };

  const completeTask = (taskNo: string) => {
    setTasks(prev =>
      prev.map(t =>
        t.taskNo === taskNo
          ? { ...t, status: 'completed' as PickTaskStatus, remark: t.remark || '语音确认已完成' }
          : t,
      ),
    );
  };

  const pendingCount = useMemo(
    () => tasks.filter(t => t.status === 'pending' || t.status === 'in_progress').length,
    [tasks],
  );
  const completedCount = useMemo(
    () => tasks.filter(t => t.status === 'completed').length,
    [tasks],
  );

  const aiChangedFields = useMemo(() => {
    if (!aiDraft?.proposedUpdate) return new Set<string>();
    const keys = Object.keys(aiDraft.proposedUpdate).filter(
      k => aiDraft.proposedUpdate[k as keyof typeof aiDraft.proposedUpdate] !== undefined,
    );
    return new Set(keys);
  }, [aiDraft]);

  const isAiField = (taskNo: string, key: string) =>
    aiDraft?.matchedTaskId === taskNo && aiChangedFields.has(key);

  return (
    <div className="pt-4 pb-4">
      {/* Summary bar */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-800">
          分拣任务列表
        </h3>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-gray-400">
            待处理 <span className="text-orange-500 font-semibold">{pendingCount}</span>
          </span>
          <span className="text-[10px] text-gray-400">
            已完成 <span className="text-green-500 font-semibold">{completedCount}</span>
          </span>
        </div>
      </div>

      {/* AI Draft notification */}
      {aiDraft && aiDraft.matchedTaskId && (
        <div className="mb-3 rounded-xl p-2.5 bg-green-50 border border-green-200 text-xs flex items-center gap-2">
          <span className="text-green-500">✓</span>
          <span className="text-green-700 font-medium">AI 草稿已应用</span>
          <span className="text-green-500/60">—</span>
          <span className="text-green-600 truncate">{aiDraft.confirmText}</span>
        </div>
      )}

      {/* Card list */}
      <div className="flex flex-col gap-2.5">
        {tasks.map((task, idx) => {
          const isDraftMatched = aiDraft?.matchedTaskId === task.taskNo;
          const isDone = task.status === 'completed';

          return (
            <div
              key={task.taskNo}
              className={`bg-white rounded-2xl shadow-sm border transition-all ${
                isDraftMatched
                  ? 'border-yellow-300 ring-1 ring-yellow-200'
                  : 'border-gray-100'
              } ${isDone ? 'opacity-65' : ''}`}
            >
              {/* ── Card header: taskNo + status + action ── */}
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
                  {task.status === 'pending' && (
                    <button
                      onClick={() => startTask(task.taskNo)}
                      className="text-[10px] px-2.5 py-1 rounded-lg bg-blue-600 text-white font-medium active:scale-95 transition-all"
                    >
                      开始
                    </button>
                  )}
                  {task.status === 'in_progress' && (
                    <button
                      onClick={() => completeTask(task.taskNo)}
                      className="text-[10px] px-2.5 py-1 rounded-lg bg-green-500 text-white font-medium active:scale-95 transition-all"
                    >
                      完成
                    </button>
                  )}
                  {task.status === 'completed' && (
                    <span className="text-[10px] text-green-600 font-medium">✓</span>
                  )}
                  {task.status === 'exception' && (
                    <span className="text-[10px] text-red-500 font-medium">⚠</span>
                  )}
                </div>
              </div>

              {/* ── Card body: field grid ── */}
              <div className="px-3.5 pb-3">
                <div className="bg-gray-50 rounded-xl p-3 grid grid-cols-2 gap-x-3 gap-y-2">
                  <Field label="货架号" value={task.shelfCode}
                    ai={isAiField(task.taskNo, 'shelfCode')} />
                  <Field label="货架层号" value={`${task.shelfLevel}层`}
                    ai={isAiField(task.taskNo, 'shelfLevel')} />
                  <Field label="箱号" value={task.boxNo}
                    ai={isAiField(task.taskNo, 'boxNo')} mono />
                  <Field label="应拣数量" value={`${task.expectedQty} 件`}
                    ai={isAiField(task.taskNo, 'expectedQty')} />
                  <Field label="商品名称" value={task.skuName} span={2}
                    ai={isAiField(task.taskNo, 'skuName')} />
                </div>

                {/* Remark */}
                {task.remark && (
                  <div className={`mt-2 rounded-lg px-2.5 py-1.5 text-[10px] ${
                    isAiField(task.taskNo, 'remark')
                      ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-100'
                  }`}>
                    <span className="font-medium mr-1">备注：</span>
                    {task.remark}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Hint */}
      <p className="text-[10px] text-gray-400 text-center mt-3">
        共 {tasks.length} 条任务
      </p>
    </div>
  );
}

// ─── Field display ─────────────────────────────────────────────────

function Field({
  label,
  value,
  ai,
  mono,
  span,
}: {
  label: string;
  value: string;
  ai?: boolean;
  mono?: boolean;
  span?: number;
}) {
  return (
    <div className={`flex flex-col gap-0.5 ${span === 2 ? 'col-span-2' : ''}`}>
      <span className="text-[10px] text-gray-400">{label}</span>
      <span className={`text-xs font-medium ${
        ai
          ? 'bg-yellow-200 text-yellow-800 rounded px-1.5 py-0.5 -mx-1.5'
          : mono
            ? 'font-mono text-gray-700'
            : 'text-gray-800'
      }`}>
        {ai && <span className="text-[9px] text-yellow-600 bg-yellow-300/50 rounded px-0.5 mr-1">AI</span>}
        {value}
      </span>
    </div>
  );
}
