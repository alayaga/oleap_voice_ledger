// ==================== Pick Task API ====================
// 仓库分拣任务相关接口
// 对应后端: /api/pick/*

import { request } from '../../src/api/client';
import type {
  PickTaskData,
  PickTaskListResponse,
  VoiceUploadResponse,
  AiDraftResponse,
  ConfirmDraftResponse,
} from '../../src/types/data-structure';

const PICK_BASE = '/pick';

// ─── 任务列表 ──────────────────────────────────────────────────────

/** 获取分拣员的任务列表 */
export async function getPickTasks(pickerId: string): Promise<PickTaskData[]> {
  const data = await request<PickTaskListResponse>('GET', `${PICK_BASE}/tasks?pickerId=${encodeURIComponent(pickerId)}`);
  return data.tasks;
}

// ─── 语音上传 ──────────────────────────────────────────────────────

/** 上传分拣语音（复用 uniapp-demo 的 multipart 上传模式） */
export async function uploadPickVoice(
  audioFile: File,
  pickerId: string,
  deviceId?: string,
): Promise<VoiceUploadResponse> {
  const formData = new FormData();
  formData.append('audio', audioFile);
  formData.append('pickerId', pickerId);
  if (deviceId) {
    formData.append('deviceId', deviceId);
  }

  const token = localStorage.getItem('auth_access_token');
  const headers: Record<string, string> = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`/api${PICK_BASE}/voice/upload`, {
    method: 'POST',
    headers,
    body: formData,
  });

  const json = await res.json();
  if (json.code !== 0) {
    throw new Error(json.message || '上传失败');
  }
  return json.data as VoiceUploadResponse;
}

// ─── AI 草稿 ───────────────────────────────────────────────────────

/** 根据语音记录生成 AI 草稿 */
export function generateAiDraft(
  pickerId: string,
  voiceRecordId: string,
): Promise<AiDraftResponse> {
  return request<AiDraftResponse>('POST', `${PICK_BASE}/ai-drafts`, {
    pickerId,
    voiceRecordId,
  });
}

// ─── 确认草稿 ──────────────────────────────────────────────────────

/** 确认 AI 草稿并写入数据库 */
export function confirmDraft(
  draftId: string,
  operatorId: string,
  finalUpdate: Partial<PickTaskData>,
): Promise<ConfirmDraftResponse> {
  return request<ConfirmDraftResponse>('POST', `${PICK_BASE}/ai-drafts/${draftId}/confirm`, {
    operatorId,
    finalUpdate,
  });
}

// ─── 驳回草稿 ──────────────────────────────────────────────────────

/** 驳回 AI 草稿 */
export function rejectDraft(
  draftId: string,
  operatorId: string,
  reason?: string,
): Promise<null> {
  return request<null>('POST', `${PICK_BASE}/ai-drafts/${draftId}/reject`, {
    operatorId,
    reason,
  });
}
