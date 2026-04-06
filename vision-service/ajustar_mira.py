import cv2
import mss
import numpy as np
import time
import os

def mostrar_mira():
    # Verifica o tipo de sessão (Wayland costuma dar erro no MSS)
    session_type = os.environ.get("XDG_SESSION_TYPE", "desconhecido")
    print(f"🖥️ Tipo de Sessão Detectada: {session_type}")

    with mss.mss() as sct:
        # Pega as informações de todos os monitores
        monitors = sct.monitors
        print(f"📡 Monitores Detectados: {monitors}")
        
        # Tenta usar o monitor principal (monitor 1)
        # Vamos usar uma área menor e centralizada (400x400) para teste inicial
        target_monitor = monitors[1]
        area = {
            "top": target_monitor["top"] + 100,
            "left": target_monitor["left"] + 100,
            "width": 640,
            "height": 480
        }
        
        print(f"🎯 Mirando na Área: {area}")
        print("Instruções: Pressione 'Q' para fechar.")
        
        try:
            while True:
                screenshot = sct.grab(area)
                frame = np.array(screenshot)
                frame = cv2.cvtColor(frame, cv2.COLOR_BGRA2BGR)
                
                cv2.rectangle(frame, (0, 0), (area["width"]-1, area["height"]-1), (0, 255, 0), 5)
                cv2.putText(frame, "TESTE DE VISAO - ESCALA: 640x480", (20, 40), 
                            cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)
                
                cv2.imshow("CALIBRACAO", frame)
                if cv2.waitKey(1) & 0xFF == ord('q'):
                    break
        except Exception as e:
            print(f"❌ Erro Crítico ao Capturar: {e}")
            if session_type == "wayland":
                print("\n⚠️ ALERTA: Você está usando WAYLAND. O Sentinel precisa do X11 para capturar a tela.")
                print("Dica: Na tela de LOGIN do seu Linux, clique na engrenagem no canto inferior e escolha 'Ubuntu on Xorg'.")

    cv2.destroyAllWindows()

if __name__ == "__main__":
    mostrar_mira()
