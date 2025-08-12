#!/bin/bash

# Local AI Copilot - Quick Ollama Setup
echo "🤖 Local AI Copilot - Quick Setup"
echo "=================================="

# Check if ollama is installed
if ! command -v ollama &> /dev/null; then
    echo "❌ Ollama not found! Please install it first:"
    echo "   curl -fsSL https://ollama.ai/install.sh | sh"
    exit 1
fi

echo "✅ Ollama found"

# Start ollama server if not running
if ! curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
    echo "🚀 Starting Ollama server..."
    ollama serve &
    sleep 3
fi

# Pull the recommended model
echo "📥 Pulling codellama:13b-instruct (recommended model)..."
ollama pull codellama:13b-instruct

echo "🎉 Setup complete! Your extension is ready to use:"
echo "   • Ctrl+Shift+G: Generate Code (Agent Mode)"
echo "   • Ctrl+Shift+R: Agent Refactor"
echo "   • Ctrl+Shift+T: Show Reasoning Panel"
