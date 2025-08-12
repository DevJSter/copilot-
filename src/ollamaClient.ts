import axios, { AxiosInstance } from 'axios';
import * as vscode from 'vscode';

export interface OllamaResponse {
    model: string;
    response: string;
    done: boolean;
}

export class OllamaClient {
    private client: AxiosInstance;
    private baseUrl: string = 'http://localhost:11434';
    private model: string = 'codellama:13b-instruct';
    private reasoningModel: string = 'codellama:13b-instruct';

    constructor() {
        this.updateConfig();
        this.client = axios.create({ timeout: 60000 }); // Increased timeout for reasoning
    }

    private updateConfig() {
        const config = vscode.workspace.getConfiguration('localAI');
        this.baseUrl = config.get('ollamaUrl', 'http://localhost:11434');
        this.model = config.get('model', 'codellama:13b-instruct');
        this.reasoningModel = config.get('reasoningModel', 'codellama:13b-instruct');
    }

    async generateCompletion(prompt: string, context?: string, useReasoningModel = false): Promise<string> {
        this.updateConfig();
        
        try {
            const fullPrompt = context ? `${context}\n\n${prompt}` : prompt;
            const modelToUse = useReasoningModel ? this.reasoningModel : this.model;
            
            const response = await this.client.post(`${this.baseUrl}/api/generate`, {
                model: modelToUse,
                prompt: fullPrompt,
                stream: false,
                options: {
                    temperature: vscode.workspace.getConfiguration('localAI').get('temperature', 0.1),
                    num_predict: 2000 // Increased for reasoning
                }
            });

            return response.data.response || '';
        } catch (error) {
            console.error('Ollama API error:', error);
            vscode.window.showErrorMessage(`Failed to connect to Ollama: ${error}`);
            return '';
        }
    }

    async streamCompletion(
        prompt: string, 
        context?: string,
        onChunk?: (chunk: string) => void,
        useReasoningModel = false
    ): Promise<string> {
        this.updateConfig();
        
        try {
            const fullPrompt = context ? `${context}\n\n${prompt}` : prompt;
            const modelToUse = useReasoningModel ? this.reasoningModel : this.model;
            let fullResponse = '';

            const response = await this.client.post(`${this.baseUrl}/api/generate`, {
                model: modelToUse,
                prompt: fullPrompt,
                stream: true,
                options: {
                    temperature: vscode.workspace.getConfiguration('localAI').get('temperature', 0.1),
                    num_predict: 2000
                }
            }, {
                responseType: 'stream'
            });

            return new Promise((resolve, reject) => {
                response.data.on('data', (chunk: Buffer) => {
                    const lines = chunk.toString().split('\n').filter(line => line.trim());
                    
                    for (const line of lines) {
                        try {
                            const data = JSON.parse(line) as OllamaResponse;
                            if (data.response) {
                                fullResponse += data.response;
                                onChunk?.(data.response);
                            }
                            if (data.done) {
                                resolve(fullResponse);
                                return;
                            }
                        } catch (e) {
                            // Ignore JSON parse errors for incomplete chunks
                        }
                    }
                });

                response.data.on('error', reject);
            });
        } catch (error) {
            console.error('Ollama streaming error:', error);
            vscode.window.showErrorMessage(`Failed to stream from Ollama: ${error}`);
            return '';
        }
    }

    async checkHealth(): Promise<boolean> {
        try {
            await this.client.get(`${this.baseUrl}/api/tags`);
            return true;
        } catch {
            return false;
        }
    }
}
