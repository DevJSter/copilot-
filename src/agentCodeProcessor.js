"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
exports.__esModule = true;
exports.AgentCodeProcessor = void 0;
var vscode = require("vscode");
var AgentCodeProcessor = /** @class */ (function () {
    function AgentCodeProcessor(ollamaClient, reasoningPanel) {
        this.ollamaClient = ollamaClient;
        this.reasoningPanel = reasoningPanel;
    }
    AgentCodeProcessor.prototype.generateCodeWithReasoning = function (editor, prompt) {
        return __awaiter(this, void 0, void 0, function () {
            var language, position, context, config, iterations, currentCode, reasoning, i;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        language = editor.document.languageId;
                        position = editor.selection.active;
                        context = this.getContextFromEditor(editor, position);
                        this.reasoningPanel.show();
                        this.reasoningPanel.clear();
                        this.reasoningPanel.addStep(0, "Planning", "Starting agent reasoning process...");
                        config = vscode.workspace.getConfiguration('localAI');
                        iterations = config.get('reasoningIterations', 5);
                        currentCode = '';
                        reasoning = [];
                        // Step 1: Initial Analysis and Planning
                        return [4 /*yield*/, this.performInitialAnalysis(prompt, language, context, reasoning)];
                    case 1:
                        // Step 1: Initial Analysis and Planning
                        _a.sent();
                        return [4 /*yield*/, this.generateInitialCode(prompt, language, context, reasoning)];
                    case 2:
                        // Step 2: Generate initial code
                        currentCode = _a.sent();
                        i = 0;
                        _a.label = 3;
                    case 3:
                        if (!(i < iterations)) return [3 /*break*/, 6];
                        return [4 /*yield*/, this.improveCode(currentCode, prompt, language, i + 1, reasoning)];
                    case 4:
                        currentCode = _a.sent();
                        _a.label = 5;
                    case 5:
                        i++;
                        return [3 /*break*/, 3];
                    case 6: 
                    // Step 4: Final validation
                    return [4 /*yield*/, this.performFinalValidation(currentCode, prompt, language, reasoning)];
                    case 7:
                        // Step 4: Final validation
                        _a.sent();
                        // Insert the final code
                        return [4 /*yield*/, editor.edit(function (editBuilder) {
                                editBuilder.insert(position, currentCode);
                            })];
                    case 8:
                        // Insert the final code
                        _a.sent();
                        this.reasoningPanel.addStep(reasoning.length + 1, "Complete", "Code generation completed with agent reasoning!");
                        return [2 /*return*/];
                }
            });
        });
    };
    AgentCodeProcessor.prototype.performInitialAnalysis = function (prompt, language, context, reasoning) {
        return __awaiter(this, void 0, void 0, function () {
            var analysisPrompt, analysis, step;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        analysisPrompt = "You are an expert software engineer analyzing a coding request. Break down this request and plan your approach:\n\nRequest: \"".concat(prompt, "\"\nLanguage: ").concat(language, "\nContext: ").concat(context, "\n\nAnalyze:\n1. What exactly is being asked?\n2. What are the key requirements?\n3. What potential challenges or edge cases should be considered?\n4. What's the best approach to implement this?\n5. What coding patterns or best practices should be applied?\n\nProvide a structured analysis:");
                        return [4 /*yield*/, this.ollamaClient.generateCompletion(analysisPrompt, undefined, true)];
                    case 1:
                        analysis = _a.sent();
                        step = {
                            step: 1,
                            phase: "Analysis",
                            reasoning: analysis
                        };
                        reasoning.push(step);
                        this.reasoningPanel.addStep(1, "Analysis", analysis);
                        return [2 /*return*/];
                }
            });
        });
    };
    AgentCodeProcessor.prototype.generateInitialCode = function (prompt, language, context, reasoning) {
        return __awaiter(this, void 0, void 0, function () {
            var codePrompt, code, cleanCode, step;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        codePrompt = "Based on the analysis, generate the initial ".concat(language, " code for: \"").concat(prompt, "\"\n\nContext: ").concat(context, "\n\nRequirements:\n- Write clean, readable code\n- Include comprehensive comments\n- Handle edge cases\n- Follow ").concat(language, " best practices\n- Use meaningful variable names\n- Include error handling where appropriate\n\nReturn only the code:");
                        return [4 /*yield*/, this.ollamaClient.generateCompletion(codePrompt)];
                    case 1:
                        code = _a.sent();
                        cleanCode = this.extractCodeBlock(code);
                        step = {
                            step: 2,
                            phase: "Initial Code",
                            reasoning: "Generated initial implementation based on analysis",
                            code: cleanCode
                        };
                        reasoning.push(step);
                        this.reasoningPanel.addStep(2, "Initial Code", "Generated initial implementation", cleanCode);
                        return [2 /*return*/, cleanCode];
                }
            });
        });
    };
    AgentCodeProcessor.prototype.improveCode = function (currentCode, originalPrompt, language, iteration, reasoning) {
        return __awaiter(this, void 0, void 0, function () {
            var reviewPrompt, review, improvePrompt, improvedCode, cleanImprovedCode, step;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        reviewPrompt = "You are reviewing and improving code. Analyze this ".concat(language, " code and identify specific improvements:\n\nOriginal Request: \"").concat(originalPrompt, "\"\n\nCurrent Code:\n```").concat(language, "\n").concat(currentCode, "\n```\n\nReview for:\n1. Code correctness and logic\n2. Performance optimizations\n3. Error handling improvements\n4. Code readability and maintainability\n5. Security considerations\n6. Edge case handling\n7. Best practices compliance\n\nList specific issues found and improvements to make:");
                        return [4 /*yield*/, this.ollamaClient.generateCompletion(reviewPrompt, undefined, true)];
                    case 1:
                        review = _a.sent();
                        improvePrompt = "Based on this review, improve the code:\n\nReview: ".concat(review, "\n\nCurrent Code:\n```").concat(language, "\n").concat(currentCode, "\n```\n\nGenerate the improved version addressing the identified issues:");
                        return [4 /*yield*/, this.ollamaClient.generateCompletion(improvePrompt)];
                    case 2:
                        improvedCode = _a.sent();
                        cleanImprovedCode = this.extractCodeBlock(improvedCode);
                        step = {
                            step: iteration + 2,
                            phase: "Iteration ".concat(iteration),
                            reasoning: review,
                            code: cleanImprovedCode,
                            issues: this.extractIssues(review),
                            improvements: this.extractImprovements(review)
                        };
                        reasoning.push(step);
                        this.reasoningPanel.addStep(iteration + 2, "Iteration ".concat(iteration), review, cleanImprovedCode);
                        return [2 /*return*/, cleanImprovedCode];
                }
            });
        });
    };
    AgentCodeProcessor.prototype.performFinalValidation = function (finalCode, originalPrompt, language, reasoning) {
        return __awaiter(this, void 0, void 0, function () {
            var validationPrompt, validation, step;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        validationPrompt = "Final validation of the ".concat(language, " code:\n\nOriginal Request: \"").concat(originalPrompt, "\"\n\nFinal Code:\n```").concat(language, "\n").concat(finalCode, "\n```\n\nValidate:\n1. Does it fully meet the original requirements?\n2. Is the code production-ready?\n3. Are there any remaining issues or risks?\n4. What are the strengths of this implementation?\n5. Any final recommendations?\n\nProvide final assessment:");
                        return [4 /*yield*/, this.ollamaClient.generateCompletion(validationPrompt, undefined, true)];
                    case 1:
                        validation = _a.sent();
                        step = {
                            step: reasoning.length + 1,
                            phase: "Final Validation",
                            reasoning: validation,
                            code: finalCode
                        };
                        reasoning.push(step);
                        this.reasoningPanel.addStep(reasoning.length, "Final Validation", validation);
                        return [2 /*return*/];
                }
            });
        });
    };
    AgentCodeProcessor.prototype.agentRefactor = function (editor, selectedCode, instructions) {
        return __awaiter(this, void 0, void 0, function () {
            var language, analysisPrompt, analysis, refactoredCode, iterations, i, refactorPrompt, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        language = editor.document.languageId;
                        this.reasoningPanel.show();
                        this.reasoningPanel.clear();
                        analysisPrompt = "Analyze this ".concat(language, " code for refactoring:\n\nCode:\n```").concat(language, "\n").concat(selectedCode, "\n```\n\nInstructions: ").concat(instructions, "\n\nAnalyze:\n1. Current code structure and quality\n2. Specific areas that need improvement\n3. How to implement the requested changes\n4. Potential risks or breaking changes\n5. Step-by-step refactoring plan\n\nProvide detailed analysis:");
                        return [4 /*yield*/, this.ollamaClient.generateCompletion(analysisPrompt, undefined, true)];
                    case 1:
                        analysis = _b.sent();
                        this.reasoningPanel.addStep(1, "Refactor Analysis", analysis);
                        refactoredCode = selectedCode;
                        iterations = 3;
                        i = 0;
                        _b.label = 2;
                    case 2:
                        if (!(i < iterations)) return [3 /*break*/, 5];
                        refactorPrompt = "Refactor this code (iteration ".concat(i + 1, "):\n\nOriginal Code:\n```").concat(language, "\n").concat(refactoredCode, "\n```\n\nInstructions: ").concat(instructions, "\nPrevious Analysis: ").concat(analysis, "\n\nApply improvements incrementally. Return only the improved code:");
                        _a = this.extractCodeBlock;
                        return [4 /*yield*/, this.ollamaClient.generateCompletion(refactorPrompt)];
                    case 3:
                        refactoredCode = _a.apply(this, [_b.sent()]);
                        this.reasoningPanel.addStep(i + 2, "Refactor ".concat(i + 1), "Applied improvements iteration ".concat(i + 1), refactoredCode);
                        _b.label = 4;
                    case 4:
                        i++;
                        return [3 /*break*/, 2];
                    case 5: 
                    // Replace the selected code
                    return [4 /*yield*/, editor.edit(function (editBuilder) {
                            editBuilder.replace(editor.selection, refactoredCode);
                        })];
                    case 6:
                        // Replace the selected code
                        _b.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    AgentCodeProcessor.prototype.agentDebugAndFix = function (editor, selectedCode) {
        return __awaiter(this, void 0, void 0, function () {
            var language, debugPrompt, debugReport, fixPrompt, fixedCode, _a, validatePrompt, validation;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        language = editor.document.languageId;
                        this.reasoningPanel.show();
                        this.reasoningPanel.clear();
                        debugPrompt = "Debug this ".concat(language, " code systematically:\n\nCode:\n```").concat(language, "\n").concat(selectedCode, "\n```\n\nAnalyze for:\n1. Syntax errors\n2. Logic errors\n3. Runtime errors\n4. Performance issues\n5. Security vulnerabilities\n6. Edge case failures\n7. Code smell and anti-patterns\n\nProvide detailed debugging report:");
                        return [4 /*yield*/, this.ollamaClient.generateCompletion(debugPrompt, undefined, true)];
                    case 1:
                        debugReport = _b.sent();
                        this.reasoningPanel.addStep(1, "Debug Analysis", debugReport);
                        fixPrompt = "Fix all identified issues:\n\nOriginal Code:\n```".concat(language, "\n").concat(selectedCode, "\n```\n\nDebug Report: ").concat(debugReport, "\n\nGenerate the corrected code addressing all issues:");
                        _a = this.extractCodeBlock;
                        return [4 /*yield*/, this.ollamaClient.generateCompletion(fixPrompt)];
                    case 2:
                        fixedCode = _a.apply(this, [_b.sent()]);
                        this.reasoningPanel.addStep(2, "Applied Fixes", "Generated corrected code", fixedCode);
                        validatePrompt = "Validate the fixes:\n\nFixed Code:\n```".concat(language, "\n").concat(fixedCode, "\n```\n\nVerify:\n1. All issues are resolved\n2. No new issues introduced\n3. Code quality improvements\n4. Functionality preserved\n\nValidation report:");
                        return [4 /*yield*/, this.ollamaClient.generateCompletion(validatePrompt, undefined, true)];
                    case 3:
                        validation = _b.sent();
                        this.reasoningPanel.addStep(3, "Validation", validation);
                        // Replace the code
                        return [4 /*yield*/, editor.edit(function (editBuilder) {
                                editBuilder.replace(editor.selection, fixedCode);
                            })];
                    case 4:
                        // Replace the code
                        _b.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    AgentCodeProcessor.prototype.explainCodeWithReasoning = function (selectedCode) {
        return __awaiter(this, void 0, void 0, function () {
            var explainPrompt, explanation;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        this.reasoningPanel.show();
                        this.reasoningPanel.clear();
                        explainPrompt = "Provide a comprehensive explanation of this code:\n\n```\n".concat(selectedCode, "\n```\n\nExplain:\n1. Overall purpose and functionality\n2. How each part works\n3. Data flow and control flow\n4. Key algorithms or patterns used\n5. Potential improvements or considerations\n\nDetailed explanation:");
                        return [4 /*yield*/, this.ollamaClient.generateCompletion(explainPrompt, undefined, true)];
                    case 1:
                        explanation = _a.sent();
                        this.reasoningPanel.addStep(1, "Code Explanation", explanation, selectedCode);
                        return [2 /*return*/];
                }
            });
        });
    };
    AgentCodeProcessor.prototype.getContextFromEditor = function (editor, position) {
        var startLine = Math.max(0, position.line - 20);
        var endLine = Math.min(editor.document.lineCount - 1, position.line + 10);
        var startPos = new vscode.Position(startLine, 0);
        var endPos = new vscode.Position(endLine, editor.document.lineAt(endLine).text.length);
        return editor.document.getText(new vscode.Range(startPos, endPos));
    };
    AgentCodeProcessor.prototype.extractCodeBlock = function (response) {
        var codeBlockMatch = response.match(/```(?:\w+)?\n([\s\S]*?)```/);
        if (codeBlockMatch) {
            return codeBlockMatch[1].trim();
        }
        return response.replace(/^[^{]*?(?=\w|\{|\/\*|\/\/)/s, '').trim();
    };
    AgentCodeProcessor.prototype.extractIssues = function (review) {
        var issues = [];
        var lines = review.split('\n');
        var inIssueSection = false;
        for (var _i = 0, lines_1 = lines; _i < lines_1.length; _i++) {
            var line = lines_1[_i];
            if (line.toLowerCase().includes('issue') || line.toLowerCase().includes('problem')) {
                inIssueSection = true;
            }
            if (inIssueSection && line.trim().startsWith('-')) {
                issues.push(line.trim().substring(1).trim());
            }
        }
        return issues;
    };
    AgentCodeProcessor.prototype.extractImprovements = function (review) {
        var improvements = [];
        var lines = review.split('\n');
        var inImprovementSection = false;
        for (var _i = 0, lines_2 = lines; _i < lines_2.length; _i++) {
            var line = lines_2[_i];
            if (line.toLowerCase().includes('improvement') || line.toLowerCase().includes('better')) {
                inImprovementSection = true;
            }
            if (inImprovementSection && line.trim().startsWith('-')) {
                improvements.push(line.trim().substring(1).trim());
            }
        }
        return improvements;
    };
    return AgentCodeProcessor;
}());
exports.AgentCodeProcessor = AgentCodeProcessor;
