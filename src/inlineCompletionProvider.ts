import * as vscode from 'vscode';
import { OllamaClient } from './ollamaClient';

export class InlineCompletionProvider implements vscode.InlineCompletionItemProvider {
    private completionCache = new Map<string, string>();

    constructor(private ollamaClient: OllamaClient) {}

    async provideInlineCompletionItems(
        document: vscode.TextDocument,
        position: vscode.Position,
        context: vscode.InlineCompletionContext,
        token: vscode.CancellationToken
    ): Promise<vscode.InlineCompletionItem[]> {
        
        const config = vscode.workspace.getConfiguration('localAI');
        if (!config.get('inlineCompletionEnabled', true)) {
            return [];
        }

        if (context.triggerKind === vscode.InlineCompletionTriggerKind.Automatic) {
            const line = document.lineAt(position);
            if (line.text.trim().length < 3) {
                return [];
            }
        }

        const prefix = this.getPrefix(document, position);
        const suffix = this.getSuffix(document, position);
        
        const cacheKey = `${prefix}_${suffix}`;
        if (this.completionCache.has(cacheKey)) {
            const cached = this.completionCache.get(cacheKey)!;
            return [new vscode.InlineCompletionItem(cached)];
        }

        try {
            const completion = await this.generateInlineCompletion(prefix, suffix, document, token);
            
            if (completion && !token.isCancellationRequested) {
                this.completionCache.set(cacheKey, completion);
                
                if (this.completionCache.size > 100) {
                    const firstKey = this.completionCache.keys().next().value;
                    this.completionCache.delete(firstKey);
                }

                return [new vscode.InlineCompletionItem(completion)];
            }
        } catch (error) {
            console.error('Inline completion error:', error);
        }

        return [];
    }

    private getPrefix(document: vscode.TextDocument, position: vscode.Position): string {
        const startLine = Math.max(0, position.line - 10);
        const startPos = new vscode.Position(startLine, 0);
        return document.getText(new vscode.Range(startPos, position));
    }

    private getSuffix(document: vscode.TextDocument, position: vscode.Position): string {
        const endLine = Math.min(document.lineCount - 1, position.line + 5);
        const endPos = new vscode.Position(endLine, document.lineAt(endLine).text.length);
        return document.getText(new vscode.Range(position, endPos));
    }

    private async generateInlineCompletion(
        prefix: string, 
        suffix: string, 
        document: vscode.TextDocument,
        token: vscode.CancellationToken
    ): Promise<string> {
        const language = document.languageId;
        
        const prompt = `Complete the following ${language} code. Return only the completion that should be inserted at the cursor:

<prefix>
${prefix}
</prefix>

<suffix>
${suffix}
</suffix>

Completion:`;

        const completion = await this.ollamaClient.generateCompletion(prompt);
        
        if (token.isCancellationRequested) {
            return '';
        }

        return this.cleanCompletion(completion);
    }

    private cleanCompletion(completion: string): string {
        let cleaned = completion
            .replace(/```[\w]*\n?/g, '')
            .replace(/^\s*\/\/.*$/gm, '')
            .trim();

        const lines = cleaned.split('\n');
        let result = '';
        let braceCount = 0;
        
        for (const line of lines) {
            result += line + '\n';
            braceCount += (line.match(/{/g) || []).length;
            braceCount -= (line.match(/}/g) || []).length;
            
            if (braceCount === 0 && line.trim() && 
                (line.indexOf(';') !== -1 || line.indexOf('}') !== -1 || line.indexOf('return') !== -1)) {
                break;
            }
            
            if (result.length > 200) {
                break;
            }
        }

        return result.trimEnd();
    }
}
