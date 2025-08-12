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
exports.InlineCompletionProvider = void 0;
var vscode = require("vscode");
var InlineCompletionProvider = /** @class */ (function () {
    function InlineCompletionProvider(ollamaClient) {
        this.ollamaClient = ollamaClient;
        this.completionCache = new Map();
    }
    InlineCompletionProvider.prototype.provideInlineCompletionItems = function (document, position, context, token) {
        return __awaiter(this, void 0, void 0, function () {
            var config, line, prefix, suffix, cacheKey, cached, completion, firstKey, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        config = vscode.workspace.getConfiguration('localAI');
                        if (!config.get('inlineCompletionEnabled', true)) {
                            return [2 /*return*/, []];
                        }
                        if (context.triggerKind === vscode.InlineCompletionTriggerKind.Automatic) {
                            line = document.lineAt(position);
                            if (line.text.trim().length < 3) {
                                return [2 /*return*/, []];
                            }
                        }
                        prefix = this.getPrefix(document, position);
                        suffix = this.getSuffix(document, position);
                        cacheKey = "".concat(prefix, "_").concat(suffix);
                        if (this.completionCache.has(cacheKey)) {
                            cached = this.completionCache.get(cacheKey);
                            return [2 /*return*/, [new vscode.InlineCompletionItem(cached)]];
                        }
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, this.generateInlineCompletion(prefix, suffix, document, token)];
                    case 2:
                        completion = _a.sent();
                        if (completion && !token.isCancellationRequested) {
                            this.completionCache.set(cacheKey, completion);
                            if (this.completionCache.size > 100) {
                                firstKey = this.completionCache.keys().next().value;
                                this.completionCache["delete"](firstKey);
                            }
                            return [2 /*return*/, [new vscode.InlineCompletionItem(completion)]];
                        }
                        return [3 /*break*/, 4];
                    case 3:
                        error_1 = _a.sent();
                        console.error('Inline completion error:', error_1);
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/, []];
                }
            });
        });
    };
    InlineCompletionProvider.prototype.getPrefix = function (document, position) {
        var startLine = Math.max(0, position.line - 10);
        var startPos = new vscode.Position(startLine, 0);
        return document.getText(new vscode.Range(startPos, position));
    };
    InlineCompletionProvider.prototype.getSuffix = function (document, position) {
        var endLine = Math.min(document.lineCount - 1, position.line + 5);
        var endPos = new vscode.Position(endLine, document.lineAt(endLine).text.length);
        return document.getText(new vscode.Range(position, endPos));
    };
    InlineCompletionProvider.prototype.generateInlineCompletion = function (prefix, suffix, document, token) {
        return __awaiter(this, void 0, void 0, function () {
            var language, prompt, completion;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        language = document.languageId;
                        prompt = "Complete the following ".concat(language, " code. Return only the completion that should be inserted at the cursor:\n\n<prefix>\n").concat(prefix, "\n</prefix>\n\n<suffix>\n").concat(suffix, "\n</suffix>\n\nCompletion:");
                        return [4 /*yield*/, this.ollamaClient.generateCompletion(prompt)];
                    case 1:
                        completion = _a.sent();
                        if (token.isCancellationRequested) {
                            return [2 /*return*/, ''];
                        }
                        return [2 /*return*/, this.cleanCompletion(completion)];
                }
            });
        });
    };
    InlineCompletionProvider.prototype.cleanCompletion = function (completion) {
        var cleaned = completion
            .replace(/```[\w]*\n?/g, '')
            .replace(/^\s*\/\/.*$/gm, '')
            .trim();
        var lines = cleaned.split('\n');
        var result = '';
        var braceCount = 0;
        for (var _i = 0, lines_1 = lines; _i < lines_1.length; _i++) {
            var line = lines_1[_i];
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
    };
    return InlineCompletionProvider;
}());
exports.InlineCompletionProvider = InlineCompletionProvider;
