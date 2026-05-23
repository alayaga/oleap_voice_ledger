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
