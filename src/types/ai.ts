/**
 * AI Chat types — Aliyun DashScope qwen-turbo API.
 * Request/response format mirrors OpenAI-compatible chat completion.
 */

export interface AiChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AiChatRequest {
  model: string;
  temperature: number;
  max_tokens: number;
  messages: AiChatMessage[];
}

export interface AiChatChoice {
  message: {
    role: 'assistant';
    content: string;
  };
  index: number;
  finish_reason: string;
}

export interface AiChatUsage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}

export interface AiChatResponse {
  choices: AiChatChoice[];
  usage: AiChatUsage;
  request_id: string;
}

/** A single modification extracted from the AI response for user confirmation. */
export interface AiModification {
  field: string;
  original: string;
  suggested: string;
}

/** Data displayed on the confirmation page. */
export interface AiConfirmData {
  displayText: string;
  modifications: AiModification[];
  hasModifications: boolean;
}
