import { useState, useCallback, useRef } from 'react';
import type { AssistiveOption, ActionLog, DeviceState } from '../types';

const OPTIONS: AssistiveOption[] = [
  { id: 'food', label: 'Food', icon: '🍽', message: 'I am hungry. Please bring food.', color: 'from-orange-500/20 to-amber-500/20' },
  { id: 'water', label: 'Water', icon: '💧', message: 'I need water please.', color: 'from-cyan-500/20 to-blue-500/20' },
  { id: 'help', label: 'Help', icon: '🆘', message: 'Please help me immediately.', color: 'from-red-500/20 to-rose-500/20' },
  { id: 'washroom', label: 'Washroom', icon: '🚿', message: 'I need to use the washroom.', color: 'from-teal-500/20 to-emerald-500/20' },
  { id: 'tv', label: 'TV', icon: '📺', message: 'Please turn on the television.', color: 'from-slate-500/20 to-zinc-500/20' },
  { id: 'emergency', label: 'Emergency Bell', icon: '🔔', message: 'EMERGENCY — Call assistance now!', color: 'from-red-600/20 to-orange-600/20' },
  { id: 'bed', label: 'Adjustable Bed', icon: '🛏', message: 'Please adjust my bed position.', color: 'from-sky-500/20 to-blue-500/20' },
  { id: 'wheelchair', label: 'Wheelchair', icon: '♿', message: 'Please bring my wheelchair.', color: 'from-green-500/20 to-teal-500/20' },
];

export function useAssistiveNavigation() {
  const [hoveredIndex, setHoveredIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<AssistiveOption | null>(null);
  const [actionLogs, setActionLogs] = useState<ActionLog[]>([]);
  const [messages, setMessages] = useState<string[]>([]);
  const [deviceState, setDeviceState] = useState<DeviceState>({ led: false, buzzer: false, motor: false });
  const logIdRef = useRef(0);

  const addLog = useCallback((blinkCount: number, action: string, item?: string) => {
    const log: ActionLog = {
      id: String(++logIdRef.current),
      timestamp: new Date(),
      blinkCount,
      action,
      item,
    };
    setActionLogs((prev) => [log, ...prev].slice(0, 20));
  }, []);

  const onDoubleBlink = useCallback(() => {
    setHoveredIndex((prev) => {
      const next = (prev + 1) % OPTIONS.length;
      addLog(2, `moved to ${OPTIONS[next].label}`, OPTIONS[next].label);
      return next;
    });
  }, [addLog]);

  const onTripleBlink = useCallback(() => {
    setHoveredIndex((prev) => {
      const option = OPTIONS[prev];
      setSelectedOption(option);
      setMessages((msgs) => [option.message, ...msgs].slice(0, 10));
      addLog(3, `selected ${option.label}`, option.label);

      if (option.id === 'emergency') {
        setDeviceState({ led: true, buzzer: true, motor: false });
      }
      if (option.id === 'bed') {
        setDeviceState((d) => ({ ...d, motor: true }));
      }
      if (option.id === 'tv') {
        setDeviceState((d) => ({ ...d, led: true }));
      }

      return prev;
    });
  }, [addLog]);

  const toggleDevice = useCallback((device: keyof DeviceState) => {
    setDeviceState((d) => ({ ...d, [device]: !d[device] }));
  }, []);

  return {
    options: OPTIONS,
    hoveredIndex,
    selectedOption,
    actionLogs,
    messages,
    deviceState,
    onDoubleBlink,
    onTripleBlink,
    toggleDevice,
    setHoveredIndex,
  };
}
