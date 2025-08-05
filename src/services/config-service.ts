// src/services/config-service.ts
import * as vscode from "vscode";

export class ConfigService {
  private readonly section = "multiAICopilot";

  getSelectedProvider(): string {
    return vscode.workspace
      .getConfiguration(this.section)
      .get("provider", "auto");
  }

  getSelectedModel(): string {
    const provider = this.getSelectedProvider();
    return vscode.workspace
      .getConfiguration(this.section)
      .get(`${provider}.model`, "");
  }

  getMaxTokens(): number {
    return vscode.workspace
      .getConfiguration(this.section)
      .get("maxTokens", 500);
  }

  getTemperature(): number {
    return vscode.workspace
      .getConfiguration(this.section)
      .get("temperature", 0.1);
  }

  useStreaming(): boolean {
    return vscode.workspace
      .getConfiguration(this.section)
      .get("useStreaming", true);
  }

  getApiKey(provider: string): string {
    return vscode.workspace
      .getConfiguration(this.section)
      .get(`${provider}.apiKey`, "");
  }

  async setApiKey(provider: string, apiKey: string): Promise<void> {
    await vscode.workspace
      .getConfiguration(this.section)
      .update(`${provider}.apiKey`, apiKey, vscode.ConfigurationTarget.Global);
  }
}
