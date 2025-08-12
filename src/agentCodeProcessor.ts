import * as vscode from 'vscode';
import { OllamaClient } from './ollamaClient';
import { ReasoningPanel } from './reasoningPanel';

export interface ReasoningStep {
    step: number;
    phase: string;
    reasoning: string;
    code?: string;
    issues?: string[];
    improvements?: string[];
}

export class AgentCodeProcessor {
    constructor(
        private ollamaClient: OllamaClient,
        private reasoningPanel: ReasoningPanel
    ) {}

    async generateCodeWithReasoning(editor: vscode.TextEditor, prompt: string) {
        const language = editor.document.languageId;
        const position = editor.selection.active;
        const context = this.getContextFromEditor(editor, position);

        this.reasoningPanel.show();
        this.reasoningPanel.clear();
        this.reasoningPanel.addStep(0, "Planning", "Starting agent reasoning process...");

        const config = vscode.workspace.getConfiguration('localAI');
        const iterations = config.get('reasoningIterations', 5);

        let currentCode = '';
        let reasoning: ReasoningStep[] = [];

        // Step 1: Initial Analysis and Planning
        await this.performInitialAnalysis(prompt, language, context, reasoning);

        // Step 2: Generate initial code
        currentCode = await this.generateInitialCode(prompt, language, context, reasoning);

        // Step 3: Iterative improvement
        for (let i = 0; i < iterations; i++) {
            currentCode = await this.improveCode(currentCode, prompt, language, i + 1, reasoning);
        }

        // Step 4: Final validation
        await this.performFinalValidation(currentCode, prompt, language, reasoning);

        // Insert the final code
        await editor.edit(editBuilder => {
            editBuilder.insert(position, currentCode);
        });

        this.reasoningPanel.addStep(
            reasoning.length + 1, 
            "Complete", 
            "Code generation completed with agent reasoning!"
        );
    }

    private async performInitialAnalysis(
        prompt: string, 
        language: string, 
        context: string,
        reasoning: ReasoningStep[]
    ): Promise<void> {
        const analysisPrompt = `You are an expert software engineer analyzing a coding request. Break down this request and plan your approach:

Request: "${prompt}"
Language: ${language}
Context: ${context}

Analyze:
1. What exactly is being asked?
2. What are the key requirements?
3. What potential challenges or edge cases should be considered?
4. What's the best approach to implement this?
5. What coding patterns or best practices should be applied?

Provide a structured analysis:`;

        const analysis = await this.ollamaClient.generateCompletion(analysisPrompt, undefined, true);
        
        const step: ReasoningStep = {
            step: 1,
            phase: "Analysis",
            reasoning: analysis
        };
        
        reasoning.push(step);
        this.reasoningPanel.addStep(1, "Analysis", analysis);
    }

    private async generateInitialCode(
        prompt: string, 
        language: string, 
        context: string,
        reasoning: ReasoningStep[]
    ): Promise<string> {
        const codePrompt = `Based on the analysis, generate the initial ${language} code for: "${prompt}"

Context: ${context}

Requirements:
- Write clean, readable code
- Include comprehensive comments
- Handle edge cases
- Follow ${language} best practices
- Use meaningful variable names
- Include error handling where appropriate

Return only the code:`;

        const code = await this.ollamaClient.generateCompletion(codePrompt);
        const cleanCode = this.extractCodeBlock(code);
        
        const step: ReasoningStep = {
            step: 2,
            phase: "Initial Code",
            reasoning: "Generated initial implementation based on analysis",
            code: cleanCode
        };
        
        reasoning.push(step);
        this.reasoningPanel.addStep(2, "Initial Code", "Generated initial implementation", cleanCode);
        
        return cleanCode;
    }

    private async improveCode(
        currentCode: string, 
        originalPrompt: string, 
        language: string, 
        iteration: number,
        reasoning: ReasoningStep[]
    ): Promise<string> {
        const reviewPrompt = `You are reviewing and improving code. Analyze this ${language} code and identify specific improvements:

Original Request: "${originalPrompt}"

Current Code:
\`\`\`${language}
${currentCode}
\`\`\`

Review for:
1. Code correctness and logic
2. Performance optimizations
3. Error handling improvements
4. Code readability and maintainability
5. Security considerations
6. Edge case handling
7. Best practices compliance

List specific issues found and improvements to make:`;

        const review = await this.ollamaClient.generateCompletion(reviewPrompt, undefined, true);
        
        const improvePrompt = `Based on this review, improve the code:

Review: ${review}

Current Code:
\`\`\`${language}
${currentCode}
\`\`\`

Generate the improved version addressing the identified issues:`;

        const improvedCode = await this.ollamaClient.generateCompletion(improvePrompt);
        const cleanImprovedCode = this.extractCodeBlock(improvedCode);
        
        const step: ReasoningStep = {
            step: iteration + 2,
            phase: `Iteration ${iteration}`,
            reasoning: review,
            code: cleanImprovedCode,
            issues: this.extractIssues(review),
            improvements: this.extractImprovements(review)
        };
        
        reasoning.push(step);
        this.reasoningPanel.addStep(
            iteration + 2, 
            `Iteration ${iteration}`, 
            review, 
            cleanImprovedCode
        );
        
        return cleanImprovedCode;
    }

    private async performFinalValidation(
        finalCode: string, 
        originalPrompt: string, 
        language: string,
        reasoning: ReasoningStep[]
    ): Promise<void> {
        const validationPrompt = `Final validation of the ${language} code:

Original Request: "${originalPrompt}"

Final Code:
\`\`\`${language}
${finalCode}
\`\`\`

Validate:
1. Does it fully meet the original requirements?
2. Is the code production-ready?
3. Are there any remaining issues or risks?
4. What are the strengths of this implementation?
5. Any final recommendations?

Provide final assessment:`;

        const validation = await this.ollamaClient.generateCompletion(validationPrompt, undefined, true);
        
        const step: ReasoningStep = {
            step: reasoning.length + 1,
            phase: "Final Validation",
            reasoning: validation,
            code: finalCode
        };
        
        reasoning.push(step);
        this.reasoningPanel.addStep(reasoning.length, "Final Validation", validation);
    }

    async agentRefactor(editor: vscode.TextEditor, selectedCode: string, instructions: string) {
        const language = editor.document.languageId;
        this.reasoningPanel.show();
        this.reasoningPanel.clear();

        // Analyze current code
        const analysisPrompt = `Analyze this ${language} code for refactoring:

Code:
\`\`\`${language}
${selectedCode}
\`\`\`

Instructions: ${instructions}

Analyze:
1. Current code structure and quality
2. Specific areas that need improvement
3. How to implement the requested changes
4. Potential risks or breaking changes
5. Step-by-step refactoring plan

Provide detailed analysis:`;

        const analysis = await this.ollamaClient.generateCompletion(analysisPrompt, undefined, true);
        this.reasoningPanel.addStep(1, "Refactor Analysis", analysis);

        // Iterative refactoring
        let refactoredCode = selectedCode;
        const iterations = 3;

        for (let i = 0; i < iterations; i++) {
            const refactorPrompt = `Refactor this code (iteration ${i + 1}):

Original Code:
\`\`\`${language}
${refactoredCode}
\`\`\`

Instructions: ${instructions}
Previous Analysis: ${analysis}

Apply improvements incrementally. Return only the improved code:`;

            refactoredCode = this.extractCodeBlock(
                await this.ollamaClient.generateCompletion(refactorPrompt)
            );
            
            this.reasoningPanel.addStep(
                i + 2, 
                `Refactor ${i + 1}`, 
                `Applied improvements iteration ${i + 1}`, 
                refactoredCode
            );
        }

        // Replace the selected code
        await editor.edit(editBuilder => {
            editBuilder.replace(editor.selection, refactoredCode);
        });
    }

    async agentDebugAndFix(editor: vscode.TextEditor, selectedCode: string) {
        const language = editor.document.languageId;
        this.reasoningPanel.show();
        this.reasoningPanel.clear();

        // Debug analysis
        const debugPrompt = `Debug this ${language} code systematically:

Code:
\`\`\`${language}
${selectedCode}
\`\`\`

Analyze for:
1. Syntax errors
2. Logic errors
3. Runtime errors
4. Performance issues
5. Security vulnerabilities
6. Edge case failures
7. Code smell and anti-patterns

Provide detailed debugging report:`;

        const debugReport = await this.ollamaClient.generateCompletion(debugPrompt, undefined, true);
        this.reasoningPanel.addStep(1, "Debug Analysis", debugReport);

        // Generate fixes
        const fixPrompt = `Fix all identified issues:

Original Code:
\`\`\`${language}
${selectedCode}
\`\`\`

Debug Report: ${debugReport}

Generate the corrected code addressing all issues:`;

        const fixedCode = this.extractCodeBlock(
            await this.ollamaClient.generateCompletion(fixPrompt)
        );
        
        this.reasoningPanel.addStep(2, "Applied Fixes", "Generated corrected code", fixedCode);

        // Validation
        const validatePrompt = `Validate the fixes:

Fixed Code:
\`\`\`${language}
${fixedCode}
\`\`\`

Verify:
1. All issues are resolved
2. No new issues introduced
3. Code quality improvements
4. Functionality preserved

Validation report:`;

        const validation = await this.ollamaClient.generateCompletion(validatePrompt, undefined, true);
        this.reasoningPanel.addStep(3, "Validation", validation);

        // Replace the code
        await editor.edit(editBuilder => {
            editBuilder.replace(editor.selection, fixedCode);
        });
    }

    async explainCodeWithReasoning(selectedCode: string) {
        this.reasoningPanel.show();
        this.reasoningPanel.clear();

        const explainPrompt = `Provide a comprehensive explanation of this code:

\`\`\`
${selectedCode}
\`\`\`

Explain:
1. Overall purpose and functionality
2. How each part works
3. Data flow and control flow
4. Key algorithms or patterns used
5. Potential improvements or considerations

Detailed explanation:`;

        const explanation = await this.ollamaClient.generateCompletion(explainPrompt, undefined, true);
        this.reasoningPanel.addStep(1, "Code Explanation", explanation, selectedCode);
    }

    private getContextFromEditor(editor: vscode.TextEditor, position: vscode.Position): string {
        const startLine = Math.max(0, position.line - 20);
        const endLine = Math.min(editor.document.lineCount - 1, position.line + 10);
        const startPos = new vscode.Position(startLine, 0);
        const endPos = new vscode.Position(endLine, editor.document.lineAt(endLine).text.length);
        return editor.document.getText(new vscode.Range(startPos, endPos));
    }

    private extractCodeBlock(response: string): string {
        const codeBlockMatch = response.match(/```(?:\w+)?\n([\s\S]*?)```/);
        if (codeBlockMatch) {
            return codeBlockMatch[1].trim();
        }
        return response.replace(/^[^{]*?(?=\w|\{|\/\*|\/\/)/s, '').trim();
    }

    private extractIssues(review: string): string[] {
        const issues: string[] = [];
        const lines = review.split('\n');
        let inIssueSection = false;
        
        for (const line of lines) {
            if (line.toLowerCase().includes('issue') || line.toLowerCase().includes('problem')) {
                inIssueSection = true;
            }
            if (inIssueSection && line.trim().startsWith('-')) {
                issues.push(line.trim().substring(1).trim());
            }
        }
        
        return issues;
    }

    private extractImprovements(review: string): string[] {
        const improvements: string[] = [];
        const lines = review.split('\n');
        let inImprovementSection = false;
        
        for (const line of lines) {
            if (line.toLowerCase().includes('improvement') || line.toLowerCase().includes('better')) {
                inImprovementSection = true;
            }
            if (inImprovementSection && line.trim().startsWith('-')) {
                improvements.push(line.trim().substring(1).trim());
            }
        }
        
        return improvements;
    }
}
