import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import {
  ArrowLeft,
  Box,
  Building2,
  Compass,
  Eye,
  Film,
  Footprints,
  Images,
  Sparkles,
} from 'lucide-react';
import { ResidenceFloor } from '../data/residences';
import { ViewerMode } from './ApartmentScene';

export interface PanoramaHotspot {
  targetRoomId: string;
  label: string;
  /** Direction in spherical angles (yawDeg: 0 = front, +90 = right; pitchDeg: negative = floor level) */
  yawDeg: number;
  pitchDeg: number;
}

export interface PanoramaRoom {
  id: string;
  houseType: '4bhk' | '5bhk';
  shortLabel: string;
  category: string;
  title: string;
  description: string;
  specs: string[];
  imageUrl: string;
  initialYawDeg: number;
  hotspots: PanoramaHotspot[];
}

export const PANORAMA_ROOMS_4BHK: PanoramaRoom[] = [
  {
    id: '4bhk-salon',
    houseType: '4bhk',
    shortLabel: 'Grand Salon',
    category: '03 & 05 · FORMAL LIVING & DINING · RAY-TRACED 360°',
    title: 'Chevron oak, terracotta dining & 16-orb chandelier',
    description:
      'Path-traced 360° view inside the 32\'-9" × 18\'-0" grand hall with real glass reflections, veined travertine marble, 6 terracotta velvet chairs, freestanding TV divider, and twin designer ceiling fans.',
    specs: ['Cycles OptiX Ray-Traced', "32'-9\" × 18'-0\"", '4B2HK Typical'],
    imageUrl: '/panoramas/4bhk-salon.jpg',
    initialYawDeg: 0,
    hotspots: [
      { targetRoomId: '4bhk-balcony', label: 'Step onto 5A Big Balcony', yawDeg: 8, pitchDeg: -10 },
      { targetRoomId: '4bhk-kitchen', label: 'Walk to 06 Kitchen', yawDeg: -158, pitchDeg: -8 },
      { targetRoomId: '4bhk-master', label: 'Enter 10 Master Suite', yawDeg: 95, pitchDeg: -6 },
    ],
  },
  {
    id: '4bhk-balcony',
    houseType: '4bhk',
    shortLabel: 'Big Balcony',
    category: '5A · BIG BALCONY (20\'-0" × 8\'-0") · RAY-TRACED 360°',
    title: 'Warm teak plank soffits & golden sunset horizon',
    description:
      'Cantilevered lakefront sky deck finished in slate porcelain tiles, warm teak ceiling planks, frameless glass balustrades, and woven lounge armchairs.',
    specs: ['Cycles OptiX Ray-Traced', "20'-0\" × 8'-0\"", 'Teak Soffit'],
    imageUrl: '/panoramas/4bhk-balcony.jpg',
    initialYawDeg: 0,
    hotspots: [
      { targetRoomId: '4bhk-salon', label: 'Back to Grand Salon', yawDeg: 180, pitchDeg: -10 },
    ],
  },
  {
    id: '4bhk-kitchen',
    houseType: '4bhk',
    shortLabel: 'Kitchen',
    category: '06 · MODULAR KITCHEN · RAY-TRACED 360°',
    title: 'Handleless walnut, Calacatta quartz & warm under-LED',
    description:
      'Full-width walnut cabinetry paired with glossy Calacatta quartz U-counters, crisp white tile backsplash, and recessed warm LED task strips.',
    specs: ['Cycles OptiX Ray-Traced', "14'-7.5\" × 12'-0\"", 'Quartz U-Counter'],
    imageUrl: '/panoramas/4bhk-kitchen.jpg',
    initialYawDeg: 0,
    hotspots: [
      { targetRoomId: '4bhk-salon', label: 'Walk to Living & Dining', yawDeg: 162, pitchDeg: -10 },
    ],
  },
  {
    id: '4bhk-master',
    houseType: '4bhk',
    shortLabel: 'Master Suite',
    category: '10 · MASTER BEDROOM · RAY-TRACED 360°',
    title: 'Panoramic lakefront corner sanctuary',
    description:
      'Quiet east-wing corner bedroom with upholstered king bed, terracotta accent throw, twin veined marble nightstands, glowing brass globe lamps, and floor-to-ceiling glazing.',
    specs: ['Cycles OptiX Ray-Traced', "12'-0\" × 16'-0\"", 'Corner Glazing'],
    imageUrl: '/panoramas/4bhk-master.jpg',
    initialYawDeg: 0,
    hotspots: [
      { targetRoomId: '4bhk-salon', label: 'Return to Grand Salon', yawDeg: -88, pitchDeg: -8 },
    ],
  },
];

export const PANORAMA_ROOMS_5BHK: PanoramaRoom[] = [
  {
    id: '5bhk-salon',
    houseType: '5bhk',
    shortLabel: '2-Ht. Salon',
    category: '04 & 05 · 5.85m DOUBLE-HEIGHT DUPLEX · RAY-TRACED 360°',
    title: '6 teardrop cloud pendants, sculpted teak & aqua dining',
    description:
      'Path-traced 360° inside the soaring 5.85m double-height living/dining volume with 2-storey fluted teak walls, cantilevered teak mezzanine soffit, tiered marble/walnut coffee table, and 6 aqua velvet chairs.',
    specs: ['Cycles OptiX Ray-Traced', '5.85m Double-Ht.', '5BE2HK Penthouse'],
    imageUrl: '/panoramas/5bhk-salon.jpg',
    initialYawDeg: 0,
    hotspots: [
      { targetRoomId: '5bhk-terrace', label: 'Step onto Double-Ht. Terrace', yawDeg: 12, pitchDeg: -9 },
      { targetRoomId: '5bhk-mezzanine', label: 'Go Upstairs to Mezzanine', yawDeg: -145, pitchDeg: 18 },
    ],
  },
  {
    id: '5bhk-terrace',
    houseType: '5bhk',
    shortLabel: 'Sky Terrace',
    category: '5A · DOUBLE-HEIGHT SKY TERRACE · RAY-TRACED 360°',
    title: 'Two-storey ornamental trees & golden-hour teak deck',
    description:
      'Expansive 32\'-9" cantilevered terrace framed by tall multi-trunk trees rising across both storeys, teak outdoor sofa, woven armchairs, and panoramic sunset skies.',
    specs: ['Cycles OptiX Ray-Traced', "32'-9\" × 8'-0\"", '2-Storey Trees'],
    imageUrl: '/panoramas/5bhk-terrace.jpg',
    initialYawDeg: 0,
    hotspots: [
      { targetRoomId: '5bhk-salon', label: 'Step into Double-Ht. Salon', yawDeg: 180, pitchDeg: -9 },
    ],
  },
  {
    id: '5bhk-mezzanine',
    houseType: '5bhk',
    shortLabel: 'Upper Mezzanine',
    category: '01 · UPPER MEZZANINE & ENTERTAINMENT · RAY-TRACED 360°',
    title: 'Frameless glass overlook & 85" cinema lounge',
    description:
      'Stand upstairs on the cantilevered mezzanine overlooking the 6 floating teardrop pendants and double-height dining void, with a full walnut 85" home cinema behind you.',
    specs: ['Cycles OptiX Ray-Traced', "30'-4.5\" × 14'-0\"", 'Glass Overlook'],
    imageUrl: '/panoramas/5bhk-mezzanine.jpg',
    initialYawDeg: 0,
    hotspots: [
      { targetRoomId: '5bhk-salon', label: 'Go Downstairs to Salon', yawDeg: 15, pitchDeg: -18 },
    ],
  },
];

function sphericalToCartesian(yawDeg: number, pitchDeg: number, radius = 8.5): [number, number, number] {
  const yaw = THREE.MathUtils.degToRad(yawDeg);
  const pitch = THREE.MathUtils.degToRad(pitchDeg);
  const x = radius * Math.cos(pitch) * Math.sin(yaw);
  const y = radius * Math.sin(pitch);
  const z = -radius * Math.cos(pitch) * Math.cos(yaw);
  return [x, y, z];
}

function EquirectangularSphere({
  room,
  onNavigate,
}: {
  room: PanoramaRoom;
  onNavigate: (targetId: string) => void;
}) {
  const texture = useLoader(THREE.TextureLoader, room.imageUrl);
  const { camera, gl } = useThree();

  const yawRef = useRef(THREE.MathUtils.degToRad(room.initialYawDeg));
  const pitchRef = useRef(0);
  const targetYawRef = useRef(THREE.MathUtils.degToRad(room.initialYawDeg));
  const targetPitchRef = useRef(0);
  const targetFovRef = useRef(70);
  const isDragging = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });

  useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
  }, [texture]);

  useEffect(() => {
    targetYawRef.current = THREE.MathUtils.degToRad(room.initialYawDeg);
    targetPitchRef.current = 0;
    targetFovRef.current = 70;
  }, [room.id, room.initialYawDeg]);

  useEffect(() => {
    const dom = gl.domElement;
    const onDown = (e: PointerEvent) => {
      isDragging.current = true;
      lastPos.current = { x: e.clientX, y: e.clientY };
    };
    const onMove = (e: PointerEvent) => {
      if (!isDragging.current) return;
      const dx = e.clientX - lastPos.current.x;
      const dy = e.clientY - lastPos.current.y;
      lastPos.current = { x: e.clientX, y: e.clientY };
      targetYawRef.current -= dx * 0.0042;
      targetPitchRef.current = THREE.MathUtils.clamp(targetPitchRef.current + dy * 0.0038, -1.15, 1.15);
    };
    const onUp = () => {
      isDragging.current = false;
    };
    const onWheel = (e: WheelEvent) => {
      targetFovRef.current = THREE.MathUtils.clamp(targetFovRef.current + e.deltaY * 0.03, 44, 86);
    };
    // Matterport / Street-View style WASD & Arrow-key stepping inside 360° Ray-Traced rooms!
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        targetYawRef.current -= 0.28;
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        targetYawRef.current += 0.28;
      } else if (e.code === 'KeyW' || e.code === 'ArrowUp' || e.code === 'KeyS' || e.code === 'ArrowDown') {
        if (!room.hotspots.length) return;
        const lookDeg = THREE.MathUtils.radToDeg(targetYawRef.current);
        const desiredDeg = e.code === 'KeyS' || e.code === 'ArrowDown' ? lookDeg + 180 : lookDeg;
        let best = room.hotspots[0];
        let bestDiff = 999;
        for (const hs of room.hotspots) {
          let diff = Math.abs((((hs.yawDeg - desiredDeg) % 360) + 540) % 360 - 180);
          if (diff < bestDiff) {
            bestDiff = diff;
            best = hs;
          }
        }
        // Dolly zoom forward then step cleanly into the next ray-traced room
        targetFovRef.current = 52;
        onNavigate(best.targetRoomId);
      }
    };

    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    dom.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [gl.domElement, room.hotspots, onNavigate]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const alpha = 1 - Math.exp(-9 * dt);
    yawRef.current = THREE.MathUtils.lerp(yawRef.current, targetYawRef.current, alpha);
    pitchRef.current = THREE.MathUtils.lerp(pitchRef.current, targetPitchRef.current, alpha);

    camera.rotation.order = 'YXZ';
    camera.rotation.y = -yawRef.current;
    camera.rotation.x = pitchRef.current;
    camera.rotation.z = 0;

    const persp = camera as THREE.PerspectiveCamera;
    if (Math.abs(persp.fov - targetFovRef.current) > 0.05) {
      persp.fov = THREE.MathUtils.lerp(persp.fov, targetFovRef.current, alpha);
      persp.updateProjectionMatrix();
    }
  });

  return (
    <group>
      {/* Inverted 360° Ray-Traced Equirectangular Sphere (rotation -90° maps u=0.50 dead center to -Z!) */}
      <mesh scale={[-1, 1, 1]} rotation={[0, -Math.PI / 2, 0]}>
        <sphereGeometry args={[20, 64, 40]} />
        <meshBasicMaterial map={texture} side={THREE.BackSide} toneMapped={false} />
      </mesh>

      {/* Matterport-Style Interactive 3D Floor Navigation Hotspots */}
      {room.hotspots.map((hs) => (
        <Html
          key={hs.targetRoomId}
          position={sphericalToCartesian(hs.yawDeg, hs.pitchDeg, 9.5)}
          center
          zIndexRange={[10, 0]}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              onNavigate(hs.targetRoomId);
            }}
            className="group flex items-center gap-2 rounded-full bg-[#141210]/85 hover:bg-[#e3c07d] text-white hover:text-[#141210] px-3.5 py-2 text-[10px] font-semibold tracking-[0.14em] uppercase border border-[#e3c07d]/70 backdrop-blur-md shadow-2xl transition-all cursor-pointer whitespace-nowrap"
          >
            <span className="w-3.5 h-3.5 rounded-full border-2 border-[#e3c07d] group-hover:border-[#141210] flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-[#e3c07d] group-hover:bg-[#141210]" />
            </span>
            {hs.label}
          </button>
        </Html>
      ))}
    </group>
  );
}

interface Panorama360ViewerProps {
  floor: ResidenceFloor;
  onBackToHero: () => void;
  onSwitchTo3D: (mode: ViewerMode) => void;
  onOpenCinema?: () => void;
  onOpenGallery: () => void;
  onOpenBooking: () => void;
}

export const Panorama360Viewer: React.FC<Panorama360ViewerProps> = ({
  floor,
  onBackToHero,
  onSwitchTo3D,
  onOpenCinema,
  onOpenGallery,
  onOpenBooking,
}) => {
  const rooms = floor.isDuplex ? PANORAMA_ROOMS_5BHK : PANORAMA_ROOMS_4BHK;
  const [activeId, setActiveId] = useState(rooms[0].id);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    setActiveId(rooms[0].id);
  }, [floor.isDuplex, rooms]);

  const activeRoom = rooms.find((r) => r.id === activeId) ?? rooms[0];

  const handleNavigate = (targetId: string) => {
    if (targetId === activeId) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setActiveId(targetId);
      setIsTransitioning(false);
    }, 220);
  };

  return (
    <div className="fixed inset-0 z-20 bg-[#0b0c10] select-none cursor-grab active:cursor-grabbing">
      {/* 360° Ray-Traced WebGL Sphere */}
      <div
        className={`w-full h-full transition-all duration-300 ${
          isTransitioning ? 'opacity-40 scale-105' : 'opacity-100 scale-100'
        }`}
      >
        <Canvas camera={{ position: [0, 0, 0.01], fov: 70, near: 0.1, far: 100 }} dpr={[1, 1.75]}>
          <React.Suspense fallback={null}>
            <EquirectangularSphere room={activeRoom} onNavigate={handleNavigate} />
          </React.Suspense>
        </Canvas>
      </div>

      {/* ===================== LUXURY HUD OVERLAY ===================== */}
      <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-4 sm:p-6 lg:p-8">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3">
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              onClick={onBackToHero}
              className="glass-pill-light text-[#1d1915] hover:bg-[#1d1915] hover:text-white px-3.5 py-2 rounded-full text-[11px] font-medium tracking-[0.14em] uppercase inline-flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tower</span>
            </button>
            <div className="glass-pill-light text-[#1d1915] px-4 py-2 rounded-full text-[11px] font-semibold tracking-[0.15em] uppercase inline-flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#a47c3e]" />
              <span>Ray-Traced 360°</span>
              <span className="text-[#1d1915]/30">·</span>
              <span className="text-[#a47c3e]">L{floor.levelLabel}</span>
            </div>
          </div>

          {/* Mode Switcher */}
          <div className="pointer-events-auto hidden md:flex items-center glass-pill-light p-1 rounded-full">
            {onOpenCinema && (
              <button
                onClick={onOpenCinema}
                className="px-3 py-1.5 rounded-full text-[11px] font-bold tracking-[0.11em] uppercase inline-flex items-center gap-1.5 bg-[#e3c07d]/30 text-[#5e4110] hover:bg-[#1d1915] hover:text-[#ebd09c] cursor-pointer"
              >
                <Film className="w-3.5 h-3.5" />
                AI Cinema
              </button>
            )}
            <button
              onClick={() => onSwitchTo3D('tower')}
              className="px-3 py-1.5 rounded-full text-[11px] font-medium tracking-[0.11em] uppercase inline-flex items-center gap-1.5 text-[#5b5246] hover:text-[#1d1915] cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5" />
              3D Tower
            </button>
            <button
              onClick={() => onSwitchTo3D('dollhouse')}
              className="px-3 py-1.5 rounded-full text-[11px] font-medium tracking-[0.11em] uppercase inline-flex items-center gap-1.5 text-[#5b5246] hover:text-[#1d1915] cursor-pointer"
            >
              <Box className="w-3.5 h-3.5" />
              3D Floorplan
            </button>
            <button className="px-3 py-1.5 rounded-full text-[11px] font-semibold tracking-[0.11em] uppercase inline-flex items-center gap-1.5 bg-[#1d1915] text-[#ebd09c] shadow-sm cursor-default">
              <Eye className="w-3.5 h-3.5" />
              360° Ray-Traced
            </button>
            <button
              onClick={() => onSwitchTo3D('fpv')}
              className="px-3 py-1.5 rounded-full text-[11px] font-medium tracking-[0.11em] uppercase inline-flex items-center gap-1.5 text-[#5b5246] hover:text-[#1d1915] cursor-pointer"
            >
              <Footprints className="w-3.5 h-3.5" />
              Free Walk
            </button>
            <button
              onClick={onOpenGallery}
              className="px-3 py-1.5 rounded-full text-[11px] font-medium tracking-[0.11em] uppercase inline-flex items-center gap-1.5 text-[#8a6328] hover:bg-[#1d1915] hover:text-[#ebd09c] cursor-pointer"
            >
              <Images className="w-3.5 h-3.5" />
              4K Renders
            </button>
          </div>

          <button
            onClick={onOpenBooking}
            className="pointer-events-auto bg-[#1d1915] hover:bg-[#b58a48] text-white px-4 py-2 rounded-full text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors shadow-lg cursor-pointer"
          >
            Inquire
          </button>
        </div>

        {/* Bottom Info Card + Room Switcher Rail */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="pointer-events-auto glass-light rounded-2xl p-5 max-w-[380px] text-[#1d1915] animate-fade-up">
            <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#9a7337] block mb-1.5">
              {activeRoom.category}
            </span>
            <h2 className="font-serif-editorial text-2xl sm:text-[26px] leading-tight text-[#181512] mb-2">
              {activeRoom.title}
            </h2>
            <p className="text-xs leading-relaxed text-[#574f45] mb-3.5">{activeRoom.description}</p>
            <div className="flex flex-wrap gap-1.5">
              {activeRoom.specs.map((s) => (
                <span
                  key={s}
                  className="px-2.5 py-1 rounded-full bg-[#1d1915]/8 text-[10px] font-medium text-[#413a31]"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* Room Navigation Rail */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 glass-pill-light px-2.5 py-2 rounded-full self-start lg:self-end">
            {rooms.map((r) => (
              <button
                key={r.id}
                onClick={() => handleNavigate(r.id)}
                className={`px-3.5 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.12em] uppercase transition-all cursor-pointer ${
                  r.id === activeRoom.id
                    ? 'bg-[#1d1915] text-[#ebd09c] shadow-sm'
                    : 'text-[#5b5246] hover:text-[#1d1915] hover:bg-black/5'
                }`}
              >
                {r.shortLabel}
              </button>
            ))}
          </div>

          <span className="hidden xl:inline-flex items-center gap-1.5 glass-pill-light px-3.5 py-1.5 rounded-full text-[10px] tracking-[0.14em] uppercase text-[#5c5347] self-end">
            <Compass className="w-3.5 h-3.5 text-[#a47c3e]" />
            Drag 360° · W/S Step Forward/Back · A/D Turn · Click Hotspots
          </span>
        </div>
      </div>
    </div>
  );
};

