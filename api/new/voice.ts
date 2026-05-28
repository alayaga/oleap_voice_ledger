// ==================== Voice / Audio API ====================
// 复用 oleap-uniapp-demo 的上传逻辑，适配 React Web 环境
// 对应后端 oleap_voice_signin: /api/voice/*

import { request } from '../../src/api/client';
import type {
  VoiceUploadResponse,
  TranscriptionResponse,
  ParseResponse,
  VoiceRecordWithScenario,
} from '../../src/types/data-structure';

const VOICE_BASE = '/voice';

// ─── 音频上传 ──────────────────────────────────────────────────────

/** 上传音频文件（对应 uniapp-demo 的 uploadAudio） */
export async function uploadAudio(
  file: File,
  scenarioId?: number,
): Promise<VoiceUploadResponse> {
  const formData = new FormData();
  formData.append('audio', file);
  if (scenarioId !== undefined) {
    formData.append('scenario_id', String(scenarioId));
  }

  const token = localStorage.getItem('auth_access_token');
  const headers: Record<string, string> = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`/api${VOICE_BASE}/upload`, {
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

// ─── 转录查询（轮询） ──────────────────────────────────────────────

/** 查询转录结果 */
export function getTranscription(id: number): Promise<TranscriptionResponse> {
  return request<TranscriptionResponse>('GET', `${VOICE_BASE}/transcription/${id}`);
}

// ─── AI 解析 ───────────────────────────────────────────────────────

/** AI 解析口述文本为结构化字段 */
export function parseFields(
  text: string,
  scenarioId: number,
): Promise<ParseResponse> {
  return request<ParseResponse>('POST', `${VOICE_BASE}/parse`, {
    text,
    scenario_id: scenarioId,
  });
}

// ─── 保存台账 ──────────────────────────────────────────────────────

/** 确认并保存结构化结果到台账 */
export function saveLedger(
  voiceRecordId: number,
  confirmedFields: Record<string, string | null>,
): Promise<VoiceRecordWithScenario> {
  return request<VoiceRecordWithScenario>('POST', `${VOICE_BASE}/save`, {
    voice_record_id: voiceRecordId,
    confirmed_fields: confirmedFields,
  });
}

// ─── 历史记录 ──────────────────────────────────────────────────────

/** 查询语音历史记录 */
export function getHistory(
  page = 1,
  pageSize = 20,
): Promise<{ items: VoiceRecordWithScenario[]; total: number }> {
  return request('GET', `${VOICE_BASE}/history?page=${page}&page_size=${pageSize}`);
}

// ─── 删除 ──────────────────────────────────────────────────────────

/** 删除某条语音记录 */
export function deleteRecord(id: number): Promise<null> {
  return request<null>('DELETE', `${VOICE_BASE}/${id}`);
}
