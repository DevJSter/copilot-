"use strict";
exports.__esModule = true;
exports.ReasoningPanel = void 0;
var vscode = require("vscode");
var ReasoningPanel = /** @class */ (function () {
    function ReasoningPanel(extensionUri) {
        this.extensionUri = extensionUri;
        this.steps = [];
    }
    ReasoningPanel.prototype.show = function () {
        var _this = this;
        if (this.panel) {
            this.panel.reveal();
            return;
        }
        this.panel = vscode.window.createWebviewPanel('aiReasoning', 'AI Agent Reasoning', vscode.ViewColumn.Beside, {
            enableScripts: true,
            retainContextWhenHidden: true
        });
        this.panel.onDidDispose(function () {
            _this.panel = undefined;
        });
        this.updateWebview();
    };
    ReasoningPanel.prototype.addStep = function (step, phase, reasoning, code) {
        this.steps.push({ step: step, phase: phase, reasoning: reasoning, code: code });
        this.updateWebview();
    };
    ReasoningPanel.prototype.clear = function () {
        this.steps = [];
        this.updateWebview();
    };
    ReasoningPanel.prototype.updateWebview = function () {
        if (!this.panel)
            return;
        this.panel.webview.html = this.getWebviewContent();
    };
    ReasoningPanel.prototype.getWebviewContent = function () {
        var _this = this;
        var stepsHtml = this.steps.map(function (step) { return "\n            <div class=\"reasoning-step\">\n                <div class=\"step-header\">\n                    <span class=\"step-number\">Step ".concat(step.step, "</span>\n                    <span class=\"step-phase\">").concat(step.phase, "</span>\n                </div>\n                <div class=\"step-content\">\n                    <div class=\"reasoning-text\">").concat(_this.formatText(step.reasoning), "</div>\n                    ").concat(step.code ? "\n                        <div class=\"code-section\">\n                            <div class=\"code-header\">Generated Code:</div>\n                            <pre><code>".concat(_this.escapeHtml(step.code), "</code></pre>\n                        </div>\n                    ") : '', "\n                </div>\n            </div>\n        "); }).join('');
        return "\n        <!DOCTYPE html>\n        <html>\n        <head>\n            <meta charset=\"UTF-8\">\n            <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n            <title>AI Agent Reasoning</title>\n            <style>\n                body {\n                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;\n                    padding: 20px;\n                    background-color: var(--vscode-editor-background);\n                    color: var(--vscode-editor-foreground);\n                    line-height: 1.6;\n                }\n\n                .reasoning-step {\n                    margin-bottom: 30px;\n                    border: 1px solid var(--vscode-panel-border);\n                    border-radius: 8px;\n                    overflow: hidden;\n                    animation: slideIn 0.3s ease-out;\n                }\n\n                @keyframes slideIn {\n                    from { opacity: 0; transform: translateY(20px); }\n                    to { opacity: 1; transform: translateY(0); }\n                }\n\n                .step-header {\n                    background-color: var(--vscode-panel-background);\n                    padding: 12px 16px;\n                    border-bottom: 1px solid var(--vscode-panel-border);\n                    display: flex;\n                    align-items: center;\n                    gap: 12px;\n                }\n\n                .step-number {\n                    background-color: var(--vscode-button-background);\n                    color: var(--vscode-button-foreground);\n                    padding: 4px 8px;\n                    border-radius: 12px;\n                    font-size: 12px;\n                    font-weight: bold;\n                }\n\n                .step-phase {\n                    font-weight: 600;\n                    color: var(--vscode-textLink-foreground);\n                }\n\n                .step-content {\n                    padding: 16px;\n                }\n\n                .reasoning-text {\n                    margin-bottom: 16px;\n                    white-space: pre-wrap;\n                }\n\n                .code-section {\n                    background-color: var(--vscode-textCodeBlock-background);\n                    border-radius: 6px;\n                    overflow: hidden;\n                }\n\n                .code-header {\n                    background-color: var(--vscode-panel-background);\n                    padding: 8px 12px;\n                    font-size: 12px;\n                    font-weight: 600;\n                    border-bottom: 1px solid var(--vscode-panel-border);\n                }\n\n                pre {\n                    margin: 0;\n                    padding: 16px;\n                    overflow-x: auto;\n                }\n\n                code {\n                    font-family: 'Courier New', monospace;\n                    font-size: 13px;\n                }\n\n                .thinking-indicator {\n                    display: flex;\n                    align-items: center;\n                    gap: 8px;\n                    color: var(--vscode-descriptionForeground);\n                    font-style: italic;\n                }\n\n                .spinner {\n                    width: 16px;\n                    height: 16px;\n                    border: 2px solid var(--vscode-panel-border);\n                    border-top: 2px solid var(--vscode-textLink-foreground);\n                    border-radius: 50%;\n                    animation: spin 1s linear infinite;\n                }\n\n                @keyframes spin {\n                    0% { transform: rotate(0deg); }\n                    100% { transform: rotate(360deg); }\n                }\n\n                .status-complete {\n                    color: var(--vscode-terminal-ansiGreen);\n                }\n\n                .status-in-progress {\n                    color: var(--vscode-terminal-ansiYellow);\n                }\n\n                h1 {\n                    color: var(--vscode-textLink-foreground);\n                    border-bottom: 2px solid var(--vscode-textLink-foreground);\n                    padding-bottom: 10px;\n                }\n            </style>\n        </head>\n        <body>\n            <h1>\uD83E\uDD16 AI Agent Reasoning Process</h1>\n            \n            ".concat(this.steps.length === 0 ? "\n                <div class=\"thinking-indicator\">\n                    <div class=\"spinner\"></div>\n                    <span>AI agent is thinking...</span>\n                </div>\n            " : '', "\n            \n            ").concat(stepsHtml, "\n            \n            ").concat(this.steps.length > 0 && !this.steps[this.steps.length - 1].phase.includes('Complete') ? "\n                <div class=\"thinking-indicator\">\n                    <div class=\"spinner\"></div>\n                    <span>Processing next step...</span>\n                </div>\n            " : '', "\n        </body>\n        </html>");
    };
    ReasoningPanel.prototype.formatText = function (text) {
        return this.escapeHtml(text)
            .replace(/\n/g, '<br>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>');
    };
    ReasoningPanel.prototype.escapeHtml = function (text) {
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    };
    return ReasoningPanel;
}());
exports.ReasoningPanel = ReasoningPanel;
