import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Clock } from 'lucide-react';
import type { ActionLog, AssistiveOption } from '../types';

interface Props {
  blinkCount: number;
  hoveredOption: AssistiveOption;
  selectedOption: AssistiveOption | null;
  actionLogs: ActionLog[];
}

export default function CommandPanel({ blinkCount, hoveredOption, selectedOption, actionLogs }: Props) {
  return (
    <div className="glass-panel p-4 flex flex-col gap-3 h-full">
      <div className="flex items-center gap-2">
        <Terminal className="w-3.5 h-3.5 text-cyan-400" />
        <span className="text-xs font-semibold tracking-widest uppercase text-cyan-300">Command Center</span>
      </div>

      {/* Live status */}
      <div className="grid grid-cols-3 gap-2">
        <div className="stat-card">
          <span className="text-[10px] text-slate-500 mb-0.5">Blinks</span>
          <motion.span
            key={blinkCount}
            initial={{ scale: 1.4, color: '#22d3ee' }}
            animate={{ scale: 1, color: '#67e8f9' }}
            className="text-xl font-black text-cyan-300"
          >
            {blinkCount}
          </motion.span>
        </div>
        <div className="stat-card col-span-2">
          <span className="text-[10px] text-slate-500 mb-0.5">Focused</span>
          <span className="text-xs font-semibold text-amber-300 truncate">{hoveredOption.label}</span>
        </div>
      </div>

      {/* Selected */}
      <AnimatePresence mode="wait">
        {selectedOption ? (
          <motion.div
            key={selectedOption.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="rounded-lg bg-green-500/10 border border-green-500/20 px-3 py-2"
          >
            <p className="text-[10px] text-green-400/70 font-semibold tracking-wider uppercase mb-0.5">Last Selected</p>
            <p className="text-sm font-bold text-green-300">{selectedOption.label}</p>
          </motion.div>
        ) : (
          <motion.div
            key="none"
            className="rounded-lg bg-slate-800/30 border border-white/5 px-3 py-2"
          >
            <p className="text-[10px] text-slate-600">No selection yet</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action log */}
      <div className="flex items-center gap-2">
        <Clock className="w-3 h-3 text-slate-500" />
        <span className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">Action Log</span>
      </div>
      <div className="flex-1 overflow-y-auto space-y-1.5 min-h-0 scrollbar-none">
        <AnimatePresence>
          {actionLogs.map((log) => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-start gap-2 text-[11px] font-mono"
            >
              <span className="text-slate-600 shrink-0 mt-0.5">
                {log.timestamp.toLocaleTimeString('en', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
              <span className={`shrink-0 font-bold ${log.blinkCount === 2 ? 'text-amber-400' : 'text-green-400'}`}>
                {log.blinkCount}x
              </span>
              <span className="text-slate-400 leading-tight">
                {log.blinkCount === 2 ? 'moved to' : 'selected'}{' '}
                <span className="text-cyan-300">{log.item}</span>
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
        {actionLogs.length === 0 && (
          <p className="text-[11px] text-slate-600 italic">Awaiting blink input…</p>
        )}
      </div>
    </div>
  );
}
