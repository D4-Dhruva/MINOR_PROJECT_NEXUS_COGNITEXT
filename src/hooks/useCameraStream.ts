import { useRef, useState, useCallback } from 'react';

export interface CameraStreamState {
  isActive: boolean;
  hasPermission: boolean | null;
  error: string | null;
}

export function useCameraStream(videoRef: React.RefObject<HTMLVideoElement>) {
  const streamRef = useRef<MediaStream | null>(null);
  const [state, setState] = useState<CameraStreamState>({
    isActive: false,
    hasPermission: null,
    error: null,
  });

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setState({ isActive: true, hasPermission: true, error: null });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Camera access denied';
      const isDenied = msg.toLowerCase().includes('denied') || msg.toLowerCase().includes('permission');
      setState({
        isActive: false,
        hasPermission: false,
        error: isDenied
          ? 'Camera permission denied. Please allow camera access in your browser settings.'
          : `Camera error: ${msg}`,
      });
    }
  }, [videoRef]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setState((s) => ({ ...s, isActive: false }));
  }, [videoRef]);

  return { state, startCamera, stopCamera };
}
