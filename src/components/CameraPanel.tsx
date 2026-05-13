import { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, CameraOff, Eye, EyeOff, Activity, Zap } from 'lucide-react';
import type { BlinkState } from '../types';
import type { CameraStreamState } from '../hooks/useCameraStream';

interface Props {
  videoRef: React.RefObject<HTMLVideoElement>;
  cameraState: CameraStreamState;
  blinkState: BlinkState;
  onStart: () => void;
  onStop: () => void;
}

const MODE_LABELS: Record<string, string> = {
  idle: 'Idle',
  tracking: 'Tracking',
  hover: 'Hover',
  selected: 'Selected',
};

const MODE_COLORS: Record<string, string> = {
  idle: 'text-slate-400',
  tracking: 'text-cyan-400',
  hover: 'text-amber-400',
  selected: 'text-green-400',
};

export default function CameraPanel({ videoRef, cameraState, blinkState, onStart, onStop }: Props) {
  const pulseRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!blinkState.isEyeOpen && pulseRef.current) {
      pulseRef.current.style.opacity = '1';
      setTimeout(() => {
        if (pulseRef.current) pulseRef.current.style.opacity = '0';
      }, 200);
    }
  }, [blinkState.isEyeOpen]);

  return (
    <div className="glass-panel flex flex-col gap-3 p-4 h-full">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${cameraState.isActive ? 'bg-green-400 animate-pulse' : 'bg-slate-500'}`} />
          <span className="text-xs font-semibold tracking-widest uppercase text-cyan-300">Camera Feed</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={`text-xs font-mono ${MODE_COLORS[blinkState.mode]}`}>
            {MODE_LABELS[blinkState.mode]}
          </span>
          <div className={`w-1.5 h-1.5 rounded-full ${blinkState.mode === 'tracking' ? 'bg-cyan-400 animate-pulse' : blinkState.mode === 'selected' ? 'bg-green-400' : 'bg-slate-500'}`} />
        </div>
      </div>

      {/* Video feed */}
      <div className="relative rounded-xl overflow-hidden bg-slate-900/80 aspect-video border border-white/5">
        <video
          ref={videoRef}
          className="w-full h-full object-cover scale-x-[-1]"
          muted
          playsInline
        />
        {!cameraState.isActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
            <CameraOff className="w-8 h-8 text-slate-600" />
            <span className="text-xs text-slate-500">Camera inactive</span>
          </div>
        )}
        {cameraState.isActive && (
          <>
            {/* Corner brackets */}
            <div className="absolute top-2 left-2 w-5 h-5 border-t-2 border-l-2 border-cyan-400/60 rounded-tl" />
            <div className="absolute top-2 right-2 w-5 h-5 border-t-2 border-r-2 border-cyan-400/60 rounded-tr" />
            <div className="absolute bottom-2 left-2 w-5 h-5 border-b-2 border-l-2 border-cyan-400/60 rounded-bl" />
            <div className="absolute bottom-2 right-2 w-5 h-5 border-b-2 border-r-2 border-cyan-400/60 rounded-br" />
            {/* Blink flash */}
            <div
              ref={pulseRef}
              className="absolute inset-0 bg-cyan-400/10 transition-opacity duration-100 opacity-0 pointer-events-none"
            />
          </>
        )}
      </div>

      {/* Permission error */}
      <AnimatePresence>
        {cameraState.error && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="rounded-lg bg-red-500/10 border border-red-500/20 px-3 py-2 text-xs text-red-300"
          >
            {cameraState.error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2">
        <div className="stat-card">
          <Eye className="w-3.5 h-3.5 text-cyan-400 mb-0.5" />
          <span className="text-[10px] text-slate-400">Eye</span>
          <span className={`text-xs font-bold ${blinkState.isEyeOpen ? 'text-green-400' : 'text-amber-400'}`}>
            {blinkState.isEyeOpen ? 'OPEN' : 'CLOSED'}
          </span>
        </div>
        <div className="stat-card">
          <Zap className="w-3.5 h-3.5 text-cyan-400 mb-0.5" />
          <span className="text-[10px] text-slate-400">Blinks</span>
          <span className="text-base font-black text-cyan-300">{blinkState.blinkCount}</span>
        </div>
        <div className="stat-card">
          <Activity className="w-3.5 h-3.5 text-cyan-400 mb-0.5" />
          <span className="text-[10px] text-slate-400">Confidence</span>
          <span className="text-xs font-bold text-cyan-300">
            {cameraState.isActive ? `${Math.round(blinkState.confidence * 100)}%` : '--'}
          </span>
        </div>
      </div>

      {/* Confidence bar */}
      {cameraState.isActive && (
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] text-slate-500">
            <span>TRACKING CONFIDENCE</span>
            <span className="text-cyan-400">{Math.round(blinkState.confidence * 100)}%</span>
          </div>
          <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-cyan-500 to-teal-400 rounded-full"
              animate={{ width: `${blinkState.confidence * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      )}

      {/* Control button */}
      <button
        onClick={cameraState.isActive ? onStop : onStart}
        className={`flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-xs font-semibold transition-all duration-200 ${
          cameraState.isActive
            ? 'bg-red-500/15 border border-red-500/30 text-red-300 hover:bg-red-500/25'
            : 'bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/25'
        }`}
      >
        {cameraState.isActive ? <CameraOff className="w-3.5 h-3.5" /> : <Camera className="w-3.5 h-3.5" />}
        {cameraState.isActive ? 'Stop Camera' : 'Start Camera'}
      </button>

      {/* Blink guide */}
      <div className="rounded-lg bg-slate-800/40 border border-white/5 px-3 py-2 space-y-1">
        <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-500 mb-1">Blink Controls</p>
        <div className="flex items-center gap-2">
          <span className="text-cyan-400 font-mono font-bold text-xs">2x</span>
          <span className="text-slate-400 text-xs">Blink → Move to next option</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-green-400 font-mono font-bold text-xs">3x</span>
          <span className="text-slate-400 text-xs">Blink → Select option</span>
        </div>
      </div>

      {/* Eye open/closed indicator */}
      <div className="flex items-center justify-center gap-3">
        {[true, false].map((isOpen) => (
          <div key={String(isOpen)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all ${
            blinkState.isEyeOpen === isOpen && cameraState.isActive
              ? 'border-cyan-400/50 bg-cyan-400/10'
              : 'border-white/5 bg-transparent opacity-30'
          }`}>
            {isOpen ? <Eye className="w-3 h-3 text-cyan-400" /> : <EyeOff className="w-3 h-3 text-cyan-400" />}
            <span className="text-[10px] text-cyan-300">{isOpen ? 'Open' : 'Closed'}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
