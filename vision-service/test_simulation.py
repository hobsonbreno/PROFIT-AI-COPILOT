import socketio
import time
import random
import base64
import numpy as np
import cv2

# 🛰️ SENTINEL VISION TESTER - MODO SIMULAÇÃO COMPLETA
# Este script agora envia detecções E um streaming falso (livestream) para o HUD

sio = socketio.Client()

@sio.event
def connect():
    print("✅ Conectado ao Sentinel Backend (Simulação ativada)!")

@sio.event
def disconnect():
    print("🛑 Desconectado do servidor.")

def get_fake_frame(pattern_name):
    # Gera um frame cinza escuro
    img = np.zeros((480, 640, 3), dtype=np.uint8)
    img[:] = (20, 20, 20)
    
    # Desenha um retângulo de "gráfico" falso
    cv2.rectangle(img, (50, 50), (590, 430), (40, 40, 40), -1)
    cv2.line(img, (50, 240), (590, 240), (60, 60, 60), 1) # Linha central
    
    # Desenha velas falsas (candlesticks)
    for i in range(15):
        x = 100 + i * 35
        y = 240 + random.randint(-80, 80)
        h = random.randint(10, 60)
        color = (136, 255, 0) if random.random() > 0.5 else (102, 51, 255)
        cv2.rectangle(img, (x, y), (x+10, y+h), color, -1)
    
    # Texto de status
    cv2.putText(img, f"SIMULANDO: {pattern_name}", (30, 30), 
                cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 136, 255), 2)
    cv2.putText(img, "DASHBOARD TEST MODE", (30, 460), 
                cv2.FONT_HERSHEY_SIMPLEX, 0.5, (100, 100, 100), 1)

    _, buffer = cv2.imencode('.jpg', img)
    jpg_as_text = base64.b64encode(buffer).decode('utf-8')
    return f"data:image/jpeg;base64,{jpg_as_text}"

def simulate_full_hud():
    patterns = [
        "Rompimento de Topo (Bullish Breakout)",
        "Doji de Reversão em Suporte",
        "Engolfo de Baixa (Bearish Engulfing)",
        "Martelo em Tendência de Alta",
        "Cruzamento de Médias Móveis (Golden Cross)"
    ]
    
    try:
        sio.connect("http://localhost:3001")
        print("🚀 Iniciando Fluxo de Dados Simulado...")
        
        frame_counter = 0
        current_pattern = "Monitorando Mercado..."
        
        while True:
            # 1. Envia o Frame de LiveStream (a cada ~100ms)
            fake_frame = get_fake_frame(current_pattern)
            sio.emit('livestream', {'image': fake_frame})
            
            # 2. A cada 100 frames (aprox 10s), envia uma detecção nova
            if frame_counter % 100 == 0:
                current_pattern = random.choice(patterns)
                conf = random.uniform(0.85, 0.99)
                
                print(f"🎯 Insight de Visão: {current_pattern} ({conf:.2f})")
                sio.emit('detections', {
                    'pattern': current_pattern,
                    'confidence': conf,
                    'screenshot': fake_frame
                })
            
            frame_counter += 1
            time.sleep(0.1)
            
    except Exception as e:
        print(f"❌ Erro na simulação: {e}")
    finally:
        sio.disconnect()

if __name__ == "__main__":
    simulate_full_hud()
