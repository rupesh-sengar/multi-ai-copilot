// src/providers/provider-factory.ts
import { BaseProvider } from "./base-provider";
import { PerplexityProvider } from "./perplexity-provider";
import { CompletionRequest } from "../models";

export class ProviderFactory {
  private providers: Map<string, BaseProvider> = new Map();

  constructor() {
    this.registerProvider(new PerplexityProvider());
  }

  private registerProvider(provider: BaseProvider): void {
    this.providers.set(provider.name.toLowerCase(), provider);
  }

  getProvider(name: string): BaseProvider | undefined {
    return this.providers.get(name.toLowerCase());
  }

  getAllProviders(): BaseProvider[] {
    return Array.from(this.providers.values());
  }

  // Smart routing based on request characteristics
  getOptimalProvider(request: CompletionRequest): BaseProvider {
    // Route based on task type and language
    if (request.type === "completion" && this.isWebLanguage(request.language)) {
      return this.getProvider("perplexity") || this.getProvider("claude")!;
    }

    if (request.type === "rewrite" || this.isComplexTask(request)) {
      return this.getProvider("claude") || this.getProvider("perplexity")!;
    }

    // Default fallback
    return this.getProvider("perplexity") || this.getProvider("claude")!;
  }

  private isWebLanguage(language: string): boolean {
    return ["javascript", "typescript", "html", "css", "jsx", "tsx"].includes(
      language.toLowerCase()
    );
  }

  private isComplexTask(request: CompletionRequest): boolean {
    const complexKeywords = [
      "refactor",
      "optimize",
      "redesign",
      "architecture",
      "pattern",
    ];
    return complexKeywords.some((keyword) =>
      request.prompt.toLowerCase().includes(keyword)
    );
  }
}
