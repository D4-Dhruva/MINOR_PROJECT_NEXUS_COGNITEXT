import { useRef, useState, useCallback, useEffect } from 'react';
import type { BlinkState } from '../types';

const EAR_THRESHOLD = 0.21;
const BLINK_COOLDOWN_MS = 350;
const SEQUENCE_TIMEOUT_MS = 1500;
const MIN_BLINK_DURATION_MS = 60;
const MAX_BLINK_DURATION_MS = 450;

// MediaPipe Face Mesh eye landmark indices
const LEFT_EYE_IDX = [33, 160, 158, 133, 153, 144];
const RIGHT_EYE_IDX = [362, 385, 387, 263, 373, 380];

type Pt = { x: number; y: number };

function dist(a: Pt, b: Pt) {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

function calcEAR(pts: Pt[]) {
  const v = dist(pts[1], pts[5]) + dist(pts[2], pts[4]);
  const h = 2 * dist(pts[0], pts[3]);
  return h === 0 ? 1 : v / h;
}

export interface BlinkDetectionCallbacks {
  onDoubleBlink: () => void;
  onTripleBlink: () => void;
}

type FaceMeshInstance = {
  setOptions: (o: Record<string, unknown>) => void;
  onResults: (cb: (r: FaceMeshResults) => void) => void;
  send: (input: { image: HTMLVideoElement }) => Promise<void>;
  close: () => void;
};

type FaceMeshResults = {
  multiFaceLandmarks?: Array<Array<{ x: number; y: number; z: number }>>;
};

export function useBlinkDetection(
  videoRef: React.RefObject<HTMLVideoElement>,
  isActive: boolean,
  callbacks: BlinkDetectionCallbacks
) {
  const [blinkState, setBlinkState] = useState<BlinkState>({
    blinkCount: 0,
    mode: 'idle',
    confidence: 0,
    isEyeOpen: true,
    lastBlinkTime: 0,
  });

  const faceMeshRef = useRef<FaceMeshInstance | null>(null);
  const animFrameRef = useRef<number>(0);
  const blinkCountRef = useRef(0);
  const lastBlinkTimeRef = useRef(0);
  const sequenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const eyeClosedRef = useRef(false);
  const eyeClosedAtRef = useRef(0);
  const loadedRef = useRef(false);
  const processingRef = useRef(false);
  const callbacksRef = useRef(callbacks);
  callbacksRef.current = callbacks;

  // Canvas for fallback pixel analysis
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);

  const fireSequence = useCallback((count: number) => {
    if (sequenceTimerRef.current) clearTimeout(sequenceTimerRef.current);
    blinkCountRef.current = count;
    setBlinkState((s) => ({ ...s, blinkCount: count }));

    sequenceTimerRef.current = setTimeout(() => {
      const final = blinkCountRef.current;
      if (final === 2) {
        callbacksRef.current.onDoubleBlink();
        setBlinkState((s) => ({ ...s, mode: 'hover', blinkCount: 0 }));
      } else if (final >= 3) {
        callbacksRef.current.onTripleBlink();
        setBlinkState((s) => ({ ...s, mode: 'selected', blinkCount: 0 }));
      }
      blinkCountRef.current = 0;
      setTimeout(
        () => setBlinkState((s) => ({ ...s, mode: 'tracking', blinkCount: 0 })),
        600
      );
    }, SEQUENCE_TIMEOUT_MS);
  }, []);

  const handleEAR = useCallback(
    (ear: number, confidence: number) => {
      const isOpen = ear > EAR_THRESHOLD;
      const now = Date.now();

      setBlinkState((s) => ({ ...s, isEyeOpen: isOpen, confidence }));

      if (!isOpen && !eyeClosedRef.current) {
        eyeClosedRef.current = true;
        eyeClosedAtRef.current = now;
      } else if (isOpen && eyeClosedRef.current) {
        eyeClosedRef.current = false;
        const duration = now - eyeClosedAtRef.current;
        if (
          duration >= MIN_BLINK_DURATION_MS &&
          duration <= MAX_BLINK_DURATION_MS &&
          now - lastBlinkTimeRef.current >= BLINK_COOLDOWN_MS
        ) {
          lastBlinkTimeRef.current = now;
          fireSequence(blinkCountRef.current + 1);
        }
      }
    },
    [fireSequence]
  );

  const initMediaPipe = useCallback(async () => {
    if (loadedRef.current) return;
    loadedRef.current = true;

    try {
      // Dynamically inject MediaPipe script tags so we don't need npm packages
      await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js');
      await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js');

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const FaceMeshCls = (window as any).FaceMesh;
      if (!FaceMeshCls) throw new Error('FaceMesh not found on window');

      const fm: FaceMeshInstance = new FaceMeshCls({
        locateFile: (f: string) =>
          `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${f}`,
      });

      fm.setOptions({
        maxNumFaces: 1,
        refineLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      fm.onResults((results: FaceMeshResults) => {
        processingRef.current = false;
        if (!results.multiFaceLandmarks?.length) {
          setBlinkState((s) => ({ ...s, confidence: 0 }));
          return;
        }
        const lm = results.multiFaceLandmarks[0];
        const leftEAR = calcEAR(LEFT_EYE_IDX.map((i) => lm[i]));
        const rightEAR = calcEAR(RIGHT_EYE_IDX.map((i) => lm[i]));
        handleEAR((leftEAR + rightEAR) / 2, 0.92);
      });

      faceMeshRef.current = fm;
      setBlinkState((s) => ({ ...s, mode: 'tracking', confidence: 0.5 }));
    } catch {
      // MediaPipe unavailable — run pixel fallback
      setBlinkState((s) => ({ ...s, mode: 'tracking', confidence: 0.4 }));
    }
  }, [handleEAR]);

  const pixelFallback = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) return;
    if (!offscreenRef.current) {
      offscreenRef.current = document.createElement('canvas');
    }
    const c = offscreenRef.current;
    c.width = 80;
    c.height = 60;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, 80, 60);

    // Sample two eye regions (upper third of frame, left and right quarters)
    const sampleRegion = (x: number, y: number, w: number, h: number) => {
      const d = ctx.getImageData(x, y, w, h).data;
      let sum = 0;
      for (let i = 0; i < d.length; i += 4) {
        sum += (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114);
      }
      return sum / (d.length / 4);
    };

    const left = sampleRegion(8, 14, 20, 10);
    const right = sampleRegion(52, 14, 20, 10);
    const avg = (left + right) / 2;

    // Normalize: typical open eye brightness > 90 in front-lit conditions
    const pseudoEAR = avg > 85 ? 0.3 : 0.12;
    handleEAR(pseudoEAR, 0.4);
  }, [videoRef, handleEAR]);

  const loop = useCallback(async () => {
    if (!isActive) return;
    const video = videoRef.current;
    if (video && video.readyState >= 2) {
      if (faceMeshRef.current && !processingRef.current) {
        processingRef.current = true;
        try {
          await faceMeshRef.current.send({ image: video });
        } catch {
          processingRef.current = false;
          pixelFallback();
        }
      } else if (!faceMeshRef.current) {
        pixelFallback();
      }
    }
    animFrameRef.current = requestAnimationFrame(loop);
  }, [isActive, videoRef, pixelFallback]);

  useEffect(() => {
    if (isActive) {
      initMediaPipe();
      animFrameRef.current = requestAnimationFrame(loop);
    } else {
      cancelAnimationFrame(animFrameRef.current);
      if (sequenceTimerRef.current) clearTimeout(sequenceTimerRef.current);
      blinkCountRef.current = 0;
      eyeClosedRef.current = false;
      setBlinkState({ blinkCount: 0, mode: 'idle', confidence: 0, isEyeOpen: true, lastBlinkTime: 0 });
    }
    return () => {
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [isActive, loop, initMediaPipe]);

  return blinkState;
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.crossOrigin = 'anonymous';
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(s);
  });
}
