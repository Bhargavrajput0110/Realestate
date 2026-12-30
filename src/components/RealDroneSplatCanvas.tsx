import React, { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Splat } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { CompletedTowerMesh } from './CompletedTowerMesh';
import type { EllementoUnitId } from './EllementoTowerShowcase';

interface RealDroneSplatCanvasProps {
  autoOrbit: boolean;
  onUserInteract?: () => void;
  onSelectUnit?: (unitId: EllementoUnitId) => void;
}

const DroneCameraRig: React.FC<{ autoOrbit: boolean; onUserInteract?: () => void }> = ({
  autoOrbit,
  onUserInteract,
}) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const dirRef = useRef(1);

  useEffect(() => {
    // Exact gravity-leveled COLMAP mid-arc drone vantage overlooking completed tower + Sevasi Lake + 24m Highway
    camera.position.set(4.8, 3.35, 7.6);
    if (controlsRef.current) {
      controlsRef.current.target.set(0.174, 0.55, -0.016);
      controlsRef.current.update();
    }
  }, [camera]);

  useFrame((_, delta) => {
    const ctrl = controlsRef.current;
    if (!ctrl || !autoOrbit) return;
    const dt = Math.min(delta, 0.05);
    const az = ctrl.getAzimuthalAngle();
    if (az >= 1.72) dirRef.current = -1;
    if (az <= -0.02) dirRef.current = 1;
    ctrl.setAzimuthalAngle(az + dirRef.current * dt * 0.14);
    ctrl.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      enablePan={false}
      rotateSpeed={0.55}
      zoomSpeed={0.75}
      minDistance={5.2}
      maxDistance={12.0}
      minPolarAngle={1.08}
      maxPolarAngle={1.38}
      minAzimuthAngle={-0.05}
      maxAzimuthAngle={1.78}
      onStart={() => onUserInteract?.()}
    />
  );
};

export const RealDroneSplatCanvas: React.FC<RealDroneSplatCanvasProps> = ({
  autoOrbit,
  onUserInteract,
  onSelectUnit,
}) => {
  return (
    <div className="w-full h-full bg-[#b8c6d1]">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ fov: 44, near: 0.1, far: 200, position: [4.8, 3.35, 7.6] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#b8c6d1']} />
        <fog attach="fog" args={['#b8c6d1', 15, 34]} />
        <ambientLight intensity={1.35} />
        <directionalLight position={[8, 14, 10]} intensity={1.45} color="#fff7ea" />
        <directionalLight position={[-6, 8, -8]} intensity={0.45} color="#c8dcff" />

        <Suspense fallback={null}>
          {/* 2K Gravity-Leveled Real Sevasi 3DGS Background (unfinished concrete carved out!) */}
          <Splat src="/splats/ellemento_sevasi_2k_site.splat" chunkSize={32000} alphaTest={0.05} />
          {/* Photoreal-Textured Completed 20-Storey Raamah ELLEMENTO 3D Tower anchored dead-center! */}
          <CompletedTowerMesh onSelectUnit={onSelectUnit} />
        </Suspense>
        <DroneCameraRig autoOrbit={autoOrbit} onUserInteract={onUserInteract} />
      </Canvas>
    </div>
  );
};
