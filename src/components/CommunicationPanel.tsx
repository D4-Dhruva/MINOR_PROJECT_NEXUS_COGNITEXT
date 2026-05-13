import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Mic } from 'lucide-react';

interface Props {
  messages: string[];
  selectedLabel: string | null;
}

export default function CommunicationPanel({ messages, selectedLabel }: Props) {
  return (
    <div className="glass-panel p-4 flex flex-col gap-3 h-full">
      <div className="flex items-center gap-2">
        <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
        <span className="text-xs font-semibold tracking-widest uppercase text-cyan-300">Thought-to-Text</span>
        {selectedLabel && (
          <div className="ml-auto flex items-center gap-1">
            <Mic className="w-3 h-3 text-green-400 animate-pulse" />
            <span className="text-[10px] text-green-400">Live</span>
          </div>
        )}
      </div>

      {/* Latest message large display */}
      <AnimatePresence mode="wait">
        {messages[0] ? (
          <motion.div
            key={messages[0]}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-xl bg-gradient-to-br from-cyan-500/10 to-teal-500/5 border border-cyan-500/20 px-4 py-3"
          >
            <p className="text-[10px] font-semibold tracking-wider uppercase text-cyan-400/60 mb-1">Current Output</p>
            <p className="text-sm font-semibold text-slate-100 leading-relaxed">"{messages[0]}"</p>
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            className="rounded-xl bg-slate-800/30 border border-white/5 px-4 py-3"
          >
            <p className="text-sm text-slate-600 italic">Select an option to generate a message…</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* History */}
      <div className="flex-1 overflow-y-auto space-y-1.5 min-h-0 scrollbar-none">
        <AnimatePresence>
          {messages.slice(1).map((msg, i) => (
            <motion.div
              key={`${msg}-${i}`}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              className="px-3 py-1.5 rounded-lg bg-slate-800/30 border border-white/5"
            >
              <p className="text-xs text-slate-400">"{msg}"</p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
