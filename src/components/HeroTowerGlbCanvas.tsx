import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Html, OrbitControls, Splat, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { EllementoUnitId } from './EllementoTowerShowcase';

interface HeroTowerGlbCanvasProps {
  mode: 'studio' | 'sevasi-site';
  lighting: 'day' | 'dusk';
  autoOrbit: boolean;
  onUserInteract?: () => void;
  onSelectUnit?: (unitId: EllementoUnitId) => void;
}

const FLOOR_BANDS: { id: EllementoUnitId; label: string; y0: number; y1: number }[] = [
  { id: 'typical-4bhk', label: 'Floors 1–7 · Typical 4BHK', y0: 5.4, y1: 28.1 },
  { id: 'regular-penthouse', label: 'Floors 8–13 · Duplex Penthouse', y0: 28.1, y1: 47.6 },
  { id: 'inverted-penthouse', label: 'Floors 14–17 · Inverted Penthouse', y0: 47.6, y1: 60.6 },
  { id: 'combined-mansion', label: 'Floors 18–20 · Sky Mansion', y0: 60.6, y1: 70.4 },
];

const TowerGlbModel: React.FC<{
  scale: number;
  position: [number, number, number];
  rotationY?: number;
  lighting: 'day' | 'dusk';
  onSelectUnit?: (unitId: EllementoUnitId) => void;
}> = ({ scale, position, rotationY = 0, lighting, onSelectUnit }) => {
  const { scene } = useGLTF('/models/raamah_ellemento_hero_tower.glb');
  const [hoveredUnit, setHoveredUnit] = useState<EllementoUnitId | null>(null);

  const cloned = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (mat && mat.name === 'M_InteriorWarm') {
          mat.emissiveIntensity = lighting === 'dusk' ? 2.4 : 0.35;
        }
        if (mat && (mat.name === 'M_BalconyGlass' || mat.name === 'M_CurtainGlass')) {
          mat.envMapIntensity = 1.65;
          mat.roughness = 0.05;
        }
      }
    });
    return c;
  }, [scene, lighting]);

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <primitive object={cloned} />

      {/* Interactive 3D Floor Bands aligned 1:1 to meter-scale GLB tower */}
      {FLOOR_BANDS.map((b) => {
        const bh = b.y1 - b.y0;
        const cy = (b.y0 + b.y1) * 0.5;
        const active = hoveredUnit === b.id;
        return (
          <group key={b.id} position={[0, cy, 0]}>
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                onSelectUnit?.(b.id);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredUnit(b.id);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                setHoveredUnit((prev) => (prev === b.id ? null : prev));
                document.body.style.cursor = 'auto';
              }}
            >
              <boxGeometry args={[34.0, bh, 22.0]} />
              <meshBasicMaterial
                color="#e6c47a"
                transparent
                opacity={active ? 0.22 : 0.0}
                depthWrite={false}
              />
            </mesh>
            {active && (
              <Html center position={[0, 0, 14]} style={{ pointerEvents: 'none' }}>
                <div className="px-3 py-1 rounded-full bg-[#12100d]/95 border border-[#e6c47a] text-[#e6c47a] text-[10px] font-bold tracking-[0.14em] uppercase shadow-2xl whitespace-nowrap">
                  {b.label} →
                </div>
              </Html>
            )}
          </group>
        );
      })}
    </group>
  );
};

const CameraRig: React.FC<{
  mode: 'studio' | 'sevasi-site';
  autoOrbit: boolean;
  onUserInteract?: () => void;
}> = ({ mode, autoOrbit, onUserInteract }) => {
  const ctrlRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const dirRef = useRef(1);

  useEffect(() => {
    if (mode === 'studio') {
      camera.position.set(62, 46, 98);
      if (ctrlRef.current) {
        ctrlRef.current.target.set(0, 35, 0);
        ctrlRef.current.update();
      }
    } else {
      camera.position.set(4.8, 3.35, 7.6);
      if (ctrlRef.current) {
        ctrlRef.current.target.set(0.174, 0.55, -0.016);
        ctrlRef.current.update();
      }
    }
  }, [camera, mode]);

  useFrame((_, dt) => {
    const ctrl = ctrlRef.current;
    if (!ctrl || !autoOrbit) return;
    const d = Math.min(dt, 0.05);
    if (mode === 'studio') {
      ctrl.setAzimuthalAngle(ctrl.getAzimuthalAngle() + d * 0.22);
    } else {
      const az = ctrl.getAzimuthalAngle();
      if (az >= 1.72) dirRef.current = -1;
      if (az <= -0.02) dirRef.current = 1;
      ctrl.setAzimuthalAngle(az + dirRef.current * d * 0.14);
    }
    ctrl.update();
  });

  return (
    <OrbitControls
      ref={ctrlRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      enablePan={mode === 'studio'}
      rotateSpeed={0.6}
      zoomSpeed={0.8}
      minDistance={mode === 'studio' ? 42 : 5.2}
      maxDistance={mode === 'studio' ? 210 : 12.0}
      minPolarAngle={mode === 'studio' ? 0.25 : 1.08}
      maxPolarAngle={mode === 'studio' ? Math.PI / 2 - 0.04 : 1.38}
      minAzimuthAngle={mode === 'studio' ? -Infinity : -0.05}
      maxAzimuthAngle={mode === 'studio' ? Infinity : 1.78}
      onStart={() => onUserInteract?.()}
    />
  );
};

export const HeroTowerGlbCanvas: React.FC<HeroTowerGlbCanvasProps> = ({
  mode,
  lighting,
  autoOrbit,
  onUserInteract,
  onSelectUnit,
}) => {
  const isDusk = lighting === 'dusk';
  const bg = mode === 'studio' ? (isDusk ? '#161b26' : '#cfdbe6') : '#b8c6d1';

  return (
    <div className="w-full h-full" style={{ background: bg }}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{
          fov: 42,
          near: mode === 'studio' ? 0.5 : 0.1,
          far: mode === 'studio' ? 1200 : 200,
          position: mode === 'studio' ? [62, 46, 98] : [4.8, 3.35, 7.6],
        }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: isDusk ? 1.08 : 1.02,
          powerPreference: 'high-performance',
        }}
      >
        <color attach="background" args={[bg]} />
        {mode === 'sevasi-site' && <fog attach="fog" args={['#b8c6d1', 15, 34]} />}

        {/* Physically-Based Sky IBL Reflections for Real Architectural Glass & Bronze */}
        <Environment preset={isDusk ? 'sunset' : 'city'} environmentIntensity={isDusk ? 0.85 : 1.05} />

        <ambientLight intensity={isDusk ? 0.35 : 0.55} />
        <directionalLight
          castShadow
          position={isDusk ? [-90, 48, 85] : [80, 120, 90]}
          intensity={isDusk ? 2.1 : 2.6}
          color={isDusk ? '#ffb578' : '#fff8ee'}
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-60}
          shadow-camera-right={60}
          shadow-camera-top={90}
          shadow-camera-bottom={-15}
          shadow-bias={-0.0004}
        />
        <directionalLight
          position={[70, 50, -80]}
          intensity={isDusk ? 0.55 : 0.75}
          color={isDusk ? '#6b8ec9' : '#c6dcf8'}
        />

        <Suspense fallback={null}>
          {mode === 'studio' ? (
            <>
              <TowerGlbModel
                scale={1.0}
                position={[0, 0, 0]}
                lighting={lighting}
                onSelectUnit={onSelectUnit}
              />
              {/* Clean Architectural Studio Plinth + Grounded Contact Shadows */}
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
                <circleGeometry args={[180, 64]} />
                <meshStandardMaterial color={isDusk ? '#1f232c' : '#9ea5ad'} roughness={0.92} />
              </mesh>
              <ContactShadows position={[0, 0.02, 0]} opacity={0.55} scale={90} blur={2.2} far={40} />
            </>
          ) : (
            <>
              <Splat src="/splats/ellemento_sevasi_2k_site.splat" chunkSize={32000} alphaTest={0.05} />
              {/* Scale 74.6m GLB tower -> 2.60 Three.js units (scale=0.035) anchored dead-center on carved Sevasi pad! */}
              <TowerGlbModel
                scale={0.035}
                position={[0.174, -0.66, -0.016]}
                rotationY={0.06}
                lighting="day"
                onSelectUnit={onSelectUnit}
              />
            </>
          )}
        </Suspense>

        <CameraRig mode={mode} autoOrbit={autoOrbit} onUserInteract={onUserInteract} />
      </Canvas>
    </div>
  );
};

useGLTF.preload('/models/raamah_ellemento_hero_tower.glb');

