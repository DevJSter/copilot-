import * as vscode from 'vscode';

export class ReasoningPanel {
    private panel: vscode.WebviewPanel | undefined;
    private steps: Array<{step: number, phase: string, reasoning: string, code?: string}> = [];

    constructor(private extensionUri: vscode.Uri) {}

    public show() {
        if (this.panel) {
            this.panel.reveal();
            return;
        }

        this.panel = vscode.window.createWebviewPanel(
            'aiReasoning',
            'AI Agent Reasoning',
            vscode.ViewColumn.Beside,
            {
                enableScripts: true,
                retainContextWhenHidden: true
            }
        );

        this.panel.onDidDispose(() => {
            this.panel = undefined;
        });

        this.updateWebview();
    }

    public addStep(step: number, phase: string, reasoning: string, code?: string) {
        this.steps.push({ step, phase, reasoning, code });
        this.updateWebview();
    }

    public clear() {
        this.steps = [];
        this.updateWebview();
    }

    private updateWebview() {
        if (!this.panel) return;

        this.panel.webview.html = this.getWebviewContent();
    }

    private getWebviewContent(): string {
        const stepsHtml = this.steps.map(step => `
            <div class="reasoning-step">
                <div class="step-header">
                    <span class="step-number">Step ${step.step}</span>
                    <span class="step-phase">${step.phase}</span>
                </div>
                <div class="step-content">
                    <div class="reasoning-text">${this.formatText(step.reasoning)}</div>
                    ${step.code ? `
                        <div class="code-section">
                            <div class="code-header">Generated Code:</div>
                            <pre><code>${this.escapeHtml(step.code)}</code></pre>
                        </div>
                    ` : ''}
                </div>
            </div>
        `).join('');

        return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>AI Agent Reasoning</title>
            <style>
                body {
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    padding: 20px;
                    background-color: var(--vscode-editor-background);
                    color: var(--vscode-editor-foreground);
                    line-height: 1.6;
                }

                .reasoning-step {
                    margin-bottom: 30px;
                    border: 1px solid var(--vscode-panel-border);
                    border-radius: 8px;
                    overflow: hidden;
                    animation: slideIn 0.3s ease-out;
                }

                @keyframes slideIn {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }

                .step-header {
                    background-color: var(--vscode-panel-background);
                    padding: 12px 16px;
                    border-bottom: 1px solid var(--vscode-panel-border);
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }

                .step-number {
                    background-color: var(--vscode-button-background);
                    color: var(--vscode-button-foreground);
                    padding: 4px 8px;
                    border-radius: 12px;
                    font-size: 12px;
                    font-weight: bold;
                }

                .step-phase {
                    font-weight: 600;
                    color: var(--vscode-textLink-foreground);
                }

                .step-content {
                    padding: 16px;
                }

                .reasoning-text {
                    margin-bottom: 16px;
                    white-space: pre-wrap;
                }

                .code-section {
                    background-color: var(--vscode-textCodeBlock-background);
                    border-radius: 6px;
                    overflow: hidden;
                }

                .code-header {
                    background-color: var(--vscode-panel-background);
                    padding: 8px 12px;
                    font-size: 12px;
                    font-weight: 600;
                    border-bottom: 1px solid var(--vscode-panel-border);
                }

                pre {
                    margin: 0;
                    padding: 16px;
                    overflow-x: auto;
                }

                code {
                    font-family: 'Courier New', monospace;
                    font-size: 13px;
                }

                .thinking-indicator {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    color: var(--vscode-descriptionForeground);
                    font-style: italic;
                }

                .spinner {
                    width: 16px;
                    height: 16px;
                    border: 2px solid var(--vscode-panel-border);
                    border-top: 2px solid var(--vscode-textLink-foreground);
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                }

                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }

                .status-complete {
                    color: var(--vscode-terminal-ansiGreen);
                }

                .status-in-progress {
                    color: var(--vscode-terminal-ansiYellow);
                }

                h1 {
                    color: var(--vscode-textLink-foreground);
                    border-bottom: 2px solid var(--vscode-textLink-foreground);
                    padding-bottom: 10px;
                }
            </style>
        </head>
        <body>
            <h1>🤖 AI Agent Reasoning Process</h1>
            
            ${this.steps.length === 0 ? `
                <div class="thinking-indicator">
                    <div class="spinner"></div>
                    <span>AI agent is thinking...</span>
                </div>
            ` : ''}
            
            ${stepsHtml}
            
            ${this.steps.length > 0 && !this.steps[this.steps.length - 1].phase.includes('Complete') ? `
                <div class="thinking-indicator">
                    <div class="spinner"></div>
                    <span>Processing next step...</span>
                </div>
            ` : ''}
        </body>
        </html>`;
    }

    private formatText(text: string): string {
        return this.escapeHtml(text)
            .replace(/\n/g, '<br>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>');
    }

    private escapeHtml(text: string): string {
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }
}
