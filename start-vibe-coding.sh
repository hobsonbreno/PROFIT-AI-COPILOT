#!/bin/bash

# 🛰️ SENTINEL VIBE CODING - MODO ELITE GRÁTIS
# Este script inicia o Claude Code (OpenClaude) usando sua chave do OpenRouter

echo "🚀 INICIALIZANDO SENTINEL VIBE CODING (MODO ELITE)..."
echo "🌐 Conectando ao Motor: Gemini 2.0 Flash (OpenRouter)"

# Configuração de Ambiente para OpenClaude
export CLAUDE_CODE_USE_OPENAI=1
export OPENAI_API_KEY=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
export OPENAI_BASE_URL=https://openrouter.ai/api/v1
export OPENAI_MODEL=google/gemini-2.0-flash-001

# Inicia o OpenClaude
openclaude "$@"
