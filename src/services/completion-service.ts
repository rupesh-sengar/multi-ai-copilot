// src/services/completion-service.ts
import * as vscode from "vscode";
import { ProviderFactory } from "../providers/provider-factory";
import { CompletionRequest, CompletionResponse } from "../models";
import { ContextService } from "./context-service";
import { ConfigService } from "./config-service";

export class CompletionService implements vscode.InlineCompletionItemProvider {
  private providerFactory: ProviderFactory;
  private contextService: ContextService;
  private configService: ConfigService;

  constructor() {
    this.providerFactory = new ProviderFactory();
    this.contextService = new ContextService();
    this.configService = new ConfigService();
  }

  async provideInlineCompletionItems(
    document: vscode.TextDocument,
    position: vscode.Position,
    context: vscode.InlineCompletionContext,
    token: vscode.CancellationToken
  ): Promise<vscode.InlineCompletionItem[]> {
    try {
      const request = await this.buildCompletionRequest(document, position);
      const provider = this.getConfiguredProvider(request);

      if (!provider) {
        return [];
      }

      let completion: CompletionResponse;

      if (this.configService.useStreaming() && provider.supportsStreaming) {
        completion = await this.getStreamingCompletion(
          provider,
          request,
          token
        );
      } else {
        completion = await provider.getCompletion(request);
      }

      if (token.isCancellationRequested) {
        return [];
      }

      return this.formatCompletionItems(completion, document, position);
    } catch (error) {
      console.error("Completion error:", error);
      return [];
    }
  }

  private async buildCompletionRequest(
    document: vscode.TextDocument,
    position: vscode.Position
  ): Promise<CompletionRequest> {
    const context = this.contextService.getCodeContext(document, position);

    return {
      prompt: context.beforeCursor,
      type: "completion",
      language: document.languageId,
      context: {
        afterCursor: context.afterCursor,
        surroundingCode: context.surroundingCode,
        fileName: document.fileName,
      },
      model: this.configService.getSelectedModel(),
      maxTokens: this.configService.getMaxTokens(),
      temperature: this.configService.getTemperature(),
    };
  }

  private getConfiguredProvider(request: CompletionRequest) {
    const providerName = this.configService.getSelectedProvider();

    if (providerName === "auto") {
      return this.providerFactory.getOptimalProvider(request);
    }

    return this.providerFactory.getProvider(providerName);
  }

  private async getStreamingCompletion(
    provider: any,
    request: CompletionRequest,
    token: vscode.CancellationToken
  ): Promise<CompletionResponse> {
    let fullText = "";

    for await (const chunk of provider.getStreamingCompletion(request)) {
      if (token.isCancellationRequested) {
        break;
      }
      fullText += chunk.text;
    }

    return {
      text: fullText,
      model: request.model,
      isPartial: false,
    };
  }

  private formatCompletionItems(
    completion: CompletionResponse,
    document: vscode.TextDocument,
    position: vscode.Position
  ): vscode.InlineCompletionItem[] {
    const cleanedText = this.cleanCompletionText(completion.text);

    if (!cleanedText.trim()) {
      return [];
    }

    return [
      {
        insertText: cleanedText,
        range: new vscode.Range(position, position),
        command: {
          command: "multi-ai-copilot.logUsage",
          title: "Log Usage",
          arguments: [completion.model, completion.usage],
        },
      },
    ];
  }

  private cleanCompletionText(text: string): string {
    // Remove code blocks if present
    text = text.replace(/^``````$/, "");

    // Remove leading/trailing whitespace but preserve structure
    return text.replace(/^\s*\n/, "").replace(/\n\s*$/, "");
  }
}
