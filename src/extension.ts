// src/extension.ts
import * as vscode from "vscode";
import { CompletionService } from "./services/completion-service";
import { ConfigService } from "./services/config-service";
import { ProviderFactory } from "./providers/provider-factory";

let completionService: CompletionService;

export function activate(context: vscode.ExtensionContext) {
  completionService = new CompletionService();
  const configService = new ConfigService();
  const providerFactory = new ProviderFactory();

  // Register inline completion provider
  const completionProvider =
    vscode.languages.registerInlineCompletionItemProvider(
      { pattern: "**" },
      completionService
    );

  // Register commands
  const selectProvider = vscode.commands.registerCommand(
    "multi-ai-copilot.selectProvider",
    async () => {
      const providers = [
        "auto",
        ...providerFactory.getAllProviders().map((p) => p.name.toLowerCase()),
      ];
      const selected = await vscode.window.showQuickPick(providers, {
        placeHolder: "Select AI provider",
      });

      if (selected) {
        await vscode.workspace
          .getConfiguration("multiAICopilot")
          .update("provider", selected, vscode.ConfigurationTarget.Global);
        vscode.window.showInformationMessage(
          `Switched to ${selected} provider`
        );
      }
    }
  );

  const configureKeys = vscode.commands.registerCommand(
    "multi-ai-copilot.configureApiKeys",
    async () => {
      const provider = await vscode.window.showQuickPick(
        ["perplexity", "claude"],
        {
          placeHolder: "Select provider to configure",
        }
      );

      if (provider) {
        const apiKey = await vscode.window.showInputBox({
          prompt: `Enter ${provider} API key`,
          password: true,
        });

        if (apiKey) {
          await configService.setApiKey(provider, apiKey);
          vscode.window.showInformationMessage(
            `${provider} API key configured`
          );
        }
      }
    }
  );

  context.subscriptions.push(completionProvider, selectProvider, configureKeys);

  // Initialize providers with API keys
  initializeProviders(providerFactory, configService);
}

async function initializeProviders(
  factory: ProviderFactory,
  config: ConfigService
) {
  for (const provider of factory.getAllProviders()) {
    const apiKey = config.getApiKey(provider.name.toLowerCase());
    if (apiKey) {
      await provider.authenticate(apiKey);
    }
  }
}

export function deactivate() {}
