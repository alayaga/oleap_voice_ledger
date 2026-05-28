// ==================== 仓库分拣任务 Data Structure ====================

// ─── 原始 JSON 数据 ────────────────────────────────────────────────

/** JSON 原始数据中一条分拣任务 */
export interface SorterTaskRaw {
  shelf_id: string;
  shelf_level: number;
  box_id: string;
  product: string;
  required_qty: number;
  status: string;
  remarks: string;
}

// ─── 分拣任务状态 ──────────────────────────────────────────────────

/** 分拣任务状态 */
export type PickTaskStatus = 'pending' | 'in_progress' | 'completed' | 'exception';

/** 中文状态 → 英文状态映射 */
export const STATUS_MAP: Record<string, PickTaskStatus> = {
  '未开始': 'pending',
  '进行中': 'in_progress',
  '已完成': 'completed',
  '异常': 'exception',
};

/** 状态展示配置 */
export const STATUS_LABEL: Record<PickTaskStatus, string> = {
  pending: '待分拣',
  in_progress: '进行中',
  completed: '已完成',
  exception: '有异常',
};

// ─── 分拣任务（前端展示） ──────────────────────────────────────────

/** 前端展示用的分拣任务 */
export interface PickTaskData {
  /** 任务编号（自动生成） */
  taskNo: string;
  /** 货架号 */
  shelfCode: string;
  /** 货架层号 */
  shelfLevel: string;
  /** 箱号 */
  boxNo: string;
  /** 商品名称 */
  skuName: string;
  /** 应拣数量 */
  expectedQty: number;
  /** 当前完成状态 */
  status: PickTaskStatus;
  /** 备注 */
  remark: string;
}

/** 将原始 JSON 数据转换为前端展示数据 */
export function mapRawToTask(raw: SorterTaskRaw, index: number): PickTaskData {
  const prefix = 'PICK';
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  return {
    taskNo: `${prefix}-${date}${String(index + 1).padStart(3, '0')}`,
    shelfCode: raw.shelf_id,
    shelfLevel: String(raw.shelf_level),
    boxNo: raw.box_id,
    skuName: raw.product,
    expectedQty: raw.required_qty,
    status: STATUS_MAP[raw.status] ?? 'pending',
    remark: raw.remarks,
  };
}

// ─── 任务列表 API ──────────────────────────────────────────────────

export interface PickTaskListResponse {
  tasks: PickTaskData[];
  total?: number;
}

// ─── 语音 / 转写 API ───────────────────────────────────────────────

export interface VoiceUploadResponse {
  id: number;
  status: string;
  audio_url?: string;
}

export interface TranscriptionResponse {
  id: number;
  status: string;
  transcription_text: string | null;
  error_message: string | null;
}

export interface ParseResponse {
  extracted_fields: Record<string, string | null>;
}

// ─── 语音记录 ──────────────────────────────────────────────────────

export interface VoiceRecord {
  id: number;
  user_id: number;
  scenario_id: number;
  audio_url: string;
  audio_duration: number | null;
  transcription_text: string | null;
  extracted_fields: Record<string, string | null> | null;
  status: 'processing' | 'done' | 'error';
  error_message: string | null;
  created_at: string;
}

export interface VoiceRecordWithScenario extends VoiceRecord {
  scenario_name: string;
  scenario_slug: string;
}

// ─── 员工信息 ──────────────────────────────────────────────────────

export interface StaffInfo {
  name: string;
  worker_id: string;
  password: string;
}

// ─── AI 草稿 API ───────────────────────────────────────────────────

export interface AiProposedUpdate {
  pickedQty?: number;
  status?: PickTaskStatus;
  remark?: string;
  shelfCode?: string;
  shelfLevel?: string;
  boxNo?: string;
  skuName?: string;
  expectedQty?: number;
}

export interface AiDraftResponse {
  draftId: string;
  matchedTaskId: string;
  confidence: number;
  transcriptText: string;
  proposedUpdate: AiProposedUpdate;
  confirmText: string;
  needsHumanConfirm: boolean;
  warnings?: string[];
}

export interface ConfirmDraftResponse {
  taskId: string;
  status: string;
  updatedAt: string;
}
