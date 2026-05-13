import { motion } from 'framer-motion';
import { Lightbulb, Bell, Cog } from 'lucide-react';
import type { DeviceState } from '../types';

interface Props {
  deviceState: DeviceState;
  onToggle: (device: keyof DeviceState) => void;
}

const DEVICES: { key: keyof DeviceState; label: string; icon: typeof Lightbulb; activeColor: string; glowColor: string }[] = [
  { key: 'led', label: 'LED Light', icon: Lightbulb, activeColor: 'text-yellow-300', glowColor: 'shadow-[0_0_16px_rgba(253,224,71,0.3)]' },
  { key: 'buzzer', label: 'Buzzer', icon: Bell, activeColor: 'text-orange-300', glowColor: 'shadow-[0_0_16px_rgba(251,146,60,0.3)]' },
  { key: 'motor', label: 'Motor', icon: Cog, activeColor: 'text-cyan-300', glowColor: 'shadow-[0_0_16px_rgba(34,211,238,0.3)]' },
];

export default function DeviceControl({ deviceState, onToggle }: Props) {
  return (
    <div className="glass-panel p-4 flex flex-col gap-3">
      <span className="text-xs font-semibold tracking-widest uppercase text-cyan-300">Device Control</span>

      <div className="grid grid-cols-3 gap-2">
        {DEVICES.map(({ key, label, icon: Icon, activeColor, glowColor }) => {
          const active = deviceState[key];
          return (
            <motion.button
              key={key}
              onClick={() => onToggle(key)}
              whileTap={{ scale: 0.94 }}
              aria-pressed={active}
              aria-label={`Toggle ${label}`}
              className={`
                relative flex flex-col items-center gap-2 py-3 px-2 rounded-xl border transition-all duration-300 outline-none focus:ring-2 focus:ring-cyan-400/40
                ${active
                  ? `border-white/20 bg-slate-700/60 ${glowColor}`
                  : 'border-white/5 bg-slate-800/30 hover:border-white/10'
                }
              `}
            >
              <motion.div
                animate={{ rotate: key === 'motor' && active ? 360 : 0 }}
                transition={key === 'motor' && active ? { repeat: Infinity, duration: 2, ease: 'linear' } : {}}
              >
                <Icon className={`w-5 h-5 transition-colors ${active ? activeColor : 'text-slate-500'}`} />
              </motion.div>
              <span className={`text-[10px] font-semibold ${active ? 'text-slate-200' : 'text-slate-500'}`}>
                {label}
              </span>
              {/* Toggle indicator */}
              <div className={`w-6 h-3 rounded-full border transition-all ${active ? 'bg-cyan-400/30 border-cyan-400/50' : 'bg-slate-700 border-white/5'}`}>
                <motion.div
                  animate={{ x: active ? 12 : 2 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  className={`w-2 h-2 rounded-full mt-0.5 ${active ? 'bg-cyan-400' : 'bg-slate-500'}`}
                  style={{ translateY: '-0.5px' }}
                />
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
