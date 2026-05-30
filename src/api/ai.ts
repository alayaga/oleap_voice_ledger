import { request } from './client';
import { buildShelfDataString } from './warehouseStore';

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ChatResponse {
  choices: Array<{ message: { role: string; content: string } }>;
  model: string;
}

/**
 * Send message to AI via backend proxy.
 * The backend handles the LLM API call, keeping API keys server-side.
 */
export async function sendAiMessage(
  messages: ChatMessage[],
): Promise<ChatResponse> {
  return request<ChatResponse>('POST', '/ai/chat', {
    messages,
    temperature: 0.7,
    max_tokens: 500,
  });
}

/**
 * Build a system prompt that includes the live warehousing database context.
 */
export function buildLogisticsSystemPrompt(scenarioName?: string): string {
  const base = `你是黄鹂智声服务平台的AI助手小黄，专门服务${scenarioName ?? '仓储物流'}场景，回复简洁友好。`;

  const rules = `【重要规则】你只能基于以下货物信息回答，严禁编造数据库中不存在的信息。如果用户要求修改数据，请明确指出将什么字段从什么值修改为什么值，格式为：将「字段名」从「原值」修改为「新值」。如果用户询问的货物不在数据库中，请明确告知没有并推荐数据库中相近的货物。`;

  const shelfData = buildShelfDataString();

  return `${base}\n\n${rules}\n\n${shelfData}`;
}

/**
 * Parse AI response content to extract structured modifications.
 */
export function parseAiModifications(content: string): {
  displayText: string;
  modifications: Array<{ field: string; original: string; suggested: string }>;
  hasModifications: boolean;
} {
  const modifications: Array<{ field: string; original: string; suggested: string }> = [];

  const modPattern = /(?:将|把|修改)[「【"']?(.+?)[」】"']?(?:从|由)[「【"']?(.+?)[」】"']?(?:修改为|改为|改成|更新为)[「【"']?(.+?)[」】"']?/g;
  let match: RegExpExecArray | null;
  while ((match = modPattern.exec(content)) !== null) {
    modifications.push({
      field: match[1],
      original: match[2],
      suggested: match[3],
    });
  }

  return {
    displayText: content,
    modifications,
    hasModifications: modifications.length > 0,
  };
}
