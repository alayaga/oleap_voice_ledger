/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface IndustryScenario {
  id: string;
  name: string;
  userType: string;
  painPoint: string;
  fields: Record<string, string>;
  dictationSample: string;
  outputPreview: Record<string, string>;
  highlight: string;
  category: string;
}

export interface LedgerItem {
  id: string;
  industryName: string;
  userType: string;
  fields: Record<string, string>;
  dictationText: string;
  timestamp: string;
  status: '已审核' | '待校验' | '有异常';
  audioDuration?: string; // e.g. "12秒"
}

export interface AdvantageItem {
  id: number;
  title: string;
  description: string;
  detail: string;
}

// 分拣任务
export type PickTaskStatus = 'pending' | 'in_progress' | 'completed' | 'exception';

export interface PickTask {
  id: string;
  taskNo: string;
  pickerId?: string;
  shelfCode: string;
  shelfLevel: string;
  boxNo: string;
  skuName: string;
  expectedQty: number;
  pickedQty: number;
  status: PickTaskStatus;
  remark: string;
}

// AI 草稿（前端展示用）
export interface AiDraftDisplay {
  draftId: string;
  matchedTaskId: string;
  confidence: number;
  transcriptText: string;
  proposedUpdate: Partial<PickTask>;
  confirmText: string;
  needsHumanConfirm: boolean;
  warnings?: string[];
}
