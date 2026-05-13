import { useRef, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Brain, Wifi, Shield } from 'lucide-react';

import { useCameraStream } from './hooks/useCameraStream';
import { useBlinkDetection } from './hooks/useBlinkDetection';
import { useAssistiveNavigation } from './hooks/useAssistiveNavigation';

import ParticleBackground from './components/ParticleBackground';
import CameraPanel from './components/CameraPanel';
import AssistiveGrid from './components/AssistiveGrid';
import CommandPanel from './components/CommandPanel';
import DeviceControl from './components/DeviceControl';
import CommunicationPanel from './components/CommunicationPanel';

export default function App() {
  const videoRef = useRef<HTMLVideoElement>(null);

  const nav = useAssistiveNavigation();

  const blinkCallbacks = {
    onDoubleBlink: nav.onDoubleBlink,
    onTripleBlink: nav.onTripleBlink,
  };

  const { state: cameraState, startCamera, stopCamera } = useCameraStream(videoRef);
  const blinkState = useBlinkDetection(videoRef, cameraState.isActive, blinkCallbacks);

  // Keyboard fallback
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        nav.onDoubleBlink();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        nav.setHoveredIndex((prev) => (prev - 1 + nav.options.length) % nav.options.length);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        nav.onTripleBlink();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [nav]);

  const handleHover = useCallback(
    (index: number) => nav.setHoveredIndex(index),
    [nav]
  );

  const handleSelect = useCallback(
    (index: number) => {
      nav.setHoveredIndex(index);
      nav.onTripleBlink();
    },
    [nav]
  );

  return (
    <div className="fixed inset-0 bg-slate-950 overflow-hidden" style={{ fontFamily: "'Inter', sans-serif" }}>
      <ParticleBackground />

      {/* Ambient gradients */}
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 1 }}>
        <div className="absolute top-0 left-1/4 w-96 h-64 rounded-full bg-cyan-500/5 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-64 rounded-full bg-teal-500/5 blur-3xl" />
      </div>

      <div className="relative h-full flex flex-col" style={{ zIndex: 2 }}>
        {/* Header */}
        <header className="shrink-0 flex items-center justify-between px-5 py-3 border-b border-white/5 bg-slate-950/80 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 to-teal-500 flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.4)]">
                <Brain className="w-4 h-4 text-slate-900" />
              </div>
              <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-green-400 border-2 border-slate-950 animate-pulse" />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-tight text-white">Cognitext</h1>
              <p className="text-[10px] text-slate-500 tracking-widest uppercase">Neuro-Driven Human Computer Interface</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 text-[10px]">
              <div className="flex items-center gap-1.5">
                <Wifi className="w-3 h-3 text-green-400" />
                <span className="text-slate-400">Neural Link Active</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Shield className="w-3 h-3 text-cyan-400" />
                <span className="text-slate-400">Secure Mode</span>
              </div>
            </div>

            <motion.div
              animate={{ opacity: [1, 0.7, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-semibold ${
                cameraState.isActive
                  ? 'border-green-400/40 bg-green-400/10 text-green-300'
                  : 'border-slate-600/40 bg-slate-800/40 text-slate-500'
              }`}
            >
              <div className={`w-1.5 h-1.5 rounded-full ${cameraState.isActive ? 'bg-green-400' : 'bg-slate-600'}`} />
              {cameraState.isActive ? 'LIVE' : 'OFFLINE'}
            </motion.div>
          </div>
        </header>

        {/* Main 3-column layout */}
        <main className="flex-1 min-h-0 grid grid-cols-[280px_1fr_240px] gap-3 p-3">
          {/* Left: Camera */}
          <div className="min-h-0">
            <CameraPanel
              videoRef={videoRef}
              cameraState={cameraState}
              blinkState={blinkState}
              onStart={startCamera}
              onStop={stopCamera}
            />
          </div>

          {/* Center: Grid + Communication */}
          <div className="min-h-0 flex flex-col gap-3">
            <div className="flex-1 min-h-0">
              <AssistiveGrid
                options={nav.options}
                hoveredIndex={nav.hoveredIndex}
                selectedOption={nav.selectedOption}
                onHover={handleHover}
                onSelect={handleSelect}
              />
            </div>
            <div className="h-40">
              <CommunicationPanel
                messages={nav.messages}
                selectedLabel={nav.selectedOption?.label ?? null}
              />
            </div>
          </div>

          {/* Right: Commands + Devices */}
          <div className="min-h-0 flex flex-col gap-3">
            <div className="flex-1 min-h-0">
              <CommandPanel
                blinkCount={blinkState.blinkCount}
                hoveredOption={nav.options[nav.hoveredIndex]}
                selectedOption={nav.selectedOption}
                actionLogs={nav.actionLogs}
              />
            </div>
            <DeviceControl
              deviceState={nav.deviceState}
              onToggle={nav.toggleDevice}
            />
          </div>
        </main>

        {/* Footer */}
        <footer className="shrink-0 flex items-center justify-between px-5 py-1.5 border-t border-white/5 bg-slate-950/60">
          <p className="text-[10px] text-slate-600">Cognitext v2.0 &mdash; Assistive Interface for Physically Disabled Users</p>
          <div className="flex items-center gap-4 text-[10px] text-slate-600">
            <span>Arrow Keys: Navigate</span>
            <span>Enter: Select</span>
            <span>2 Blinks = Next &bull; 3 Blinks = Select</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
