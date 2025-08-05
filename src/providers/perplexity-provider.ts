// src/providers/perplexity-provider.ts
import { BaseProvider } from "./base-provider";
import { CompletionRequest, CompletionResponse } from "../models";

export class PerplexityProvider extends BaseProvider {
  name = "Perplexity";
  models = [
    "sonar-small-online",
    "sonar-medium-online",
    "sonar-pro",
    "llama-3.1-sonar-small-128k-online",
    "llama-3.1-sonar-large-128k-online",
  ];
  supportsStreaming = true;

  private readonly baseUrl = "https://api.perplexity.ai";

  protected async validateApiKey(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "sonar-small-online",
          messages: [{ role: "user", content: "test" }],
          max_tokens: 1,
        }),
      });
      return response.status !== 401;
    } catch {
      return false;
    }
  }

  async getCompletion(request: CompletionRequest): Promise<CompletionResponse> {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: request.model,
        messages: this.formatMessages(request),
        max_tokens: request.maxTokens || 500,
        temperature: request.temperature || 0.1,
        stream: false,
      }),
    });

    const data = await response.json();

    return {
      text: "",
      model: request.model,
    };
  }

  async *getStreamingCompletion(
    request: CompletionRequest
  ): AsyncIterable<CompletionResponse> {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: request.model,
        messages: this.formatMessages(request),
        max_tokens: request.maxTokens || 500,
        temperature: request.temperature || 0.1,
        stream: true,
      }),
    });

    const reader = response.body?.getReader();
    if (!reader) return;

    const decoder = new TextDecoder();
    let buffer = "";

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") return;

            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices[0]?.delta?.content;
              if (content) {
                yield {
                  text: content,
                  model: request.model,
                  isPartial: true,
                };
              }
            } catch (e) {
              // Skip malformed JSON
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }

  validateModel(model: string): boolean {
    return this.models.includes(model);
  }

  private formatMessages(request: CompletionRequest) {
    const messages = [
      {
        role: "system",
        content: `You are an expert code completion assistant. Complete the code naturally and correctly. 
                Context: ${request.language} programming language.
                Task: ${
                  request.type === "completion"
                    ? "Complete the code"
                    : "Rewrite/refactor the code"
                }`,
      },
      {
        role: "user",
        content: request.prompt,
      },
    ];

    return messages;
  }
}
