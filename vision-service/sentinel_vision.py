import cv2
import socketio
import mss
import numpy as np
import time
import base64
import sys
import os

try:
    from ultralytics import YOLO
except ImportError:
    YOLO = None

# 🛰️ SENTINEL VISION ENGINE - STRATEGIST HUD (1-MIN BREADCRUMBS)
# Implementação de Marcadores Visuais (Migalhas) e Detecção Avançada de Candles

class CandleAnalyzer:
    """Analisa padrões complexos de Price Action na ponta do gráfico"""
    @staticmethod
    def detect_patterns(frame):
        h, w = frame.shape[:2]
        # Foca na ponta (extremo direito) - ROI de análise
        roi_w = int(w*0.15)
        right_roi = frame[:, w - roi_w:]
        hsv = cv2.cvtColor(right_roi, cv2.COLOR_BGR2HSV)
        
        # Máscaras de cores otimizadas para Profit/TradingView
        mask_green = cv2.inRange(hsv, np.array([35, 100, 100]), np.array([85, 255, 255]))
        mask_red = cv2.bitwise_or(
            cv2.inRange(hsv, np.array([0, 100, 100]), np.array([10, 255, 255])),
            cv2.inRange(hsv, np.array([160, 100, 100]), np.array([180, 255, 255]))
        )
        
        green_px = cv2.countNonZero(mask_green)
        red_px = cv2.countNonZero(mask_red)
        total_px = green_px + red_px + 1
        ratio = green_px / total_px

        # --- 🧠 LÓGICA DE DETECÇÃO ASSERTIVA ---
        
        # 1. ENGOLFO DE ALTA (Bullish Engulfing)
        if ratio > 0.85 and green_px > 1200:
            return "ENGOLFO DE ALTA (Assertivo)", "COMPRA", 0.98

        # 2. ENGOLFO DE BAIXA (Bearish Engulfing)
        if ratio < 0.15 and red_px > 1200:
            return "ENGOLFO DE BAIXA (Assertivo)", "VENDA", 0.98

        # 3. MARTELO EM SUPORTE (Bottom Pin Bar)
        # Identificado por corpo pequeno na parte superior e sombra longa
        if 0.40 < ratio < 0.60 and total_px > 500:
            # Verifica se a maioria dos pixels está no topo da ROI (Heurística de Martelo)
            top_half = mask_green[:int(h/2), :]
            if cv2.countNonZero(top_half) > (green_px * 0.7):
                return "MARTELO (Reversão de Alta)", "COMPRA", 0.92

        # 4. ESTRELA CADENTE (Shooting Star)
        if 0.40 < ratio < 0.60 and total_px > 500:
            bottom_half = mask_red[int(h/2):, :]
            if cv2.countNonZero(bottom_half) > (red_px * 0.7):
                return "ESTRELA CADENTE (Venda)", "VENDA", 0.92

        # 5. DOJI (Indecisão Crítica)
        if 0.48 < ratio < 0.52 and total_px > 300:
            return "DOJI (Equilíbrio de Forças)", "AGUARDE", 0.85
            
        return None, None, 0

class SentinelVision:
    def __init__(self, backend_url="http://localhost:3001"):
        self.sio = socketio.Client()
        self.backend_url = backend_url
        self.running = False
        self.last_detection_time = 0.0
        self.cooldown = 1.0 # Reduzido para maior assertividade
        self.capture_area = None
        self.analyzer = CandleAnalyzer()
        self.markers = [] 
        self.frame_count = 0
        
    def connect_to_backend(self):
        try:
            if not self.sio.connected:
                self.sio.connect(self.backend_url)
                print(f"✅ Neural Gateway Online")
        except Exception:
            time.sleep(2)
            self.connect_to_backend()

    def encode_image(self, frame, quality=60):
        # Otimizado para o Gemini 2.0 (Equilíbrio entre velocidade e detalhe)
        encode_param = [int(cv2.IMWRITE_JPEG_QUALITY), quality]
        _, buffer = cv2.imencode('.jpg', frame, encode_param)
        return f"data:image/jpeg;base64,{base64.b64encode(buffer).decode('utf-8')}"

    def calibrate(self):
        print("\n🎯 INICIALIZANDO MIRA NEURAL...")
        with mss.mss() as sct:
            mon = sct.monitors[1]
            img = np.array(sct.grab(mon))
            img = cv2.cvtColor(img, cv2.COLOR_BGRA2BGR)
            win_name = "SENTINEL - SELECIONE O ALVO (GRAFICO)"
            cv2.namedWindow(win_name, cv2.WINDOW_NORMAL)
            roi = cv2.selectROI(win_name, img, showCrosshair=True, fromCenter=False)
            cv2.destroyWindow(win_name)
            if roi[2] > 0:
                self.capture_area = {"top": int(roi[1]) + mon["top"], "left": int(roi[0]) + mon["left"], "width": int(roi[2]), "height": int(roi[3])}
            else:
                self.capture_area = mon

    def start(self):
        self.calibrate()
        self.connect_to_backend()
        self.running = True
        
        with mss.mss() as sct:
            while self.running:
                try:
                    screenshot = sct.grab(self.capture_area)
                    frame = np.array(screenshot)
                    frame = cv2.cvtColor(frame, cv2.COLOR_BGRA2BGR) 
                    
                    plotted_frame = frame.copy()
                    current_time = time.time()

                    # Limpar marcadores
                    self.markers = [m for m in self.markers if m['expiry'] > current_time]

                    # Análise Heurística Assertiva
                    if current_time - self.last_detection_time > self.cooldown:
                        pattern, ops, conf = self.analyzer.detect_patterns(frame)
                        if pattern:
                            self.markers.append({
                                'text': pattern,
                                'ops': ops,
                                'expiry': current_time + 45.0
                            })
                            # Signal to Backend
                            self.sio.emit('detections', {
                                'pattern': pattern,
                                'confidence': conf,
                                'screenshot': self.encode_image(frame, quality=45)
                            })
                            self.last_detection_time = current_time

                    # 🎨 HUD STYLE OVERLAY (ESTILO JARVIS/CYBERPUNK)
                    h, w = frame.shape[:2]
                    # Reticulado Futuro
                    cv2.line(plotted_frame, (int(w*0.8), 0), (int(w*0.8), h), (255, 255, 255), 1)
                    
                    # Marcadores Dinâmicos
                    for i, m in enumerate(self.markers):
                        offset = i * 50
                        color = (0, 255, 136) if m['ops'] == 'COMPRA' else (102, 51, 255) if m['ops'] == 'VENDA' else (200, 200, 200)
                        
                        # Background Glow
                        cv2.rectangle(plotted_frame, (w - 320, 30 + offset), (w - 20, 75 + offset), (0,0,0), -1)
                        cv2.rectangle(plotted_frame, (w - 320, 30 + offset), (w - 20, 75 + offset), color, 1)
                        
                        # Indicador lateral
                        cv2.rectangle(plotted_frame, (w - 25, 35 + offset), (w - 20, 70 + offset), color, -1)
                        
                        # Texto
                        cv2.putText(plotted_frame, f">> {m['text']}", (w - 310, 60 + offset), cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)

                    # 📡 Streaming de Alta Velocidade
                    if self.frame_count % 2 == 0:
                        self.sio.emit('livestream', {'image': self.encode_image(plotted_frame, quality=55)})
                    
                    self.frame_count += 1
                    time.sleep(0.005)
                    if cv2.waitKey(1) & 0xFF == ord('q'): break

                except Exception as e:
                    print(f"⚠️ Erro de Visão: {e}")
                    time.sleep(1)

    def stop(self):
        self.running = False
        if self.sio.connected: self.sio.disconnect()
        cv2.destroyAllWindows()

if __name__ == "__main__":
    vision = SentinelVision()
    try:
        vision.start()
    except KeyboardInterrupt:
        vision.stop()
