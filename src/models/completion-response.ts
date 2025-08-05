// src/models/completion-response.ts
export interface CompletionResponse {
  text: string;
  model: string;
  usage?: TokenUsage;
  isPartial?: boolean;
  finishReason?: "stop" | "length" | "content_filter" | "function_call";
}

export interface TokenUsage {
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
}
