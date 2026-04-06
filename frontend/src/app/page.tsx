"use client";

import React, { useEffect, useState, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { 
  History as HistoryIcon,
  Activity,
  Monitor,
  Database,
  ArrowRight
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Insight {
  id?: string;
  pattern: string;
  explanation: string;
  operationType: string;
  screenshot?: string;
  timestamp: string;
  confidence?: number;
  isPending?: boolean;
}

export default function SentinelHUD() {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [currentInsight, setCurrentInsight] = useState<Insight | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [liveFrame, setLiveFrame] = useState<string>("");
  const [stats, setStats] = useState({ hits: 0, errors: 0 });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isAutoScan, setIsAutoScan] = useState(true);
  const socketRef = useRef<Socket | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    socketRef.current = io("http://localhost:3001");
    // ... (logic remains same)
    socketRef.current.on("connect", () => setIsConnected(true));
    socketRef.current.on("marketInsight", (insight: Insight) => {
      setIsAnalyzing(false); 
      setCurrentInsight(insight);
      setInsights((prev) => {
        const existingIndex = prev.findIndex(item => item.id === insight.id);
        if (existingIndex !== -1) {
          const newInsights = [...prev];
          newInsights[existingIndex] = insight;
          return newInsights;
        }
        return [insight, ...prev.slice(0, 24)];
      });
    });
    socketRef.current.on("livestream", (img: string) => setLiveFrame(img));
    return () => { socketRef.current?.disconnect(); };
  }, []);

  const analyzeMoment = () => {
    if (!liveFrame || !socketRef.current) return;
    setIsAnalyzing(true);
    socketRef.current.emit("request_analysis", { image: liveFrame });
  };

  if (!mounted) return null;

  return (
    <div style={{ 
      background: 'radial-gradient(circle at 50% 50%, #080810 0%, #000000 100%)', 
      color: '#fff', 
      minHeight: '100vh', 
      fontFamily: "'Inter', sans-serif",
      overflow: 'hidden',
      position: 'relative'
    }}>
      {/* 🕸️ GRID BACKGROUND */}
      <div style={{ 
        position: 'absolute', 
        inset: 0, 
        backgroundImage: 'linear-gradient(rgba(0, 136, 255, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 136, 255, 0.05) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
        pointerEvents: 'none'
      }} />

      {/* 🚀 HEADER BAR */}
      <header style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        padding: '15px 40px', 
        background: 'rgba(5, 5, 5, 0.8)', 
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ 
            width: '40px', height: '40px', 
            background: 'linear-gradient(135deg, #0088ff 0%, #00ff88 100%)', 
            borderRadius: '10px', 
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 20px rgba(0, 136, 255, 0.4)'
          }}>
            <Activity size={20} color="#fff" />
          </div>
          <div>
            <h1 style={{ fontSize: '18px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '4px', margin: 0, background: 'linear-gradient(to right, #fff, #888)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              SENTINEL <span style={{ color: '#0088ff' }}>PRO</span>
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
               <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: isConnected ? '#00ff88' : '#ff3366', boxShadow: isConnected ? '0 0 10px #00ff88' : 'none' }} />
               <span style={{ fontSize: '9px', color: '#555', fontWeight: 900, textTransform: 'uppercase' }}>{isConnected ? 'Neural Link Active' : 'Offline'}</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '40px', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '25px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '14px', fontWeight: 900, color: '#00ff88' }}>{stats.hits}</div>
              <div style={{ fontSize: '8px', color: '#444', fontWeight: 900 }}>WINS</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '14px', fontWeight: 900, color: '#ff3366' }}>{stats.errors}</div>
              <div style={{ fontSize: '8px', color: '#444', fontWeight: 900 }}>LOSS</div>
            </div>
          </div>
          
          <button 
            onClick={analyzeMoment}
            disabled={isAnalyzing}
            className="action-button"
            style={{ 
              background: isAnalyzing ? 'rgba(255,255,255,0.05)' : 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)', 
              color: '#fff', 
              padding: '12px 30px', 
              borderRadius: '12px', 
              fontWeight: 900, 
              fontSize: '11px',
              border: 'none',
              cursor: isAnalyzing ? 'not-allowed' : 'pointer',
              boxShadow: isAnalyzing ? 'none' : '0 10px 30px rgba(79, 70, 229, 0.4)',
              transition: 'all 0.3s ease',
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}
          >
            {isAnalyzing ? "Processing..." : "Scan Market"}
          </button>
        </div>
      </header>

      <main style={{ 
        display: 'grid', 
        gridTemplateColumns: '1fr 480px', 
        gap: '25px', 
        padding: '25px', 
        height: 'calc(100vh - 80px)'
      }}>
        
        {/* 📺 VIDEO CORE */}
        <div style={{ position: 'relative', borderRadius: '24px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.05)', background: '#000' }}>
          {liveFrame ? (
            <img src={liveFrame} alt="Market" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          ) : (
            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1a1a1a', fontWeight: 900, letterSpacing: '10px' }}>
              INITIALIZING...
            </div>
          )}
          
          {/* Scanner Overlay */}
          <AnimatePresence>
            {isAnalyzing && (
              <motion.div 
                initial={{ top: '0%' }}
                animate={{ top: '100%' }}
                exit={{ opacity: 0 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                style={{ 
                  position: 'absolute', left: 0, width: '100%', height: '2px', 
                  background: 'linear-gradient(90deg, transparent, #0088ff, transparent)',
                  boxShadow: '0 0 40px #0088ff',
                  zIndex: 10
                }}
              />
            )}
          </AnimatePresence>
        </div>

        {/* 🧠 INTELLIGENCE SIDEBAR */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '20px', overflowY: 'auto' }}>
          
          <AnimatePresence mode="wait">
            {currentInsight && (
              <motion.section 
                key={currentInsight.id}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                style={{ 
                  background: 'rgba(10, 10, 15, 0.6)', 
                  backdropFilter: 'blur(30px)',
                  border: '1px solid rgba(255,255,255,0.1)', 
                  borderRadius: '24px', 
                  padding: '30px',
                  boxShadow: '0 30px 60px rgba(0,0,0,0.5)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '25px' }}>
                  <div>
                    <span style={{ fontSize: '10px', color: '#555', fontWeight: 900, textTransform: 'uppercase' }}>Current Signal</span>
                    <h2 style={{ 
                      fontSize: '38px', 
                      margin: 0, 
                      fontWeight: 900,
                      color: currentInsight.operationType === 'COMPRA' ? '#00ff88' : currentInsight.operationType === 'VENDA' ? '#ff3366' : '#fff',
                      textShadow: currentInsight.operationType !== 'AGUARDE' ? `0 0 40px ${currentInsight.operationType === 'COMPRA' ? 'rgba(0,255,136,0.5)' : 'rgba(255,51,102,0.5)'}` : 'none'
                    }}>
                      {currentInsight.operationType}
                    </h2>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '10px', color: '#555', fontWeight: 900 }}>Integrity</span>
                    <div style={{ fontSize: '18px', fontWeight: 900, color: '#0088ff' }}>{(currentInsight.confidence || 0.95 * 100).toFixed(0)}%</div>
                  </div>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)', marginBottom: '25px' }}>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', alignItems: 'center' }}>
                    <Monitor size={12} color="#0088ff" />
                    <span style={{ fontSize: '10px', fontWeight: 900, color: '#0088ff', textTransform: 'uppercase' }}>Tactical Briefing</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '14px', lineHeight: '1.6', color: '#aaa', fontWeight: 400 }}>
                    {currentInsight.explanation}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '15px' }}>
                  <button onClick={() => setStats(s => ({ ...s, hits: s.hits + 1 }))} style={{ flex: 1, padding: '14px', border: '1px solid #00ff88', background: 'rgba(0,255,136,0.05)', color: '#00ff88', borderRadius: '12px', fontSize: '12px', fontWeight: 900, cursor: 'pointer' }}>CONFIRM GAIN</button>
                  <button onClick={() => setStats(s => ({ ...s, errors: s.errors + 1 }))} style={{ flex: 1, padding: '14px', border: '1px solid #ff3366', background: 'rgba(255,51,102,0.05)', color: '#ff3366', borderRadius: '12px', fontSize: '12px', fontWeight: 900, cursor: 'pointer' }}>REPORT LOSS</button>
                </div>
              </motion.section>
            )}
          </AnimatePresence>

          {/* HISTORY LOG */}
          <section style={{ 
            background: 'rgba(5, 5, 5, 0.4)', 
            borderRadius: '24px', 
            border: '1px solid rgba(255,255,255,0.05)', 
            flex: 1, 
            display: 'flex', 
            flexDirection: 'column',
            overflow: 'hidden'
          }}>
            <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '10px', fontWeight: 900, letterSpacing: '2px', color: '#444' }}>NEURAL LOGS</span>
              <Database size={14} color="#222" />
            </div>
            <div style={{ padding: '15px', overflowY: 'auto' }}>
              {insights.map((item, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => setCurrentInsight(item)}
                  style={{ 
                    padding: '12px 18px', 
                    background: 'rgba(255,255,255,0.02)', 
                    borderRadius: '12px', 
                    marginBottom: '10px',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    border: '1px solid transparent',
                    transition: 'border 0.2s'
                  }}
                  whileHover={{ border: '1px solid rgba(0, 136, 255, 0.3)' }}
                >
                  <span style={{ 
                    fontSize: '11px', fontWeight: 900, 
                    color: item.operationType === 'COMPRA' ? '#00ff88' : item.operationType === 'VENDA' ? '#ff3366' : '#fff' 
                  }}>{item.operationType}</span>
                  <span style={{ fontSize: '10px', color: '#444' }}>{item.pattern}</span>
                  <span style={{ fontSize: '10px', color: '#222' }}>{new Date(item.timestamp).toLocaleTimeString()}</span>
                </motion.div>
              ))}
            </div>
          </section>

        </aside>
      </main>

      <style jsx>{`
        .action-button:hover {
          transform: translateY(-2px);
          filter: brightness(1.2);
        }
        @keyframes pulse-dot {
          0% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.5); opacity: 0.5; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes scanner-move {
          0% { top: 0; }
          50% { top: 100%; }
          100% { top: 0; }
        }
        @keyframes pulse-opaque {
          0% { opacity: 0.2; }
          50% { opacity: 1; }
          100% { opacity: 0.2; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
