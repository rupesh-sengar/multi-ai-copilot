// src/models/completion-request.ts
export interface CompletionRequest {
  prompt: string;
  type: "completion" | "rewrite";
  language: string;
  context?: {
    beforeCursor?: string;
    afterCursor?: string;
    surroundingCode?: string;
    fileName?: string;
  };
  model: string;
  maxTokens?: number;
  temperature?: number;
}
