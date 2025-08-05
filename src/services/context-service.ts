// src/services/context-service.ts
import * as vscode from "vscode";

export interface CodeContext {
  beforeCursor: string;
  afterCursor: string;
  surroundingCode: string;
  currentLine: string;
  indentation: string;
}

export class ContextService {
  getCodeContext(
    document: vscode.TextDocument,
    position: vscode.Position
  ): CodeContext {
    const currentLine = document.lineAt(position.line);
    const beforeCursor = document.getText(
      new vscode.Range(
        Math.max(0, position.line - 10),
        0,
        position.line,
        position.character
      )
    );

    const afterCursor = document.getText(
      new vscode.Range(
        position.line,
        position.character,
        Math.min(document.lineCount - 1, position.line + 5),
        0
      )
    );

    const surroundingCode = document.getText(
      new vscode.Range(
        Math.max(0, position.line - 20),
        0,
        Math.min(document.lineCount - 1, position.line + 10),
        0
      )
    );

    return {
      beforeCursor,
      afterCursor,
      surroundingCode,
      currentLine: currentLine.text,
      indentation: this.getIndentation(currentLine.text),
    };
  }

  private getIndentation(line: string): string {
    const match = line.match(/^(\s*)/);
    return match ? match[1] : "";
  }
}
