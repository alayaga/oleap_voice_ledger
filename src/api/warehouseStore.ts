import { request } from './client';
import type { PickTaskData, PickTaskStatus } from '../types/data-structure';
import { fetchTasks, updateTaskApi, patchTaskStatus } from './tasks';

// ─── AI Draft types (mirrors backend AiDraft) ───

export interface AiDraft {
  id: number;
  picker_id: string;
  matched_task_id: number | null;
  intent: string;
  transcript_text: string;
  extracted_json: string;
  proposed_update_json: string;
  warnings_json: string;
  model: string;
  confidence: number;
  status: 'pending_confirm' | 'confirmed' | 'rejected';
  confirm_text: string;
  created_at: string;
  confirmed_at: string | null;
}

export interface AiDraftConfirmResult {
  task: PickTaskData;
  draft: AiDraft;
  auditLog: { id: number; source: string; before_json: string; after_json: string; created_at: string };
}

// ─── AI Draft API ───

export async function createAiDraft(transcriptText: string, pickerId = 'default'): Promise<AiDraft> {
  return request<AiDraft>('POST', '/tasks/ai-drafts', { transcript_text: transcriptText, picker_id: pickerId });
}

export async function confirmAiDraft(draftId: number, finalUpdate: Record<string, unknown>, operatorId = 'default'): Promise<AiDraftConfirmResult> {
  return request<AiDraftConfirmResult>('POST', `/tasks/ai-drafts/${draftId}/confirm`, { operator_id: operatorId, final_update: finalUpdate });
}

export async function rejectAiDraft(draftId: number): Promise<AiDraft> {
  return request<AiDraft>('POST', `/tasks/ai-drafts/${draftId}/reject`, {});
}

// ─── Reactive task store (API-backed) ─────────────────────────────

let tasks: PickTaskData[] = [];
let initialized = false;
let initPromise: Promise<void> | null = null;

type Listener = () => void;
const listeners = new Set<Listener>();

/** Get a snapshot of the current task list. */
export function getTasks(): readonly PickTaskData[] {
  return tasks;
}

/** Subscribe to task list changes. Returns an unsubscribe function. */
export function subscribe(fn: Listener): () => void {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

function notify(): void {
  listeners.forEach(fn => fn());
}

/** Initialize the store by fetching tasks from the backend API. Safe to call multiple times. */
export async function initStore(): Promise<void> {
  if (initialized) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      tasks = await fetchTasks();
      initialized = true;
      notify();
    } catch (err) {
      console.warn('[warehouseStore] Failed to fetch tasks from backend, using empty list:', err);
      initialized = true; // Mark as initialized even on failure
    }
  })();

  return initPromise;
}

/** Update a single task via API, then update local state. */
export async function updateTask(
  taskNo: string,
  update: Partial<PickTaskData>,
): Promise<PickTaskData | null> {
  try {
    const updated = await updateTaskApi(taskNo, update);
    tasks = tasks.map(t => t.taskNo === taskNo ? updated : t);
    notify();
    return updated;
  } catch (err) {
    console.error('[warehouseStore] updateTask failed:', err);
    return null;
  }
}

/** Update a task's status via API. */
export async function updateTaskStatus(
  taskNo: string,
  status: PickTaskStatus,
): Promise<void> {
  try {
    const updated = await patchTaskStatus(taskNo, status);
    tasks = tasks.map(t => t.taskNo === taskNo ? updated : t);
    notify();
  } catch (err) {
    console.error('[warehouseStore] updateTaskStatus failed:', err);
  }
}

/** Generate the shelf database string for the AI system prompt. */
export function buildShelfDataString(): string {
  if (tasks.length === 0) return '（货架数据库为空）';
  const lines = tasks.map(t => {
    const parts: string[] = [];
    parts.push(`编号：${t.taskNo}`);
    parts.push(`商品名称：${t.skuName}`);
    parts.push(`货架号：${t.shelfCode}`);
    parts.push(`货架层号：${t.shelfLevel}层`);
    parts.push(`箱号：${t.boxNo}`);
    parts.push(`应拣数量：${t.expectedQty}件`);
    if (t.remark) parts.push(`备注：${t.remark}`);
    return `- ${parts.join(' | ')}`;
  });
  return `当前黄鹂智声平台完整货架信息（共${tasks.length}条记录）：\n${lines.join('\n')}`;
}

/**
 * Match an AI modification to the most likely task in the list.
 */
export function matchModificationToTask(
  field: string,
  originalValue: string,
): PickTaskData | null {
  const fieldMap: Record<string, keyof PickTaskData> = {
    '商品名称': 'skuName',
    '货物名称': 'skuName',
    '货架号': 'shelfCode',
    '货架层号': 'shelfLevel',
    '箱号': 'boxNo',
    '应拣数量': 'expectedQty',
    '数量': 'expectedQty',
    '备注': 'remark',
  };

  const key = fieldMap[field];
  if (!key) return null;

  let found = tasks.find(t => String(t[key]) === originalValue);
  if (found) return found;

  if (key === 'expectedQty') {
    const qty = parseInt(originalValue, 10);
    if (!isNaN(qty)) {
      found = tasks.find(t => t.expectedQty === qty);
      if (found) return found;
    }
  }

  found = tasks.find(t => {
    const val = String(t[key]);
    return val.includes(originalValue) || originalValue.includes(val);
  });

  return found ?? null;
}

/**
 * Apply AI-confirmed modifications to the task list via the backend API.
 * Returns the list of updated taskNos.
 */
export async function applyModifications(
  modifications: Array<{ field: string; original: string; suggested: string }>,
): Promise<string[]> {
  const updated: string[] = [];

  const fieldMap: Record<string, keyof PickTaskData> = {
    '商品名称': 'skuName',
    '货物名称': 'skuName',
    '货架号': 'shelfCode',
    '货架层号': 'shelfLevel',
    '箱号': 'boxNo',
    '应拣数量': 'expectedQty',
    '数量': 'expectedQty',
    '备注': 'remark',
  };

  for (const mod of modifications) {
    const task = matchModificationToTask(mod.field, mod.original);
    if (!task) continue;

    const key = fieldMap[mod.field];
    if (!key) continue;

    const value =
      key === 'expectedQty'
        ? parseInt(mod.suggested, 10) || 0
        : mod.suggested;

    const result = await updateTask(task.taskNo, { [key]: value } as Partial<PickTaskData>);
    if (result) updated.push(task.taskNo);
  }

  return updated;
}
