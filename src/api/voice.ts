import { request } from './client';
import type { VoiceRecord } from '../types/data-structure';

export async function uploadAudio(
  audioBlob: Blob,
  scenarioId?: number,
): Promise<VoiceRecord> {
  const formData = new FormData();
  formData.append('audio', audioBlob, 'recording.wav');
  if (scenarioId) {
    formData.append('scenario_id', String(scenarioId));
  }

  const token = localStorage.getItem('auth_access_token');
  const headers: Record<string, string> = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch('/api/voice/upload', {
    method: 'POST',
    headers,
    body: formData,
  });

  const json = await res.json() as { code: number; data?: VoiceRecord; message?: string };
  if (json.code !== 0) {
    throw new Error(json.message || '上传失败');
  }
  return json.data!;
}

export async function getTranscription(id: number): Promise<{
  id: number;
  status: string;
  transcription_text: string | null;
}> {
  return request('GET', `/voice/transcription/${id}`);
}

export async function getHistory(page = 1, pageSize = 20) {
  return request<{ items: unknown[]; total: number }>(
    'GET',
    `/voice/history?page=${page}&page_size=${pageSize}`,
  );
}
