export type BlinkMode = 'idle' | 'tracking' | 'hover' | 'selected';

export interface BlinkState {
  blinkCount: number;
  mode: BlinkMode;
  confidence: number;
  isEyeOpen: boolean;
  lastBlinkTime: number;
}

export interface AssistiveOption {
  id: string;
  label: string;
  icon: string;
  message: string;
  color: string;
}

export interface ActionLog {
  id: string;
  timestamp: Date;
  blinkCount: number;
  action: string;
  item?: string;
}

export interface DeviceState {
  led: boolean;
  buzzer: boolean;
  motor: boolean;
}
