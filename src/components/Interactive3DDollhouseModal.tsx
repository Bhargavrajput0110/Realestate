import React, { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useLoader } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Layers, Pause, Play, RotateCw, Ruler, X } from 'lucide-react';
import { CAD_UNIT_SCHEDULES } from '../data/cadDimensions';
import type { EllementoUnitId } from './EllementoTowerShowcase';

export interface DollhousePin {
  id: string;
  label: string;
  left: number; // %
  top: number; // %
  isCurrent?: boolean;
}

export interface DollhouseLevel {
  label: string;
  src: string;
  pins: DollhousePin[];
}

interface Interactive3DDollhouseModalProps {
  badge: string;
  title: string;
  levels: DollhouseLevel[];
  activeLevelIdx: number;
  turntableVideoSrc?: string;
  onChangeLevel: (idx: number) => void;
  onSelectPin: (pinId: string) => void;
  onClose: () => void;
}

interface WallSeg {
  x: number;
  z: number;
  w: number;
  d: number;
  h?: number;
  glass?: boolean;
}

/** Real 3D Architectural Cutaway Massing (extruded walls, glass terrace railings, structural plinth) */
function getUnitWalls(src: string): WallSeg[] {
  const s = src.toLowerCase();
  const W = 14.0;
  const D = 8.4;

  // Perimeter structural shell + clean terrace glass wall along front (-Z)
  const base: WallSeg[] = [
    // Back structural wall (+Z)
    { x: 0, z: D / 2, w: W, d: 0.24, h: 2.3 },
    // Left structural wall (-X)
    { x: -W / 2, z: 0, w: 0.24, d: D, h: 2.3 },
    // Right structural wall (+X)
    { x: W / 2, z: 0, w: 0.24, d: D, h: 2.3 },
    // Front low-iron glass terrace railing (-Z)
    { x: 0, z: -D / 2, w: W - 0.3, d: 0.08, h: 1.05, glass: true },
  ];

  if (s.includes('5bhk_upper')) {
    return [
      ...base,
      // Left Kid's suite enclosure
      { x: -3.8, z: -1.1, w: 0.2, d: 5.4, h: 2.1 },
      { x: -5.4, z: 1.5, w: 3.2, d: 0.2, h: 2.1 },
      // Right Master suite enclosure
      { x: 3.6, z: -1.1, w: 0.2, d: 5.4, h: 2.1 },
      { x: 5.3, z: 1.5, w: 3.4, d: 0.2, h: 2.1 },
      // Mezzanine glass balustrade overlooking double-height void
      { x: -0.1, z: 0.6, w: 7.2, d: 0.08, h: 1.05, glass: true },
    ];
  }

  if (s.includes('combined_6180')) {
    return [
      ...base,
      // Grand central spine separating living/dining/billiards from bedrooms & kitchen
      { x: 0, z: 0.6, w: 12.6, d: 0.2, h: 2.0 },
      { x: -3.4, z: -1.5, w: 0.2, d: 4.2, h: 2.0 },
      { x: 3.4, z: -1.5, w: 0.2, d: 4.2, h: 2.0 },
      { x: -2.2, z: 2.4, w: 0.2, d: 3.4, h: 2.0 },
      { x: 2.8, z: 2.4, w: 0.2, d: 3.4, h: 2.0 },
    ];
  }

  // Default / Regular Duplex Lower / Typical 4BHK / Inverted Duplex
  return [
    ...base,
    // Panoramic sliding glass curtain wall separating living salon from sky terrace
    { x: 0, z: -2.5, w: 7.2, d: 0.08, h: 2.15, glass: true },
    // Left bedroom wing partition
    { x: -3.6, z: 0.3, w: 0.2, d: 7.6, h: 2.15 },
    { x: -5.3, z: 0.5, w: 3.4, d: 0.2, h: 2.0 },
    // Right guest bedroom wing partition
    { x: 3.6, z: 0.3, w: 0.2, d: 7.6, h: 2.15 },
    { x: 5.3, z: 0.5, w: 3.4, d: 0.2, h: 2.0 },
    // Center spine dividing Salon from Kitchen/WFH
    { x: -0.2, z: 0.9, w: 6.4, d: 0.2, h: 2.05 },
    { x: -1.2, z: 2.5, w: 0.18, d: 3.2, h: 2.0 },
  ];
}

const ArchitecturalDollhouse3D: React.FC<{
  level: DollhouseLevel;
  onSelectPin: (pinId: string) => void;
}> = ({ level, onSelectPin }) => {
  const tex = useLoader(THREE.TextureLoader, level.src);
  useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
  }, [tex]);

  const W = 14.0;
  const D = 8.4;
  const walls = useMemo(() => getUnitWalls(level.src), [level.src]);

  return (
    <group position={[0, -0.4, 0]}>
      {/* Dark Brushed-Bronze Architectural Base Plinth */}
      <mesh position={[0, -0.32, 0]} receiveShadow>
        <boxGeometry args={[W + 0.9, 0.55, D + 0.9]} />
        <meshStandardMaterial color="#1c1813" roughness={0.45} metalness={0.35} />
      </mesh>
      {/* Subtle Warm Gold Perimeter Accent Trim */}
      <mesh position={[0, -0.04, 0]}>
        <boxGeometry args={[W + 0.96, 0.05, D + 0.96]} />
        <meshStandardMaterial color="#c8a45d" roughness={0.3} metalness={0.85} />
      </mesh>

      {/* High-Res Blender Photoreal Floorplan Slab */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial map={tex} roughness={0.62} metalness={0.05} />
      </mesh>

      {/* Real 3D Extruded Architectural Cutaway Walls & Glass Railings */}
      {walls.map((wl, i) => {
        const h = wl.h ?? 2.1;
        return wl.glass ? (
          <group key={i} position={[wl.x, h / 2, wl.z]}>
            <mesh>
              <boxGeometry args={[wl.w, h, wl.d]} />
              <meshPhysicalMaterial
                color="#b8d8ee"
                transparent
                opacity={0.28}
                roughness={0.08}
                metalness={0.1}
              />
            </mesh>
            {/* Sleek Bronze Top Handrail Cap */}
            <mesh position={[0, h / 2 + 0.03, 0]}>
              <boxGeometry args={[wl.w + 0.04, 0.06, wl.d + 0.04]} />
              <meshStandardMaterial color="#8c7248" roughness={0.28} metalness={0.85} />
            </mesh>
          </group>
        ) : (
          <group key={i} position={[wl.x, h / 2, wl.z]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[wl.w, h, wl.d]} />
              <meshStandardMaterial color="#d8cec0" roughness={0.72} metalness={0.04} />
            </mesh>
            {/* Crisp Dark-Bronze Architectural Cutaway Wall Cap */}
            <mesh position={[0, h / 2 + 0.025, 0]}>
              <boxGeometry args={[wl.w + 0.02, 0.05, wl.d + 0.02]} />
              <meshStandardMaterial color="#3c342b" roughness={0.5} metalness={0.25} />
            </mesh>
          </group>
        );
      })}

      {/* True 3D Floating Clickable Room Pins */}
      {level.pins.map((pin) => {
        const px = (pin.left / 100 - 0.5) * W;
        const pz = (pin.top / 100 - 0.5) * D;
        return (
          <group key={pin.id} position={[px, 0, pz]}>
            {/* Glowing Gold Floor Anchor Disc */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
              <circleGeometry args={[0.22, 24]} />
              <meshBasicMaterial color={pin.isCurrent ? '#ffffff' : '#e6c47a'} />
            </mesh>
            {/* Vertical Gold Pin Stem */}
            <mesh position={[0, 0.9, 0]}>
              <cylinderGeometry args={[0.02, 0.02, 1.7, 8]} />
              <meshBasicMaterial color="#e6c47a" transparent opacity={0.85} />
            </mesh>
            {/* Compact Fixed-Size Floating Pill Label in True 3D Space (Zero Overlap!) */}
            <Html position={[0, 1.9, 0]} center zIndexRange={[20, 0]}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectPin(pin.id);
                }}
                className={`px-2 py-0.5 rounded-full text-[9px] font-bold tracking-[0.1em] uppercase shadow-[0_6px_16px_rgba(0,0,0,0.7)] border whitespace-nowrap flex items-center gap-1 cursor-pointer transition-transform hover:scale-110 ${
                  pin.isCurrent
                    ? 'bg-[#c8a45d] text-[#14110c] border-white'
                    : 'bg-[#12100d]/92 hover:bg-[#c8a45d] text-[#f5efe6] hover:text-[#14110c] border-[#e6c47a]/80'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-current" />
                {pin.label}
              </button>
            </Html>
          </group>
        );
      })}
    </group>
  );
};

export const Interactive3DDollhouseModal: React.FC<Interactive3DDollhouseModalProps> = ({
  badge,
  title,
  levels,
  activeLevelIdx,
  turntableVideoSrc,
  onChangeLevel,
  onSelectPin,
  onClose,
}) => {
  const [viewStyle, setViewStyle] = useState<'3d' | 'raytraced' | 'top' | 'cad'>('3d');
  const [autoSpin, setAutoSpin] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const dragRef = useRef<{ active: boolean; lastX: number }>({ active: false, lastX: 0 });
  const level = levels[activeLevelIdx] ?? levels[0];
  const inferredUnitId: EllementoUnitId = title.toLowerCase().includes('4bhk')
    ? 'typical-4bhk'
    : title.toLowerCase().includes('inverted')
    ? 'inverted-penthouse'
    : title.toLowerCase().includes('mansion') || title.toLowerCase().includes('combined')
    ? 'combined-mansion'
    : 'regular-penthouse';
  const cadSchedule = CAD_UNIT_SCHEDULES[inferredUnitId];

  return (
    <div className="fixed inset-0 z-50 bg-[#070605]/92 backdrop-blur-xl flex items-center justify-center p-3 sm:p-6 select-none">
      <div className="relative w-full max-w-5xl rounded-3xl bg-gradient-to-b from-[#171410] to-[#0c0a08] border border-[#e6c47a]/35 shadow-[0_30px_100px_rgba(0,0,0,0.85)] overflow-hidden">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-white/10">
          <div>
            <p className="text-[9px] font-bold tracking-[0.26em] uppercase text-[#e6c47a] flex items-center gap-1.5">
              <Layers className="w-3 h-3" />
              {badge}
            </p>
            <h3 className="font-serif-editorial text-xl sm:text-2xl font-light text-white mt-0.5">
              {title}
            </h3>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {levels.length > 1 && (
              <div className="flex items-center p-1 rounded-full bg-white/8 border border-white/15">
                {levels.map((lv, idx) => (
                  <button
                    key={lv.label}
                    type="button"
                    onClick={() => onChangeLevel(idx)}
                    className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.12em] cursor-pointer transition-all ${
                      activeLevelIdx === idx
                        ? 'bg-[#c8a45d] text-[#14110c] shadow'
                        : 'text-[#e4dac8]/80 hover:text-white'
                    }`}
                  >
                    {lv.label}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center p-1 rounded-full bg-white/8 border border-white/15">
              <button
                type="button"
                onClick={() => setViewStyle('3d')}
                className={`px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-[0.12em] cursor-pointer transition-all ${
                  viewStyle === '3d' ? 'bg-white text-[#14110c]' : 'text-[#e4dac8]/80 hover:text-white'
                }`}
              >
                3D Dollhouse
              </button>
              {turntableVideoSrc && (
                <button
                  type="button"
                  onClick={() => setViewStyle('raytraced')}
                  className={`px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-[0.12em] cursor-pointer transition-all ${
                    viewStyle === 'raytraced' ? 'bg-[#e6c47a] text-[#14110c]' : 'text-[#e4dac8]/80 hover:text-white'
                  }`}
                >
                  360° Ray-Traced
                </button>
              )}
              <button
                type="button"
                onClick={() => setViewStyle('top')}
                className={`px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-[0.12em] cursor-pointer transition-all ${
                  viewStyle === 'top' ? 'bg-white text-[#14110c]' : 'text-[#e4dac8]/80 hover:text-white'
                }`}
              >
                Top Plan
              </button>
              <button
                type="button"
                onClick={() => setViewStyle('cad')}
                className={`px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-[0.12em] cursor-pointer transition-all flex items-center gap-1 ${
                  viewStyle === 'cad' ? 'bg-white text-[#14110c]' : 'text-[#e4dac8]/80 hover:text-white'
                }`}
              >
                <Ruler className="w-3 h-3" />
                CAD Sizes
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              aria-label="Close 3D Dollhouse"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body: Real 3D Three.js Orbitable Dollhouse OR Crisp Top-Down Architectural Plan */}
        <div
          className="relative w-full h-[64vh] sm:h-[68vh] flex items-center justify-center overflow-hidden"
          style={{
            background:
              'radial-gradient(ellipse 75% 65% at 50% 50%, rgba(200,164,93,0.12) 0%, rgba(14,11,9,0.95) 65%, #080705 100%)',
          }}
        >
          {viewStyle === '3d' ? (
            <Canvas
              shadows
              dpr={[1, 1.5]}
              camera={{ position: [4.5, 13.0, 12.0], fov: 36, near: 0.1, far: 120 }}
              gl={{ antialias: true, powerPreference: 'high-performance' }}
            >
              <ambientLight intensity={0.65} color="#fff7eb" />
              <directionalLight
                position={[12, 18, 10]}
                intensity={1.35}
                color="#fff3de"
                castShadow
                shadow-mapSize-width={1024}
                shadow-mapSize-height={1024}
              />
              <directionalLight position={[-10, 8, -10]} intensity={0.45} color="#cfe0f5" />
              <Suspense fallback={null}>
                <ArchitecturalDollhouse3D level={level} onSelectPin={onSelectPin} />
              </Suspense>
              <OrbitControls
                enableDamping
                dampingFactor={0.07}
                minDistance={7}
                maxDistance={26}
                maxPolarAngle={Math.PI * 0.45}
                target={[0, 0.4, 0]}
              />
            </Canvas>
          ) : viewStyle === 'raytraced' && turntableVideoSrc ? (
            <div
              className="relative w-full h-full flex items-center justify-center cursor-grab active:cursor-grabbing"
              onPointerDown={(e) => {
                dragRef.current = { active: true, lastX: e.clientX };
                setAutoSpin(false);
                videoRef.current?.pause();
              }}
              onPointerMove={(e) => {
                if (!dragRef.current.active || !videoRef.current || !videoRef.current.duration) return;
                const dx = e.clientX - dragRef.current.lastX;
                dragRef.current.lastX = e.clientX;
                const dur = videoRef.current.duration;
                let next = (videoRef.current.currentTime + (dx / 420) * dur) % dur;
                if (next < 0) next += dur;
                videoRef.current.currentTime = next;
              }}
              onPointerUp={() => {
                dragRef.current.active = false;
              }}
              onPointerLeave={() => {
                dragRef.current.active = false;
              }}
            >
              <video
                ref={videoRef}
                src={turntableVideoSrc}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-contain pointer-events-none"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  const v = videoRef.current;
                  if (!v) return;
                  if (v.paused) {
                    v.play();
                    setAutoSpin(true);
                  } else {
                    v.pause();
                    setAutoSpin(false);
                  }
                }}
                className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-[#0d0c0a]/75 hover:bg-[#1a1610] border border-white/15 text-[#f2d590] text-[10px] font-semibold tracking-[0.14em] uppercase flex items-center gap-1.5 cursor-pointer backdrop-blur-xl"
              >
                {autoSpin ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                {autoSpin ? 'Pause Spin' : 'Auto Spin'}
              </button>
            </div>
          ) : viewStyle === 'cad' ? (
            <div className="w-full h-full overflow-y-auto p-5 sm:p-8 flex flex-col items-center">
              <div className="w-full max-w-3xl rounded-2xl bg-[#12100d]/90 border border-white/12 p-5 sm:p-6 shadow-2xl">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
                  <div>
                    <div className="text-[9.5px] font-bold tracking-[0.22em] uppercase text-[#e6c47a]">
                      {cadSchedule.cadRef}
                    </div>
                    <div className="text-xs text-white/70 mt-1">
                      {cadSchedule.reraCarpet} · {cadSchedule.ceilingHeight}
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#e6c47a]/15 border border-[#e6c47a]/45 text-[#f2d590] text-xs font-bold">
                    {cadSchedule.superBuiltUp}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-4">
                  {cadSchedule.rooms.map((rm) => (
                    <div
                      key={rm.room}
                      className="px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-white truncate">{rm.room}</div>
                        {rm.level && (
                          <div className="text-[9px] uppercase tracking-wider text-white/45">
                            {rm.level} Level
                          </div>
                        )}
                      </div>
                      <span className="text-xs font-bold text-[#f2d590] tabular-nums whitespace-nowrap">
                        {rm.size}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="relative rounded-2xl overflow-hidden bg-[#efede8] max-w-[92%] max-h-[90%] shadow-2xl border border-[#e6c47a]/35">
              <img
                src={level.src}
                alt={level.label}
                draggable={false}
                className="w-full max-h-[60vh] object-contain block"
              />
              {level.pins.map((pin) => (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => onSelectPin(pin.id)}
                  style={{ left: `${pin.left}%`, top: `${pin.top}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-1 rounded-full text-[10px] font-bold tracking-[0.12em] uppercase cursor-pointer shadow-xl border transition-all flex items-center gap-1.5 whitespace-nowrap ${
                    pin.isCurrent
                      ? 'bg-[#c8a45d] text-[#14110c] border-white scale-105'
                      : 'bg-[#12100d]/90 hover:bg-[#c8a45d] text-[#f5efe6] hover:text-[#14110c] border-[#e6c47a]/75'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  {pin.label}
                </button>
              ))}
            </div>
          )}

          {/* Bottom Interaction Hint */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#0e0c09]/85 border border-white/15 text-[9px] font-semibold tracking-[0.16em] uppercase text-[#dfd5c5] pointer-events-none">
            <RotateCw className="w-3 h-3 text-[#e6c47a]" />
            {viewStyle === '3d'
              ? 'Drag to orbit 360° in real 3D · Scroll to zoom · Tap any gold pin to enter room'
              : viewStyle === 'raytraced'
              ? 'Drag left or right to spin photoreal ray-traced Duplex 360°'
              : 'Tap any gold room pin to step directly inside'}
          </div>
        </div>
      </div>
    </div>
  );
};
