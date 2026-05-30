import { request } from './client';
import type { PickTaskData } from '../types/data-structure';

export interface TaskStats {
  total: number;
  pending: number;
  in_progress: number;
  completed: number;
}

/** Fetch all picking tasks, optionally filtered by status. */
export function fetchTasks(status?: string): Promise<PickTaskData[]> {
  const qs = status ? `?status=${status}` : '';
  return request<PickTaskData[]>('GET', `/tasks${qs}`);
}

/** Fetch task statistics. */
export function fetchTaskStats(): Promise<TaskStats> {
  return request<TaskStats>('GET', '/tasks/stats');
}

/** Update a single task. */
export function updateTaskApi(
  taskNo: string,
  update: Partial<PickTaskData>,
): Promise<PickTaskData> {
  return request<PickTaskData>('PUT', `/tasks/${taskNo}`, update, false);
}

/** Update a task's status only. */
export function patchTaskStatus(
  taskNo: string,
  status: string,
): Promise<PickTaskData> {
  return request<PickTaskData>('PATCH', `/tasks/${taskNo}/status`, { status }, false);
}
