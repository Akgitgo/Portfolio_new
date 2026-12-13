import { useCallback, useEffect, useRef, useState } from 'react';
import type { HandLandmarker } from '@mediapipe/tasks-vision';

/**
 * Hand-tracking HUD. Simulated by default (mouse-driven skeleton, no permissions);
 * the camera and MediaPipe are only touched after "Enable camera" is clicked.
 * Video is processed in the page and never sent anywhere.
 */

// Keep the version in step with package.json
const WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0/wasm';
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

const LIME = '#b6ff3c';
const MIN_INFER_GAP = 33; // ms, i.e. at most 30 inferences a second

type Point = [number, number];
type Gesture = 'OPEN' | 'PINCH' | 'POINT';
type Mode = 'sim' | 'starting' | 'camera';

const BONES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [0, 17], [17, 18], [18, 19], [19, 20],
];

// Simulated poses, in units of hand height, relative to the pointer (the pinch point)
const OPEN_POSE: Point[] = [
  [0.14, 0.82],
  [-0.02, 0.7], [-0.14, 0.54], [-0.19, 0.36], [-0.17, 0.18],
  [0.03, 0.4], [0.03, 0.19], [0.03, 0.04], [0.03, -0.11],
  [0.17, 0.38], [0.2, 0.13], [0.22, -0.04], [0.24, -0.19],
  [0.29, 0.42], [0.35, 0.2], [0.39, 0.05], [0.42, -0.08],
  [0.38, 0.49], [0.48, 0.33], [0.55, 0.22], [0.61, 0.11],
];
const PINCH_JOINTS: Record<number, Point> = {
  2: [-0.15, 0.48], 3: [-0.12, 0.24], 4: [-0.01, 0.02],
  6: [-0.03, 0.2], 7: [-0.02, 0.08], 8: [0.01, 0],
};
const CURL_JOINTS: Record<number, Point> = {
  10: [0.19, 0.24], 11: [0.17, 0.36], 12: [0.15, 0.46],
  14: [0.31, 0.3], 15: [0.28, 0.41], 16: [0.25, 0.5],
  18: [0.43, 0.39], 19: [0.39, 0.48], 20: [0.35, 0.55],
};

const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const mix = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Extended = fingertip farther from the wrist than its middle joint. */
function isPointing(p: Point[]): boolean {
  const extended = (tip: number) => dist(p[tip], p[0]) > dist(p[tip - 2], p[0]);
  return extended(8) && !extended(12) && !extended(16) && !extended(20);
}

function cameraError(err: unknown): string {
  const name = (err as { name?: string })?.name;
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'Camera permission denied.';
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'No camera found.';
  if (name === 'NotReadableError') return 'The camera is in use by another app.';
  return 'Could not start the camera.';
}

export default function HandHud({ actions }: { actions: string[] }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const gestureRef = useRef<HTMLElement>(null);
  const actionRef = useRef<HTMLElement>(null);
  const fpsRef = useRef<HTMLElement>(null);

  const [mode, setMode] = useState<Mode>('sim');
  const [error, setError] = useState('');
  const [last, setLast] = useState('');

  const modeRef = useRef<Mode>('sim');
  const streamRef = useRef<MediaStream | null>(null);
  const trackerRef = useRef<HandLandmarker | null>(null);
  const sessionRef = useRef(0); // bumped on every stop, so late async work is discarded
  const mouseRef = useRef<{ x: number; y: number; down: boolean } | null>(null);

  const changeMode = useCallback((next: Mode) => {
    modeRef.current = next;
    setMode(next);
  }, []);

  /** Releases the camera and the model. Safe to call at any time. */
  const release = useCallback(() => {
    sessionRef.current++;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    trackerRef.current?.close();
    trackerRef.current = null;
  }, []);

  const stopCamera = useCallback(() => {
    release();
    changeMode('sim');
  }, [release, changeMode]);

  const startCamera = async () => {
    setError('');
    release();
    const session = sessionRef.current;
    const stale = () => session !== sessionRef.current;

    if (!navigator.mediaDevices?.getUserMedia) {
      setError('This browser cannot open a camera here (HTTPS is required). Staying in simulated mode.');
      return;
    }
    changeMode('starting');

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
    } catch (err) {
      if (stale()) return;
      setError(`${cameraError(err)} Staying in simulated mode.`);
      changeMode('sim');
      return;
    }
    // Stopped or closed while the permission prompt was open
    if (stale()) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    streamRef.current = stream;

    try {
      const video = videoRef.current!;
      video.srcObject = stream;
      await video.play();

      const { FilesetResolver, HandLandmarker } = await import('@mediapipe/tasks-vision');
      const files = await FilesetResolver.forVisionTasks(WASM_URL);
      const create = (delegate: 'GPU' | 'CPU') =>
        HandLandmarker.createFromOptions(files, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate },
          runningMode: 'VIDEO',
          numHands: 1,
        });
      const tracker = await create('GPU').catch(() => create('CPU'));
      if (stale()) {
        tracker.close();
        return;
      }
      trackerRef.current = tracker;
      // The camera can be unplugged or revoked mid-session
      stream.getVideoTracks()[0].onended = () => {
        setError('The camera stopped. Back to simulated mode.');
        stopCamera();
      };
      changeMode('camera');
    } catch {
      if (stale()) return;
      setError('Hand tracking failed to load. Camera released; staying in simulated mode.');
      stopCamera();
    }
  };

  // Release on unmount, when leaving the page, and when the tab is hidden
  useEffect(() => {
    const onHide = () => {
      if (modeRef.current !== 'sim') stopCamera();
    };
    const onVisibility = () => document.hidden && onHide();
    window.addEventListener('pagehide', onHide);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', onHide);
      document.removeEventListener('visibilitychange', onVisibility);
      release();
    };
  }, [release, stopCamera]);

  // Render loop: builds 21 points from the mouse or the camera, then draws them
  useEffect(() => {
    const stage = stageRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    let raf = 0;
    let w = 0;
    let h = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = stage.clientWidth;
      h = stage.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    resize();

    let pinchAmount = 0;
    let curlAmount = 0;
    let pinched = false;
    let target: HTMLElement | null = null;
    let hand: Point[] | null = null;

    let lastVideoTime = -1;
    let lastInfer = 0;
    let inferCost = 0;
    let frames = 0;
    let fpsSince = performance.now();
    let drawnMode: Mode = modeRef.current;

    const setTarget = (el: HTMLElement | null) => {
      if (el === target) return;
      target?.removeAttribute('data-hover');
      el?.setAttribute('data-hover', '1');
      target = el;
    };

    /** Button inside the HUD under a stage-relative point. */
    const hit = ([x, y]: Point) => {
      const r = stage.getBoundingClientRect();
      const el = document.elementFromPoint(r.left + x, r.top + y)?.closest<HTMLElement>('button');
      return el && stage.parentElement!.contains(el) ? el : null;
    };

    const simulate = (): Point[] => {
      const m = mouseRef.current;
      const at: Point = m ? [m.x, m.y] : [w * 0.5, h * 0.4];
      pinchAmount += ((m?.down ? 1 : 0) - pinchAmount) * 0.35;
      curlAmount += ((target && !m?.down ? 1 : 0) - curlAmount) * 0.25;
      const size = h * 0.55;
      return OPEN_POSE.map((open, i) => {
        let p = open;
        if (PINCH_JOINTS[i]) p = mix(p, PINCH_JOINTS[i], pinchAmount);
        if (CURL_JOINTS[i]) p = mix(p, CURL_JOINTS[i], curlAmount);
        return [at[0] + p[0] * size, at[1] + p[1] * size];
      });
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      if (!hand) return;
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(182,255,60,.55)';
      ctx.shadowColor = LIME;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      BONES.forEach(([a, b]) => {
        ctx.moveTo(...hand![a]);
        ctx.lineTo(...hand![b]);
      });
      ctx.stroke();
      ctx.fillStyle = LIME;
      hand.forEach(([x, y], i) => {
        ctx.beginPath();
        ctx.arc(x, y, i === 4 || i === 8 ? 5 : 3.5, 0, Math.PI * 2);
        ctx.fill();
      });
      const pointer = mix(hand[4], hand[8], 0.5);
      ctx.beginPath();
      ctx.arc(pointer[0], pointer[1], pinched ? 9 : 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
    };

    const write = (el: HTMLElement | null, text: string) => {
      if (el && el.textContent !== text) el.textContent = text;
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const live = modeRef.current === 'camera';
      if (modeRef.current !== drawnMode) {
        drawnMode = modeRef.current;
        hand = null;
        pinched = false;
        frames = 0;
        fpsSince = now;
        setTarget(null);
        write(fpsRef.current, '–');
        write(gestureRef.current, 'NO HAND');
        write(actionRef.current, '—');
      }

      let fresh = false;
      if (live) {
        const video = videoRef.current!;
        const tracker = trackerRef.current;
        // Slow devices: leave at least as long idle as the last inference took
        const gap = Math.min(500, Math.max(MIN_INFER_GAP, inferCost * 2));
        if (tracker && video.readyState >= 2 && video.currentTime !== lastVideoTime && now - lastInfer >= gap) {
          lastVideoTime = video.currentTime;
          lastInfer = now;
          const started = performance.now();
          const found = tracker.detectForVideo(video, started).landmarks[0];
          inferCost = performance.now() - started;
          // Mirrored, to match the selfie view
          hand = found ? found.map((p): Point => [(1 - p.x) * w, p.y * h]) : null;
          fresh = true;
        }
      } else {
        hand = simulate();
        fresh = true;
      }
      if (!fresh) return;
      frames++;

      let gesture: Gesture | null = null;
      if (hand) {
        // Thumb-to-index distance relative to palm size, with hysteresis
        const ratio = dist(hand[4], hand[8]) / Math.max(1, dist(hand[0], hand[9]));
        const was = pinched;
        pinched = live ? ratio < (was ? 0.5 : 0.32) : Boolean(mouseRef.current?.down);
        const under = hit(mix(hand[4], hand[8], 0.5));
        setTarget(under);
        // The mouse already clicks natively; only a real pinch needs a synthetic click
        if (live && pinched && !was) under?.click();
        gesture = pinched ? 'PINCH' : isPointing(hand) ? 'POINT' : 'OPEN';
      } else {
        pinched = false;
        setTarget(null);
      }

      draw();
      write(gestureRef.current, gesture ?? 'NO HAND');
      write(actionRef.current, gesture ? (pinched ? 'click' : 'hover') : '—');
      if (now - fpsSince >= 500) {
        write(fpsRef.current, String(Math.round((frames * 1000) / (now - fpsSince))));
        frames = 0;
        fpsSince = now;
      }
    };
    raf = requestAnimationFrame(tick);

    const onUp = () => {
      if (mouseRef.current) mouseRef.current.down = false;
    };
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, []);

  const track = (e: React.PointerEvent, down?: boolean) => {
    const r = stageRef.current!.getBoundingClientRect();
    mouseRef.current = {
      x: e.clientX - r.left,
      y: e.clientY - r.top,
      down: down ?? mouseRef.current?.down ?? false,
    };
  };

  return (
    <div className="hh">
      <div className="hh-readouts mono">
        <span>gesture <b ref={gestureRef}>OPEN</b></span>
        <span>action <b ref={actionRef}>hover</b></span>
        <span>fps <b ref={fpsRef}>–</b></span>
      </div>

      <div
        ref={stageRef}
        className="hh-stage"
        onPointerMove={(e) => track(e)}
        onPointerDown={(e) => e.button === 0 && track(e, true)}
      >
        <video ref={videoRef} className="hh-video" muted playsInline hidden={mode !== 'camera'} />
        <canvas ref={canvasRef} className="hh-canvas" aria-hidden="true" />
        <div className="hh-targets">
          {actions.map((a) => (
            <button key={a} type="button" className="hh-target mono" onClick={() => setLast(a)}>
              {a}
            </button>
          ))}
        </div>
      </div>

      <p className="hh-caption mono" role="status">
        {mode === 'camera' ? 'live camera - pinch to click' : 'simulated hand - hold click to pinch'}
        {last && ` · last: ${last}`}
      </p>

      <div className="hh-controls">
        {mode === 'sim' ? (
          <button type="button" className="btn ghost sm" onClick={startCamera}>
            Enable camera
          </button>
        ) : (
          <button type="button" className="btn sm" onClick={stopCamera}>
            {mode === 'starting' ? 'Cancel camera' : 'Stop camera'}
          </button>
        )}
        <small>
          Runs entirely in your browser: no video leaves your device, nothing is recorded or uploaded.
        </small>
      </div>
      {mode === 'starting' && <p className="hh-note mono" role="status">Starting camera and hand model…</p>}
      {error && <p className="hh-note mono" role="alert">{error}</p>}
    </div>
  );
}
