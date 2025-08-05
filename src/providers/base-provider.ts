import { CompletionRequest, CompletionResponse } from "../models";

// src/providers/base-provider.ts
export interface AIProvider {
  name: string;
  models: string[];
  supportsStreaming: boolean;

  authenticate(apiKey: string): Promise<boolean>;
  getCompletion(request: CompletionRequest): Promise<CompletionResponse>;
  getStreamingCompletion(
    request: CompletionRequest
  ): AsyncIterable<CompletionResponse>;
  validateModel(model: string): boolean;
}

export abstract class BaseProvider implements AIProvider {
  abstract name: string;
  abstract models: string[];
  abstract supportsStreaming: boolean;
  protected apiKey: string = "";

  async authenticate(apiKey: string): Promise<boolean> {
    this.apiKey = apiKey;
    return this.validateApiKey();
  }

  protected abstract validateApiKey(): Promise<boolean>;
  abstract getCompletion(
    request: CompletionRequest
  ): Promise<CompletionResponse>;
  abstract getStreamingCompletion(
    request: CompletionRequest
  ): AsyncIterable<CompletionResponse>;
  abstract validateModel(model: string): boolean;
}
