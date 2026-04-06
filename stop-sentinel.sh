#!/bin/bash

# 🛰️ SENTINEL AI - Termination Script
echo "🛑 Encerrando Sentinel AI e todos os seus processos..."

# 1. Tentar ler os PIDs salvos
if [ -f ".sentinel.pids" ]; then
    while read pid; do
        if [ ! -z "$pid" ]; then
            echo "Limpando processo PID: $pid..."
            kill -9 $pid > /dev/null 2>&1
        fi
    done < ".sentinel.pids"
    rm .sentinel.pids
fi

# 2. Matar processos remanescentes de forma agressiva (Next.js e Node)
echo "🧹 Limpando processos zumbis (Node/Next/Python)..."
pkill -9 -f "next-server" > /dev/null 2>&1
pkill -9 -f "next-dev" > /dev/null 2>&1
pkill -9 -f "nest" > /dev/null 2>&1
pkill -9 -f "sentinel_vision" > /dev/null 2>&1
pkill -9 -f "ts-node" > /dev/null 2>&1

echo "✅ Sentinel AI encerrado com sucesso. Tudo limpo!"
