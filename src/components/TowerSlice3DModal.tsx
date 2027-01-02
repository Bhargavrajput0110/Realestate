import React, { Suspense, useMemo, useRef, useState } from 'react';
import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import {
  ArrowRight,
  Building2,
  ChevronDown,
  ChevronUp,
  Layers,
  Pause,
  Play,
  RotateCw,
  Scissors,
  Sparkles,
  Trees,
  X,
} from 'lucide-react';
import { ALL_20_FLOORS, getFloorInfo } from './TowerElevatorRail';
import { FLOOR_SIGNATURE_NAMES, type EllementoUnitId } from './EllementoTowerShowcase';
import { CAD_UNIT_SCHEDULES } from '../data/cadDimensions';
import { luxurySound } from '../utils/luxurySound';

interface TowerSlice3DModalProps {
  open: boolean;
  initialFloor?: number;
  onClose: () => void;
  onEnterFloor: (unitId: EllementoUnitId, floorNumber: number) => void;
}

const FLOOR_H = 0.62;
const TOWER_W = 5.6;
const TOWER_D = 3.6;

function getPlanTextureForUnit(unitId: EllementoUnitId): string {
  if (unitId === 'regular-penthouse') return '/ue5-panos/floorplan_3d_5bhk_lower.jpg';
  if (unitId === 'inverted-penthouse') return '/ellemento-layouts/pro_layout_inverted_lower.jpg';
  if (unitId === 'combined-mansion') return '/ellemento-layouts/pro_layout_combined_6180.jpg';
  return '/ellemento-layouts/pro_layout_typical_4bhk.jpg';
}

const PODIUM_PINS: { id: string; label: string; pos: [number, number, number] }[] = [
  { id: 'club', label: 'Pergola Clubhouse & Pool', pos: [-4.6, 1.3, 4.4] },
  { id: 'lawn', label: 'Central Palm Lawn & Gazebo', pos: [0, 1.0, 4.8] },
  { id: 'court', label: 'Tennis Court & Kids Play', pos: [4.8, 1.0, 4.4] },
  { id: 'park', label: 'Corner Park & 4-Lane Road', pos: [-7.2, 0.9, 2.2] },
  { id: 'lake', label: 'Sevasi Lakefront', pos: [0.0, 0.6, 9.6] },
];

/** Animated Floor Slice Group: floors above `slicedFloor` smoothly glide upward and vanish in 3D! */
const SlicedTowerScene: React.FC<{
  slicedFloor: number; // 0 = Podium Masterplan, 1..20 = Active floor
  onSelectFloor: (f: number) => void;
}> = ({ slicedFloor, onSelectFloor }) => {
  const upperCapRef = useRef<THREE.Group>(null);
  const activeUnitId = slicedFloor > 0 ? getFloorInfo(slicedFloor).unitId : 'typical-4bhk';
  const planUrl = getPlanTextureForUnit(activeUnitId);
  const planTex = useLoader(THREE.TextureLoader, planUrl);
  planTex.colorSpace = THREE.SRGBColorSpace;
  planTex.anisotropy = 4;

  // Surrounding muted urban context blocks (Bandra Heights architectural massing feel!)
  const cityBlocks = useMemo(() => {
    const blocks: { x: number; z: number; w: number; d: number; h: number }[] = [];
    const ring = [
      [-12, -10, 3.6, 3.2, 4.2],
      [-7.5, -12, 4.2, 3.0, 5.8],
      [-2.0, -13, 3.8, 3.4, 3.6],
      [4.5, -12, 4.6, 3.2, 6.2],
      [10.5, -10, 3.8, 3.8, 4.8],
      [12.5, -3.5, 3.4, 4.2, 5.2],
      [13.0, 2.5, 3.6, 3.6, 3.4],
      [-12.5, -3.5, 3.4, 4.0, 4.5],
      [-12.8, 2.8, 3.8, 3.2, 2.8],
      [10.5, 8.2, 4.0, 3.0, 2.4],
      [-10.5, 8.8, 3.6, 3.2, 2.2],
    ];
    for (const [x, z, w, d, h] of ring) blocks.push({ x, z, w, d, h });
    return blocks;
  }, []);

  useFrame((_, delta) => {
    if (!upperCapRef.current) return;
    const targetLift = slicedFloor < 20 ? 3.2 : 0;
    upperCapRef.current.position.y = THREE.MathUtils.lerp(
      upperCapRef.current.position.y,
      targetLift,
      Math.min(1, delta * 5.5)
    );
  });

  const activeTopY = slicedFloor > 0 ? 0.55 + slicedFloor * FLOOR_H : 0.55;

  return (
    <group>
      {/* Ground Terrain Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[56, 56]} />
        <meshStandardMaterial color="#161513" roughness={0.92} metalness={0.05} />
      </mesh>

      {/* Sevasi Lakefront Reflective Water Basin in Foreground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 10.5]}>
        <planeGeometry args={[32, 9.5]} />
        <meshPhysicalMaterial
          color="#163242"
          roughness={0.14}
          metalness={0.35}
          clearcoat={0.8}
          clearcoatRoughness={0.12}
        />
      </mesh>

      {/* Exact Physical Scale-Model Podium & Amenity Layout */}
      <group position={[0, 0, 0]}>
        {/* Main Compound Paver Plinth */}
        <mesh position={[0, 0.28, 1.6]} castShadow receiveShadow>
          <boxGeometry args={[14.2, 0.56, 10.6]} />
          <meshStandardMaterial color="#2a2621" roughness={0.68} metalness={0.18} />
        </mesh>
        <mesh position={[0, 0.57, 1.6]} receiveShadow>
          <boxGeometry args={[13.8, 0.06, 10.2]} />
          <meshStandardMaterial color="#c8bba6" roughness={0.78} metalness={0.05} />
        </mesh>
        {/* Front-Left: Pergola Clubhouse Pavilion + Blue Swimming Pool */}
        <mesh position={[-4.8, 1.05, 4.4]} castShadow receiveShadow>
          <boxGeometry args={[2.3, 0.9, 3.4]} />
          <meshStandardMaterial color="#e6dfd3" roughness={0.52} />
        </mesh>
        <mesh position={[-4.8, 1.54, 4.4]}>
          <boxGeometry args={[2.5, 0.08, 3.6]} />
          <meshStandardMaterial color="#6e563a" roughness={0.35} metalness={0.72} />
        </mesh>
        <mesh position={[-2.8, 0.62, 4.2]}>
          <boxGeometry args={[1.2, 0.05, 2.8]} />
          <meshPhysicalMaterial color="#3ea4c7" roughness={0.08} metalness={0.2} clearcoat={1} />
        </mesh>
        {/* Front-Center: Lush Central Palm Lawn + Gazebo */}
        <mesh position={[0, 0.61, 4.4]}>
          <boxGeometry args={[3.8, 0.05, 3.8]} />
          <meshStandardMaterial color="#386228" roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.05, 2.8]} castShadow>
          <boxGeometry args={[1.5, 0.08, 1.1]} />
          <meshStandardMaterial color="#8c7248" roughness={0.35} metalness={0.75} />
        </mesh>
        {/* Front-Right: Multi-Sport Tennis Court + Kids Play */}
        <mesh position={[4.6, 0.61, 4.4]}>
          <boxGeometry args={[3.0, 0.05, 3.8]} />
          <meshStandardMaterial color="#7a3b2e" roughness={0.78} />
        </mesh>
        <mesh position={[4.6, 0.72, 4.4]}>
          <boxGeometry args={[2.8, 0.16, 0.04]} />
          <meshStandardMaterial color="#f5f1ea" roughness={0.5} />
        </mesh>
        {/* Green-Edged Elevated Podium Canopy */}
        <mesh position={[0, 0.76, 1.9]}>
          <boxGeometry args={[TOWER_W + 0.6, 0.22, 0.28]} />
          <meshStandardMaterial color="#2e5922" roughness={0.85} />
        </mesh>
      </group>

      {/* Surrounding Muted Urban Context Massing */}
      {cityBlocks.map((b, idx) => (
        <mesh key={idx} position={[b.x, b.h / 2, b.z]} castShadow receiveShadow>
          <boxGeometry args={[b.w, b.h, b.d]} />
          <meshStandardMaterial color="#232220" roughness={0.88} metalness={0.08} />
        </mesh>
      ))}

      {/* Lower Remaining Tower Storeys (Floors 1 .. slicedFloor) */}
      {ALL_20_FLOORS.map((f) => {
        const floorNum = f.floorNumber;
        if (floorNum > slicedFloor) return null;
        const y = 0.55 + (floorNum - 0.5) * FLOOR_H;
        const isCurrent = floorNum === slicedFloor;
        const isSkyGarden = floorNum === 14 || floorNum === 15 || floorNum === 16;
        return (
          <group
            key={floorNum}
            position={[0, y, 0]}
            onClick={(e) => {
              e.stopPropagation();
              luxurySound.playFloorTick(floorNum);
              onSelectFloor(floorNum);
            }}
          >
            {/* Travertine Floor Slab & Core */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[TOWER_W, FLOOR_H - 0.06, TOWER_D]} />
              <meshStandardMaterial
                color={isCurrent ? '#efe4d0' : '#cfc2ae'}
                roughness={0.62}
                metalness={0.06}
              />
            </mesh>
            {/* Dark Bronze Slab Edge Band */}
            <mesh position={[0, FLOOR_H / 2 - 0.02, 0]}>
              <boxGeometry args={[TOWER_W + 0.12, 0.06, TOWER_D + 0.12]} />
              <meshStandardMaterial
                color={isCurrent ? '#f2d590' : '#4a3d2f'}
                emissive={isCurrent ? '#e6c47a' : '#000000'}
                emissiveIntensity={isCurrent ? 0.55 : 0}
                roughness={0.35}
                metalness={0.7}
              />
            </mesh>
            {/* Panoramic Front Glass Balcony Glazing */}
            <mesh position={[0, 0, TOWER_D / 2 + 0.03]}>
              <boxGeometry args={[TOWER_W - 0.45, FLOOR_H - 0.16, 0.04]} />
              <meshPhysicalMaterial
                color={isCurrent ? '#ffe5b0' : '#9cc2d9'}
                emissive={isCurrent ? '#d9a452' : '#263847'}
                emissiveIntensity={isCurrent ? 0.35 : 0.15}
                roughness={0.12}
                metalness={0.35}
              />
            </mesh>
            {/* Double-Height Green Sky Garden Pockets */}
            {isSkyGarden && (
              <mesh position={[0, 0, TOWER_D / 2 + 0.07]}>
                <boxGeometry args={[1.6, FLOOR_H - 0.12, 0.14]} />
                <meshStandardMaterial color="#3c6b36" roughness={0.85} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Exposed Furnished 3D Floorplate Directly On Top of the Sliced Floor! */}
      {slicedFloor > 0 && (
        <group position={[0, activeTopY + 0.04, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[TOWER_W - 0.12, TOWER_D - 0.12]} />
            <meshStandardMaterial map={planTex} roughness={0.72} metalness={0.05} />
          </mesh>
          {/* Glowing Golden Cutaway Perimeter Frame */}
          <mesh position={[0, 0.12, -TOWER_D / 2 + 0.06]}>
            <boxGeometry args={[TOWER_W - 0.08, 0.24, 0.08]} />
            <meshStandardMaterial color="#e6c47a" roughness={0.35} metalness={0.7} />
          </mesh>
          <mesh position={[-TOWER_W / 2 + 0.06, 0.12, 0]}>
            <boxGeometry args={[0.08, 0.24, TOWER_D - 0.08]} />
            <meshStandardMaterial color="#e6c47a" roughness={0.35} metalness={0.7} />
          </mesh>
          <mesh position={[TOWER_W / 2 - 0.06, 0.12, 0]}>
            <boxGeometry args={[0.08, 0.24, TOWER_D - 0.08]} />
            <meshStandardMaterial color="#e6c47a" roughness={0.35} metalness={0.7} />
          </mesh>
          {/* Front Low-Iron Glass Sky Terrace Rail */}
          <mesh position={[0, 0.11, TOWER_D / 2 - 0.04]}>
            <boxGeometry args={[TOWER_W - 0.12, 0.22, 0.04]} />
            <meshPhysicalMaterial color="#b8dcf2" transparent opacity={0.45} roughness={0.08} />
          </mesh>
        </group>
      )}

      {/* Ghosted Translucent Upper Floors Lifting Away Above Slice (Bandra Heights Effect!) */}
      <group ref={upperCapRef}>
        {slicedFloor < 20 &&
          ALL_20_FLOORS.filter((f) => f.floorNumber > slicedFloor).map((f) => {
            const y = 0.55 + (f.floorNumber - 0.5) * FLOOR_H;
            return (
              <mesh key={f.floorNumber} position={[0, y, 0]}>
                <boxGeometry args={[TOWER_W, FLOOR_H - 0.06, TOWER_D]} />
                <meshStandardMaterial
                  color="#d8cbb8"
                  transparent
                  opacity={0.14}
                  wireframe={false}
                  depthWrite={false}
                />
              </mesh>
            );
          })}
        {/* 21F Crown Pergola */}
        {slicedFloor === 20 && (
          <mesh position={[0, 0.55 + 20.3 * FLOOR_H, 0]} castShadow>
            <boxGeometry args={[TOWER_W + 0.2, 0.35, TOWER_D + 0.2]} />
            <meshStandardMaterial color="#a68346" roughness={0.35} metalness={0.8} />
          </mesh>
        )}
      </group>

      {/* Podium & Site Amenity Floating Pins when in Podium Masterplan Mode */}
      {slicedFloor === 0 &&
        PODIUM_PINS.map((pin) => (
          <Html key={pin.id} position={pin.pos} center zIndexRange={[20, 0]}>
            <div className="px-2.5 py-1 rounded-full bg-[#100f0d]/92 border border-[#e6c47a]/75 text-[#f7e1b0] text-[9.5px] font-semibold tracking-[0.1em] uppercase whitespace-nowrap shadow-xl flex items-center gap-1.5 pointer-events-none">
              <span className="w-1.5 h-1.5 rounded-full bg-[#e6c47a]" />
              {pin.label}
            </div>
          </Html>
        ))}
    </group>
  );
};

export const TowerSlice3DModal: React.FC<TowerSlice3DModalProps> = ({
  open,
  initialFloor = 12,
  onClose,
  onEnterFloor,
}) => {
  const [slicedFloor, setSlicedFloor] = useState<number>(initialFloor);
  const [renderMode, setRenderMode] = useState<'cycles-slice' | 'cycles-orbit' | 'webgl'>('cycles-slice');
  const [orbitAutoSpin, setOrbitAutoSpin] = useState(true);
  const sliceVidRef = useRef<HTMLVideoElement | null>(null);
  const orbitVidRef = useRef<HTMLVideoElement | null>(null);
  const orbitDragRef = useRef<{ active: boolean; lastX: number }>({ active: false, lastX: 0 });

  // Smoothly scrub the 63-frame Cycles OptiX Cut-Slice video to match `slicedFloor` (0..20)
  useEffect(() => {
    if (!open || renderMode !== 'cycles-slice') return;
    const vid = sliceVidRef.current;
    if (!vid) return;
    let rafId = 0;
    const tick = () => {
      if (vid.readyState >= 2 && vid.duration > 0) {
        const targetTime = ((slicedFloor * 3 + 1.2) / 63) * vid.duration;
        const diff = targetTime - vid.currentTime;
        if (Math.abs(diff) > 0.025) {
          vid.currentTime += diff * 0.22;
          rafId = requestAnimationFrame(tick);
        } else {
          vid.currentTime = Math.min(vid.duration - 0.02, Math.max(0, targetTime));
        }
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [open, renderMode, slicedFloor]);

  if (!open) return null;

  const isPodium = slicedFloor === 0;
  const floorInfo = getFloorInfo(isPodium ? 1 : slicedFloor);
  const sig = FLOOR_SIGNATURE_NAMES[isPodium ? 1 : slicedFloor];
  const cad = CAD_UNIT_SCHEDULES[floorInfo.unitId];

  return (
    <div className="fixed inset-0 z-[78] bg-[#070605]/95 backdrop-blur-2xl flex flex-col text-white select-none">
      {/* Header */}
      <div className="px-5 sm:px-7 py-3.5 border-b border-white/10 bg-[#0d0c0a]/90 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#e6c47a]/15 border border-[#e6c47a]/50 flex items-center justify-center shrink-0">
            <Scissors className="w-4 h-4 text-[#e6c47a]" />
          </div>
          <div>
            <div className="text-[9px] font-bold tracking-[0.26em] uppercase text-[#e6c47a]">
              Interactive 3D Cutaway Slice · RAAMAH_ELLEMENTO_18.12.26.dwg
            </div>
            <h2 className="font-serif-editorial text-xl sm:text-2xl font-light text-white leading-tight">
              {isPodium
                ? 'Ground Podium, Clubhouse & Sevasi Masterplan'
                : `Floor ${String(slicedFloor).padStart(2, '0')} — ${sig?.name ?? floorInfo.unitLabel}`}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center p-0.5 rounded-full bg-white/[0.06] border border-white/15">
            <button
              type="button"
              onClick={() => setRenderMode('cycles-slice')}
              className={`px-3 py-1 rounded-full text-[9.5px] font-bold tracking-[0.12em] uppercase cursor-pointer transition-all ${
                renderMode === 'cycles-slice' ? 'bg-[#e6c47a] text-[#141210]' : 'text-white/80 hover:text-white'
              }`}
            >
              Ultra-Real Slice
            </button>
            <button
              type="button"
              onClick={() => setRenderMode('cycles-orbit')}
              className={`px-3 py-1 rounded-full text-[9.5px] font-bold tracking-[0.12em] uppercase cursor-pointer transition-all ${
                renderMode === 'cycles-orbit' ? 'bg-[#e6c47a] text-[#141210]' : 'text-white/80 hover:text-white'
              }`}
            >
              360° Cycles Orbit
            </button>
            <button
              type="button"
              onClick={() => setRenderMode('webgl')}
              className={`px-3 py-1 rounded-full text-[9.5px] font-bold tracking-[0.12em] uppercase cursor-pointer transition-all ${
                renderMode === 'webgl' ? 'bg-white text-[#141210]' : 'text-white/80 hover:text-white'
              }`}
            >
              Live 3D
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              luxurySound.playFloorTick(0);
              setRenderMode('cycles-slice');
              setSlicedFloor(0);
            }}
            className={`px-3.5 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.14em] uppercase flex items-center gap-1.5 cursor-pointer border transition-all ${
              isPodium
            className={`px-3 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.14em] uppercase flex items-center gap-1.5 cursor-pointer border transition-all ${
              isPodium && renderMode !== 'cycles-orbit'
                ? 'bg-white text-[#141210] border-white'
                : 'bg-white/[0.05] text-white/85 border-white/15 hover:border-[#e6c47a]'
            }`}
          >
            <Trees className="w-3.5 h-3.5" />
            Podium &amp; Amenities
            Podium
          </button>

          <button
            type="button"
            onClick={() => {
              luxurySound.playFloorTick(20);
              setRenderMode('cycles-slice');
              setSlicedFloor(20);
            }}
            className={`px-3.5 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.14em] uppercase flex items-center gap-1.5 cursor-pointer border transition-all ${
              slicedFloor === 20
            className={`px-3 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.14em] uppercase flex items-center gap-1.5 cursor-pointer border transition-all ${
              slicedFloor === 20 && renderMode !== 'cycles-orbit'
                ? 'bg-white text-[#141210] border-white'
                : 'bg-white/[0.05] text-white/85 border-white/15 hover:border-[#e6c47a]'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            Full 20F Tower
            20F
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center cursor-pointer transition-colors"
            aria-label="Close 3D Tower Slice"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Split: 3D Slice Canvas + Right Floor Slicer & CAD Specs */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1fr_320px]">
        {/* Left: Real Three.js 3D Tower Cutaway Canvas */}
        {/* Left: Ultra-Real Cycles 3D Cut-Slice / 360° Cycles Orbit / Live Three.js 3D */}
        <div
          className="relative min-h-[55vh]"
          className="relative min-h-[55vh] flex items-center justify-center overflow-hidden"
          style={{
            background:
              'radial-gradient(ellipse 75% 65% at 50% 45%, rgba(230,196,122,0.12) 0%, rgba(12,11,9,0.96) 70%, #070605 100%)',
          }}
        >
          <Canvas
            shadows
            dpr={[1, 1.5]}
            camera={{ position: [12.5, 13.5, 16.5], fov: 36, near: 0.1, far: 150 }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
          >
            <ambientLight intensity={0.62} color="#fff7eb" />
            <directionalLight
              position={[16, 24, 14]}
              intensity={1.55}
              color="#fff1d6"
              castShadow
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
            />
            <directionalLight position={[-14, 12, -10]} intensity={0.45} color="#b7d3f2" />
            <Suspense fallback={null}>
              <SlicedTowerScene slicedFloor={slicedFloor} onSelectFloor={setSlicedFloor} />
            </Suspense>
            <OrbitControls
              enableDamping
              dampingFactor={0.07}
              minDistance={8}
              maxDistance={34}
              maxPolarAngle={Math.PI * 0.46}
              target={[0, isPodium ? 1.0 : Math.min(9.5, slicedFloor * FLOOR_H * 0.72), 0]}
            />
          </Canvas>
          {renderMode === 'cycles-slice' ? (
            <div className="relative w-full h-full flex items-center justify-center">
              <video
                ref={sliceVidRef}
                src="/ellemento-drone/tower_slice_scrub.mp4"
                muted
                playsInline
                preload="auto"
                onError={() => setRenderMode('webgl')}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 left-4 px-3.5 py-1.5 rounded-full bg-[#0d0c0a]/78 border border-[#e6c47a]/45 backdrop-blur-xl text-[10px] font-bold tracking-[0.18em] uppercase text-[#f2d590] pointer-events-none">
                {isPodium ? 'Level 0 · Podium Clubhouse & Pool' : `Floor ${String(slicedFloor).padStart(2, '0')} Sliced Open · ${cad.superBuiltUp}`}
              </div>
            </div>
          ) : renderMode === 'cycles-orbit' ? (
            <div
              className="relative w-full h-full flex items-center justify-center cursor-grab active:cursor-grabbing"
              onPointerDown={(e) => {
                orbitDragRef.current = { active: true, lastX: e.clientX };
                setOrbitAutoSpin(false);
                orbitVidRef.current?.pause();
              }}
              onPointerMove={(e) => {
                if (!orbitDragRef.current.active || !orbitVidRef.current || !orbitVidRef.current.duration) return;
                const dx = e.clientX - orbitDragRef.current.lastX;
                orbitDragRef.current.lastX = e.clientX;
                const dur = orbitVidRef.current.duration;
                let next = (orbitVidRef.current.currentTime + (dx / 420) * dur) % dur;
                if (next < 0) next += dur;
                orbitVidRef.current.currentTime = next;
              }}
              onPointerUp={() => {
                orbitDragRef.current.active = false;
              }}
              onPointerLeave={() => {
                orbitDragRef.current.active = false;
              }}
            >
              <video
                ref={orbitVidRef}
                src="/ellemento-drone/tower_360_orbit_ultra.mp4"
                autoPlay
                loop
                muted
                playsInline
                onError={() => setRenderMode('webgl')}
                className="w-full h-full object-cover pointer-events-none"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  const v = orbitVidRef.current;
                  if (!v) return;
                  if (v.paused) {
                    v.play();
                    setOrbitAutoSpin(true);
                  } else {
                    v.pause();
                    setOrbitAutoSpin(false);
                  }
                }}
                className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-[#0d0c0a]/78 hover:bg-[#1a1610] border border-white/15 text-[#f2d590] text-[10px] font-semibold tracking-[0.14em] uppercase flex items-center gap-1.5 cursor-pointer backdrop-blur-xl"
              >
                {orbitAutoSpin ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                {orbitAutoSpin ? 'Pause Orbit' : 'Auto Orbit'}
              </button>
            </div>
          ) : (
            <Canvas
              shadows
              dpr={[1, 1.5]}
              camera={{ position: [12.5, 13.5, 16.5], fov: 36, near: 0.1, far: 150 }}
              gl={{ antialias: true, powerPreference: 'high-performance' }}
            >
              <ambientLight intensity={0.62} color="#fff7eb" />
              <directionalLight
                position={[16, 24, 14]}
                intensity={1.55}
                color="#fff1d6"
                castShadow
                shadow-mapSize-width={1024}
                shadow-mapSize-height={1024}
              />
              <directionalLight position={[-14, 12, -10]} intensity={0.45} color="#b7d3f2" />
              <Suspense fallback={null}>
                <SlicedTowerScene slicedFloor={slicedFloor} onSelectFloor={setSlicedFloor} />
              </Suspense>
              <OrbitControls
                enableDamping
                dampingFactor={0.07}
                minDistance={8}
                maxDistance={34}
                maxPolarAngle={Math.PI * 0.46}
                target={[0, isPodium ? 1.0 : Math.min(9.5, slicedFloor * FLOOR_H * 0.72), 0]}
              />
            </Canvas>
          )}

          {/* Bottom Interaction Hint */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-[#0d0c0a]/80 border border-white/14 backdrop-blur-xl text-[9.5px] font-semibold tracking-[0.16em] uppercase text-white/80 flex items-center gap-2 pointer-events-none whitespace-nowrap">
            <RotateCw className="w-3 h-3 text-[#e6c47a]" />
            Drag to orbit 360° · Click any floor on tower to slice open
            {renderMode === 'cycles-slice'
              ? 'Drag Floor Slider on right to slice the Cycles-rendered tower floor by floor'
              : renderMode === 'cycles-orbit'
              ? 'Drag left or right to orbit the ray-traced 20-storey tower 360°'
              : 'Drag to orbit 360° · Click any floor on tower to slice open'}
          </div>
        </div>

        {/* Right: Floor Slicer Controls + Exact CAD Room Dimensions */}
        <aside className="border-t lg:border-t-0 lg:border-l border-white/10 bg-[#0c0b09]/95 flex flex-col min-h-0">
          {/* Floor Slider + Stepper */}
          <div className="p-4 border-b border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[9.5px] font-bold tracking-[0.22em] uppercase text-[#e6c47a] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                Slice Tower Level
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setSlicedFloor((f) => Math.max(0, f - 1))}
                  className="w-7 h-7 rounded-full bg-white/10 hover:bg-white hover:text-[#141210] flex items-center justify-center cursor-pointer transition-colors"
                  aria-label="Slice lower floor"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-bold tabular-nums w-12 text-center text-[#f2d590]">
                  {isPodium ? 'PODIUM' : `F${slicedFloor}`}
                </span>
                <button
                  type="button"
                  onClick={() => setSlicedFloor((f) => Math.min(20, f + 1))}
                  className="w-7 h-7 rounded-full bg-white/10 hover:bg-white hover:text-[#141210] flex items-center justify-center cursor-pointer transition-colors"
                  aria-label="Slice higher floor"
                >
                  <ChevronUp className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <input
              type="range"
              min={0}
              max={20}
              step={1}
              value={slicedFloor}
              onChange={(e) => {
                const v = parseInt(e.target.value, 10);
                luxurySound.playFloorTick(v);
                setSlicedFloor(v);
              }}
              className="w-full accent-[#e6c47a] cursor-pointer"
              aria-label="Slice Floor Slider"
            />

            <div className="flex items-center justify-between text-[9px] text-white/50 uppercase tracking-wider">
              <span>Podium</span>
              <span>4BHK (1–7)</span>
              <span>Duplex (8–17)</span>
              <span>Crown (18–20)</span>
            </div>
          </div>

          {/* Exact CAD Room Dimensions Schedule */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
            {isPodium ? (
              <div className="space-y-2.5">
                <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#e6c47a]">
                  Podium &amp; Ground Masterplan
                </div>
                {[
                  ['Infinity Edge Pool & Deck', 'Overlooking Sevasi Greens'],
                  ['Podium Clubhouse & Lounge', 'Indoor Games · Banquet · Café'],
                  ['Grand Palm Drop-Off Portico', 'Double-Height Arrival Lobby'],
                  ['Yoga Lawn & Sports Courts', 'Landscaped Wellness Sanctuary'],
                  ['Sevasi Lakefront Frontage', 'Permanent Unobstructed Water View'],
                ].map(([title, sub]) => (
                  <div
                    key={title}
                    className="px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/10"
                  >
                    <div className="text-xs font-semibold text-white">{title}</div>
                    <div className="text-[10px] text-white/60 mt-0.5">{sub}</div>
                  </div>
                ))}
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-[9.5px] font-bold tracking-[0.2em] uppercase text-[#e6c47a]">
                    AutoCAD Room Sizes
                  </span>
                  <span className="text-[9.5px] font-semibold text-white/75">{cad.superBuiltUp}</span>
                </div>
                <div className="text-[10px] text-white/55">{cad.reraCarpet}</div>
                <div className="divide-y divide-white/[0.07] rounded-xl bg-white/[0.03] border border-white/10 overflow-hidden">
                  {cad.rooms.map((r) => (
                    <div key={r.room} className="px-3 py-2 flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-white/85 truncate">{r.room}</span>
                      <span className="font-semibold text-[#f2d590] tabular-nums whitespace-nowrap">
                        {r.size}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Primary CTA */}
          <div className="p-4 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                const targetF = isPodium ? 11 : slicedFloor;
                const targetInfo = getFloorInfo(targetF);
                onClose();
                onEnterFloor(targetInfo.unitId, targetInfo.floorNumber);
              }}
              className="w-full py-3 rounded-full bg-white hover:bg-[#f2d590] text-[#141210] text-[11px] font-bold tracking-[0.16em] uppercase flex items-center justify-center gap-2 cursor-pointer shadow-lg transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {isPodium ? 'Enter Signature Duplex (F11)' : `Enter Floor ${slicedFloor} · 6K Walk`}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};

