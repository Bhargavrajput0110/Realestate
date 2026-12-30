import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Splat } from '@react-three/drei';
import * as THREE from 'three';
import { ArrowLeft, Compass, RotateCcw } from 'lucide-react';

interface SplatWalkControllerProps {
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number; eyeY: number };
  resetSignal: number;
  keysRef: React.MutableRefObject<Set<string>>;
}

const SplatWalkController: React.FC<SplatWalkControllerProps> = ({ bounds, resetSignal, keysRef }) => {
  const { camera, gl } = useThree();
  const yawRef = useRef(Math.PI);
  const yawVelRef = useRef(0);
  const pitchRef = useRef(0);
  const draggingRef = useRef(false);
  const lastRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    camera.position.set(-0.8, bounds.eyeY, -2.2);
    yawRef.current = Math.PI;
    yawVelRef.current = 0;
    pitchRef.current = 0;
  }, [camera, bounds.eyeY, resetSignal]);

  useEffect(() => {
    const dom = gl.domElement;
    dom.style.touchAction = 'none';

    const onDown = (e: PointerEvent) => {
      draggingRef.current = true;
      yawVelRef.current = 0;
      lastRef.current = { x: e.clientX, y: e.clientY };
    };
    const onMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = e.clientX - lastRef.current.x;
      const dy = e.clientY - lastRef.current.y;
      lastRef.current = { x: e.clientX, y: e.clientY };
      const stepYaw = -dx * 0.0036;
      yawRef.current += stepYaw;
      yawVelRef.current = stepYaw * 0.45;
      pitchRef.current = Math.max(-0.48, Math.min(0.55, pitchRef.current - dy * 0.0032));
    };
    const onUp = () => {
      draggingRef.current = false;
    };
    const onKeyDown = (e: KeyboardEvent) => keysRef.current.add(e.key.toLowerCase());
    const onKeyUp = (e: KeyboardEvent) => keysRef.current.delete(e.key.toLowerCase());
    const onBlur = () => keysRef.current.clear();

    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [camera, gl, bounds.eyeY, keysRef]);

  useFrame((_, dt) => {
    const safeDt = Math.min(dt, 0.05);
    const step = safeDt * 2.2;

    if (!draggingRef.current && Math.abs(yawVelRef.current) > 0.0001) {
      yawRef.current += yawVelRef.current;
      yawVelRef.current *= Math.exp(-9 * safeDt);
    }

    const euler = new THREE.Euler(pitchRef.current, yawRef.current, 0, 'YXZ');
    camera.quaternion.setFromEuler(euler);

    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    forward.y = 0;
    forward.normalize();
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    right.y = 0;
    right.normalize();

    const k = keysRef.current;
    if (k.has('w') || k.has('arrowup')) camera.position.addScaledVector(forward, step);
    if (k.has('s') || k.has('arrowdown')) camera.position.addScaledVector(forward, -step);
    if (k.has('d') || k.has('arrowright')) camera.position.addScaledVector(right, step);
    if (k.has('a') || k.has('arrowleft')) camera.position.addScaledVector(right, -step);

    camera.position.x = Math.max(bounds.minX, Math.min(bounds.maxX, camera.position.x));
    camera.position.z = Math.max(bounds.minZ, Math.min(bounds.maxZ, camera.position.z));
    camera.position.y = bounds.eyeY;
  });

  return null;
};

interface GaussianSplatWalkProps {
  onBack: () => void;
}

export const GaussianSplatWalk: React.FC<GaussianSplatWalkProps> = ({ onBack }) => {
  const [splatUrl, setSplatUrl] = useState<string | null>(null);
  const [checkingDefault, setCheckingDefault] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);
  const keysRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    // Prefer 60fps de-blurred optimized splat first, then HD, then fallback
    fetch('/splats/ellemento_salon_opt.splat?v=60fps', { method: 'HEAD' })
      .then((res) => {
        if (res.ok) {
          setSplatUrl('/splats/ellemento_salon_opt.splat?v=60fps');
          return;
        }
        return fetch('/splats/ellemento_salon_hd.splat?v=42db', { method: 'HEAD' }).then((r2) => {
          if (r2.ok) setSplatUrl('/splats/ellemento_salon_hd.splat?v=42db');
        });
      })
      .catch(() => {})
      .finally(() => setCheckingDefault(false));
  }, []);

  return (
    <div className="w-screen h-screen relative overflow-hidden bg-[#0e0c0a] select-none">
      {/* Clean Luxury Top Bar (Zero developer chrome!) */}
      <div className="absolute top-4 left-4 right-4 z-30 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0e0c09]/90 hover:bg-[#1e1912] text-[#e6c47a] border border-[#e6c47a]/45 text-[10px] font-bold tracking-[0.14em] uppercase cursor-pointer backdrop-blur-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Residence
        </button>

        <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-[#0e0c09]/85 border border-white/15 text-[#f5efe6] text-[10px] font-bold tracking-[0.16em] uppercase backdrop-blur-xl">
          6-DOF Photoreal Free Walk · Double-Height Salon
        </div>

        {splatUrl && (
          <button
            type="button"
            onClick={() => setResetSignal((n) => n + 1)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0e0c09]/90 hover:bg-[#1e1912] text-[#f5efe6] border border-white/15 text-[10px] font-semibold tracking-[0.14em] uppercase cursor-pointer backdrop-blur-xl"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#e6c47a]" />
            Reset View
          </button>
        )}
      </div>

      {splatUrl ? (
        <Canvas
          dpr={1}
          camera={{ fov: 64, near: 0.05, far: 80 }}
          gl={{ antialias: false, powerPreference: 'high-performance' }}
        >
          <color attach="background" args={['#14110e']} />
          <Suspense fallback={null}>
            {/* drei <Splat> negates Y & Z internally (x, -y, -z); +90deg X maps Blender Z-up -> Three.js Y-up */}
            <group rotation={[Math.PI / 2, 0, 0]}>
              <Splat src={splatUrl} alphaTest={0.14} chunkSize={32000} />
            </group>
          </Suspense>
          <SplatWalkController
            bounds={{ minX: -4.2, maxX: 3.6, minZ: -5.2, maxZ: -0.6, eyeY: 1.55 }}
            resetSignal={resetSignal}
            keysRef={keysRef}
          />
        </Canvas>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center text-center px-6 text-[#f5efe6]">
          <p className="text-xs tracking-[0.24em] uppercase text-[#e6c47a] mb-2">
            Raamah ELLEMENTO · 6-DOF Free Walk
          </p>
          <h2 className="text-xl font-semibold mb-3">
            {checkingDefault ? 'Loading Photoreal 3D Salon…' : 'HD Free Walk Scene Not Installed Yet'}
          </h2>
          <p className="text-sm text-[#cfc5b5] max-w-md">
            Place <code className="text-[#e6c47a]">ellemento_salon_hd.splat</code> in{' '}
            <code className="text-[#e6c47a]">public/splats/</code> to enable full 6-DOF photoreal walking.
          </p>
        </div>
      )}

      {/* Sleek On-Screen Walk Pad + Hint (Works on Laptop, Mouse & Touch!) */}
      {splatUrl && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 px-4 py-2 rounded-3xl bg-[#0e0c09]/85 border border-[#e6c47a]/35 backdrop-blur-xl shadow-2xl">
          <div className="grid grid-cols-3 gap-1">
            <div />
            <button
              type="button"
              onPointerDown={() => keysRef.current.add('w')}
              onPointerUp={() => keysRef.current.delete('w')}
              onPointerLeave={() => keysRef.current.delete('w')}
              className="w-9 h-8 rounded-lg bg-[#c8a45d]/20 hover:bg-[#c8a45d] text-[#f7e1b0] hover:text-[#14110c] border border-[#e6c47a]/45 text-[11px] font-bold cursor-pointer"
            >
              ▲
            </button>
            <div />
            <button
              type="button"
              onPointerDown={() => keysRef.current.add('a')}
              onPointerUp={() => keysRef.current.delete('a')}
              onPointerLeave={() => keysRef.current.delete('a')}
              className="w-9 h-8 rounded-lg bg-white/10 hover:bg-[#c8a45d] text-[#f5efe6] hover:text-[#14110c] border border-white/15 text-[11px] font-bold cursor-pointer"
            >
              ◀
            </button>
            <button
              type="button"
              onPointerDown={() => keysRef.current.add('s')}
              onPointerUp={() => keysRef.current.delete('s')}
              onPointerLeave={() => keysRef.current.delete('s')}
              className="w-9 h-8 rounded-lg bg-white/10 hover:bg-[#c8a45d] text-[#f5efe6] hover:text-[#14110c] border border-white/15 text-[11px] font-bold cursor-pointer"
            >
              ▼
            </button>
            <button
              type="button"
              onPointerDown={() => keysRef.current.add('d')}
              onPointerUp={() => keysRef.current.delete('d')}
              onPointerLeave={() => keysRef.current.delete('d')}
              className="w-9 h-8 rounded-lg bg-white/10 hover:bg-[#c8a45d] text-[#f5efe6] hover:text-[#14110c] border border-white/15 text-[11px] font-bold cursor-pointer"
            >
              ▶
            </button>
          </div>
          <div className="flex items-center gap-1.5 text-[#e4dac8] text-[10px] tracking-[0.14em] uppercase pr-1">
            <Compass className="w-3.5 h-3.5 text-[#e6c47a]" />
            WASD / Pad to Walk · Drag 360°
          </div>
        </div>
      )}
    </div>
  );
};
