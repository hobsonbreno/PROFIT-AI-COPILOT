#!/bin/bash

# 🛰️ SENTINEL AI - Startup Script (DEBUG MODE)
echo "🚀 Iniciando Sentinel AI em MODO DIAGNÓSTICO..."

BASE_DIR=$(pwd)

# 1. Iniciar o Backend NestJS
echo "📡 Iniciando Backend NestJS (Logs: backend/error.log)..."
(cd "$BASE_DIR/backend" && npm run start:dev > error.log 2>&1) &
BACKEND_PID=$!

# 2. Iniciar o Vision Service
echo "👁️ Iniciando Vision Service (Logs: vision-service/error.log)..."
(cd "$BASE_DIR/vision-service" && source venv/bin/activate && python3 sentinel_vision.py > error.log 2>&1) &
VISION_PID=$!

# 3. Iniciar o Frontend Next.js
echo "🎨 Iniciando Painel HUD..."
(cd "$BASE_DIR/frontend" && npm run dev > /dev/null 2>&1) &
FRONTEND_PID=$!

echo "✅ Sistema Sentinel AI em execução!"
echo "PIDs: Backend($BACKEND_PID), Vision($VISION_PID), Frontend($FRONTEND_PID)"

# Salvar PIDs
echo "$BACKEND_PID" > .sentinel.pids
echo "$VISION_PID" >> .sentinel.pids
echo "$FRONTEND_PID" >> .sentinel.pids
