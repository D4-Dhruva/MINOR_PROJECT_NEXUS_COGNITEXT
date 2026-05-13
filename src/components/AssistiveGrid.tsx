import { motion, AnimatePresence } from 'framer-motion';
import type { AssistiveOption } from '../types';

interface Props {
  options: AssistiveOption[];
  hoveredIndex: number;
  selectedOption: AssistiveOption | null;
  onHover: (index: number) => void;
  onSelect: (index: number) => void;
}

const ICON_MAP: Record<string, string> = {
  food: '🍽',
  water: '💧',
  help: '🆘',
  washroom: '🚿',
  tv: '📺',
  emergency: '🔔',
  bed: '🛏',
  wheelchair: '♿',
};

export default function AssistiveGrid({ options, hoveredIndex, selectedOption, onHover, onSelect }: Props) {
  return (
    <div className="glass-panel p-4 h-full flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold tracking-widest uppercase text-cyan-300">Assistive Options</span>
        <span className="text-[10px] text-slate-500">
          {hoveredIndex + 1} / {options.length}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-2 flex-1">
        {options.map((opt, i) => {
          const isHovered = hoveredIndex === i;
          const isSelected = selectedOption?.id === opt.id;

          return (
            <motion.button
              key={opt.id}
              onClick={() => onSelect(i)}
              onMouseEnter={() => onHover(i)}
              aria-label={opt.label}
              aria-pressed={isSelected}
              animate={{
                scale: isHovered ? 1.04 : 1,
              }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              className={`
                relative flex flex-col items-center justify-center gap-1.5 rounded-xl p-3
                border transition-all duration-200 outline-none focus:ring-2 focus:ring-cyan-400/50
                ${isHovered
                  ? 'border-cyan-400/60 bg-cyan-400/10 shadow-[0_0_20px_rgba(34,211,238,0.2)]'
                  : isSelected
                  ? 'border-green-400/50 bg-green-400/10'
                  : 'border-white/5 bg-slate-800/40 hover:border-white/10'
                }
              `}
            >
              {/* Animated ring for hovered */}
              <AnimatePresence>
                {isHovered && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="absolute inset-0 rounded-xl border border-cyan-400/30 animate-pulse pointer-events-none"
                  />
                )}
              </AnimatePresence>

              {/* Selected check */}
              {isSelected && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-green-400 flex items-center justify-center"
                >
                  <div className="w-1 h-1 rounded-full bg-slate-900" />
                </motion.div>
              )}

              <span className="text-2xl leading-none select-none">{ICON_MAP[opt.id] ?? opt.icon}</span>

              <span className={`text-[10px] font-semibold text-center leading-tight ${
                isHovered ? 'text-cyan-300' : isSelected ? 'text-green-300' : 'text-slate-300'
              }`}>
                {opt.label}
              </span>

              {/* Hover progress ring - simulates selection progress */}
              {isHovered && (
                <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="w-1 h-1 rounded-full bg-cyan-400/30" />
                  ))}
                </div>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-[10px] text-slate-500">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded border border-cyan-400/60 bg-cyan-400/10" />
          <span>Focused</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded border border-green-400/50 bg-green-400/10" />
          <span>Selected</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded border border-white/5 bg-slate-800/40" />
          <span>Inactive</span>
        </div>
      </div>
    </div>
  );
}
