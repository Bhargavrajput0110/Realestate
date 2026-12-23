import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowLeft, Compass, Map as MapIcon, Maximize2, Minimize2, Sparkles } from 'lucide-react';

export interface Ue5PanoRoom {
  id: string;
  label: string;
  shortLabel: string;
  subtitle: string;
  image: string;
  initialYawDeg: number;
  /** Position on the 200x130 SVG architectural minimap */
  mapX: number;
  mapY: number;
  hotspots: {
    targetRoomId: string;
    label: string;
    yawDeg: number;
    pitchDeg: number;
  }[];
}

export const UE5_PANO_ROOMS: Ue5PanoRoom[] = [
  {
    id: '01_living',
    label: 'Formal Living Salon',
    shortLabel: 'Living',
    subtitle: '4B2HK · Ray-Traced 4K 360°',
    image: '/ue5-panos/01_living.jpg',
    initialYawDeg: 155,
    mapX: 74,
    mapY: 78,
    hotspots: [
      { targetRoomId: '04_balcony', label: 'Step to Lake Balcony', yawDeg: 88, pitchDeg: -6 },
      { targetRoomId: '02_dining', label: 'Step to Family Dining', yawDeg: 180, pitchDeg: -7 },
      { targetRoomId: '03_kitchen', label: 'Step to Italian Kitchen', yawDeg: 235, pitchDeg: -7 },
      { targetRoomId: '06_parents', label: "Step to Parent's Suite", yawDeg: -15, pitchDeg: -7 },
    ],
  },
  {
    id: '02_dining',
    label: 'Family Dining',
    shortLabel: 'Dining',
    subtitle: 'Minotti Dining Salon · Ray-Traced 4K 360°',
    image: '/ue5-panos/02_dining.jpg',
    initialYawDeg: 175,
    mapX: 112,
    mapY: 78,
    hotspots: [
      { targetRoomId: '04_balcony', label: 'Step to Lake Balcony', yawDeg: 95, pitchDeg: -6 },
      { targetRoomId: '05_master', label: 'Step to Master Suite', yawDeg: 185, pitchDeg: -7 },
      { targetRoomId: '07_guest', label: 'Step to Guest Bedroom', yawDeg: 245, pitchDeg: -7 },
      { targetRoomId: '01_living', label: 'Step to Living Salon', yawDeg: 15, pitchDeg: -7 },
      { targetRoomId: '03_kitchen', label: 'Step to Italian Kitchen', yawDeg: 295, pitchDeg: -7 },
    ],
  },
  {
    id: '03_kitchen',
    label: 'Italian Modular Kitchen',
    shortLabel: 'Kitchen',
    subtitle: 'Calacatta Waterfall Island · Ray-Traced 4K 360°',
    image: '/ue5-panos/03_kitchen.jpg',
    initialYawDeg: 185,
    mapX: 76,
    mapY: 38,
    hotspots: [
      { targetRoomId: '01_living', label: 'Step to Living Salon', yawDeg: 145, pitchDeg: -7 },
      { targetRoomId: '02_dining', label: 'Step to Family Dining', yawDeg: 115, pitchDeg: -7 },
    ],
  },
  {
    id: '04_balcony',
    label: 'Sevasi Lake Balcony',
    shortLabel: 'Balcony',
    subtitle: 'Panoramic Lakefront Deck · Ray-Traced 4K 360°',
    image: '/ue5-panos/04_balcony.jpg',
    initialYawDeg: 265,
    mapX: 95,
    mapY: 114,
    hotspots: [
      { targetRoomId: '01_living', label: 'Step Inside · Living', yawDeg: 290, pitchDeg: -6 },
      { targetRoomId: '02_dining', label: 'Step Inside · Dining', yawDeg: 245, pitchDeg: -6 },
    ],
  },
  {
    id: '05_master',
    label: 'Master Bedroom Suite',
    shortLabel: 'Master Bed',
    subtitle: 'Ultima King Suite · Ray-Traced 4K 360°',
    image: '/ue5-panos/05_master.jpg?v=2',
    initialYawDeg: 270,
    mapX: 172,
    mapY: 80,
    hotspots: [
      { targetRoomId: '09_master_bath', label: 'Enter Master Spa Bath', yawDeg: 180, pitchDeg: -6 },
      { targetRoomId: '02_dining', label: 'Back to Family Dining', yawDeg: 155, pitchDeg: -7 },
    ],
  },
  {
    id: '09_master_bath',
    label: 'Master Spa Bathroom',
    shortLabel: 'Spa Bath',
    subtitle: 'Vanity, Backlit Mirror & Glass Shower · 4K 360°',
    image: '/ue5-panos/09_master_bath.jpg?v=2',
    initialYawDeg: 180,
    mapX: 146,
    mapY: 80,
    hotspots: [
      { targetRoomId: '05_master', label: 'Back to Master Suite', yawDeg: 0, pitchDeg: -6 },
    ],
  },
  {
    id: '06_parents',
    label: "Parent's Bedroom Suite",
    shortLabel: "Parent's Bed",
    subtitle: 'Private Lake-Facing Suite · Ray-Traced 4K 360°',
    image: '/ue5-panos/06_parents.jpg?v=2',
    initialYawDeg: 0,
    mapX: 28,
    mapY: 80,
    hotspots: [
      { targetRoomId: '01_living', label: 'Back to Living Salon', yawDeg: 180, pitchDeg: -7 },
    ],
  },
  {
    id: '07_guest',
    label: 'Guest Bedroom Suite',
    shortLabel: 'Guest Bed',
    subtitle: 'King Guest Suite · Ray-Traced 4K 360°',
    image: '/ue5-panos/07_guest.jpg?v=2',
    initialYawDeg: 90,
    mapX: 118,
    mapY: 36,
    hotspots: [
      { targetRoomId: '02_dining', label: 'Back to Family Dining', yawDeg: 145, pitchDeg: -7 },
      { targetRoomId: '08_kids', label: "Step to Kid's Suite", yawDeg: 180, pitchDeg: -7 },
    ],
  },
  {
    id: '08_kids',
    label: "Kid's Bedroom Suite",
    shortLabel: "Kid's Bed",
    subtitle: 'Modern Bedroom & Study · Ray-Traced 4K 360°',
    image: '/ue5-panos/08_kids.jpg?v=2',
    initialYawDeg: 270,
    mapX: 170,
    mapY: 36,
    hotspots: [
      { targetRoomId: '07_guest', label: 'Step to Guest Bedroom', yawDeg: 0, pitchDeg: -7 },
      { targetRoomId: '02_dining', label: 'Back to Family Dining', yawDeg: 45, pitchDeg: -7 },
    ],
  },
];

export const UE5_DUPLEX_ROOMS: Ue5PanoRoom[] = [
  {
    id: 'd1_salon',
    label: 'Double-Height Living & Dining',
    shortLabel: '2-Ht. Salon',
    subtitle: '5BE2HK Duplex · Lower Level · Ray-Traced 4K 360°',
    image: '/ue5-panos/d1_salon.jpg',
    initialYawDeg: 165,
    mapX: 88,
    mapY: 78,
    hotspots: [
      { targetRoomId: 'd3_terrace', label: 'Step to 32-ft Sky Terrace', yawDeg: 90, pitchDeg: -6 },
      { targetRoomId: 'd2_kitchen', label: 'Step to Open Kitchen & WFH', yawDeg: 255, pitchDeg: -7 },
      { targetRoomId: 'd4_upper_lounge', label: 'Go Upstairs · Entertainment', yawDeg: 215, pitchDeg: 18 },
    ],
  },
  {
    id: 'd2_kitchen',
    label: 'Open Italian Kitchen & WFH',
    shortLabel: 'Kitchen & WFH',
    subtitle: '5BE2HK Duplex · Lower Level · Ray-Traced 4K 360°',
    image: '/ue5-panos/d2_kitchen.jpg',
    initialYawDeg: 185,
    mapX: 86,
    mapY: 38,
    hotspots: [
      { targetRoomId: 'd1_salon', label: 'Step to 2-Ht. Salon', yawDeg: 95, pitchDeg: -7 },
      { targetRoomId: 'd4_upper_lounge', label: 'Go Upstairs · Lounge', yawDeg: 175, pitchDeg: 14 },
    ],
  },
  {
    id: 'd3_terrace',
    label: '32-ft Lakefront Sky Terrace',
    shortLabel: 'Sky Terrace',
    subtitle: '5BE2HK Duplex · Lower Level · Ray-Traced 4K 360°',
    image: '/ue5-panos/d3_terrace.jpg',
    initialYawDeg: 265,
    mapX: 95,
    mapY: 114,
    hotspots: [
      { targetRoomId: 'd1_salon', label: 'Step Inside · 2-Ht. Salon', yawDeg: 270, pitchDeg: -6 },
    ],
  },
  {
    id: 'd4_upper_lounge',
    label: 'Upper Entertainment Lounge',
    shortLabel: 'Upper Lounge',
    subtitle: '5BE2HK Duplex · Upper Level · Ray-Traced 4K 360°',
    image: '/ue5-panos/d4_upper_lounge.jpg',
    initialYawDeg: 95,
    mapX: 96,
    mapY: 42,
    hotspots: [
      { targetRoomId: 'd5_upper_master', label: 'Step to 05 Master Suite', yawDeg: 185, pitchDeg: -6 },
      { targetRoomId: 'd6_upper_kids', label: "Step to 03 Kid's Suite", yawDeg: 15, pitchDeg: -6 },
      { targetRoomId: 'd1_salon', label: 'Go Downstairs · 2-Ht. Salon', yawDeg: 90, pitchDeg: -16 },
    ],
  },
  {
    id: 'd5_upper_master',
    label: '05 · Grand Master Bedroom',
    shortLabel: 'Upper Master',
    subtitle: '5BE2HK Duplex · Upper Level · Ray-Traced 4K 360°',
    image: '/ue5-panos/d5_upper_master.jpg',
    initialYawDeg: 270,
    mapX: 168,
    mapY: 42,
    hotspots: [
      { targetRoomId: 'd4_upper_lounge', label: 'Back to Upper Lounge', yawDeg: 25, pitchDeg: -7 },
    ],
  },
  {
    id: 'd6_upper_kids',
    label: "03 · Upper Kid's Bedroom",
    shortLabel: "Upper Kid's",
    subtitle: '5BE2HK Duplex · Upper Level · Ray-Traced 4K 360°',
    image: '/ue5-panos/d6_upper_kids.jpg',
    initialYawDeg: 0,
    mapX: 28,
    mapY: 78,
    hotspots: [
      { targetRoomId: 'd4_upper_lounge', label: 'Back to Upper Lounge', yawDeg: 175, pitchDeg: -7 },
    ],
  },
];

export const UE5_F14_PENTHOUSE_ROOMS: Ue5PanoRoom[] = [
  {
    id: 'f14_1_ent_room',
    label: '14F · Grand Entertainment Room & Bar',
    shortLabel: '14F Ent. Salon',
    subtitle: 'Floor 14–15 Inverted Penthouse · 5,725 SQFT · 4K 360°',
    image: '/ue5-panos/f14_1_ent_room.jpg',
    initialYawDeg: 185,
    mapX: 88,
    mapY: 42,
    hotspots: [
      { targetRoomId: 'f14_2_sky_garden', label: 'Step to Double-Ht. Sky Garden', yawDeg: 0, pitchDeg: -6 },
      { targetRoomId: 'f14_3_master1', label: 'Step to 14F Primary Master Suite', yawDeg: 55, pitchDeg: -7 },
      { targetRoomId: 'f14_4_upper_living', label: 'Go Upstairs · 15F Living & Dining', yawDeg: 145, pitchDeg: 16 },
    ],
  },
  {
    id: 'f14_2_sky_garden',
    label: '14F · Double-Height Sky Garden',
    shortLabel: 'Sky Garden',
    subtitle: "18'-10\" × 25'-1\" Private Terrace · 4K 360°",
    image: '/ue5-panos/f14_2_sky_garden.jpg',
    initialYawDeg: 180,
    mapX: 30,
    mapY: 38,
    hotspots: [
      { targetRoomId: 'f14_1_ent_room', label: 'Step Inside · Entertainment Room', yawDeg: 180, pitchDeg: -6 },
      { targetRoomId: 'f14_4_upper_living', label: 'View 15F Upper Living', yawDeg: 180, pitchDeg: 22 },
    ],
  },
  {
    id: 'f14_3_master1',
    label: '14F · Primary Master Suite (16×20)',
    shortLabel: '14F Master 1',
    subtitle: 'Walk-in Dress & Spa Bath · 4K 360°',
    image: '/ue5-panos/f14_3_master1.jpg',
    initialYawDeg: 0,
    mapX: 66,
    mapY: 92,
    hotspots: [
      { targetRoomId: 'f14_1_ent_room', label: 'Back to Entertainment Room', yawDeg: 255, pitchDeg: -7 },
    ],
  },
  {
    id: 'f14_4_upper_living',
    label: '15F · Formal Living & Dining Hall',
    shortLabel: '15F Living',
    subtitle: "32'-9\" × 20'-0\" Grand Hall · 4K 360°",
    image: '/ue5-panos/f14_4_upper_living.jpg',
    initialYawDeg: 185,
    mapX: 92,
    mapY: 42,
    hotspots: [
      { targetRoomId: 'f14_5_upper_kitchen', label: 'Step to Italian Modular Kitchen', yawDeg: 95, pitchDeg: -7 },
      { targetRoomId: 'f14_6_upper_parents', label: "Step to 15F Parent's Suite", yawDeg: 180, pitchDeg: -6 },
      { targetRoomId: 'f14_1_ent_room', label: 'Go Downstairs · 14F Ent. Salon', yawDeg: 135, pitchDeg: -16 },
    ],
  },
  {
    id: 'f14_5_upper_kitchen',
    label: '15F · Italian Modular Kitchen',
    shortLabel: '15F Kitchen',
    subtitle: 'Waterfall Marble Island & Utility · 4K 360°',
    image: '/ue5-panos/f14_5_upper_kitchen.jpg',
    initialYawDeg: 270,
    mapX: 98,
    mapY: 92,
    hotspots: [
      { targetRoomId: 'f14_4_upper_living', label: 'Back to 15F Living & Dining', yawDeg: 270, pitchDeg: -7 },
    ],
  },
  {
    id: 'f14_6_upper_parents',
    label: "15F · Parent's Bedroom Suite",
    shortLabel: "15F Parent's",
    subtitle: 'Private Dress & Bath Suite · 4K 360°',
    image: '/ue5-panos/f14_6_upper_parents.jpg',
    initialYawDeg: 180,
    mapX: 168,
    mapY: 42,
    hotspots: [
      { targetRoomId: 'f14_4_upper_living', label: 'Back to 15F Living & Dining', yawDeg: 0, pitchDeg: -7 },
    ],
  },
];

interface Ue5PanoramaViewerProps {
  onBack: () => void;
  onSwitchTo3D: () => void;
  onOpenBooking: () => void;
}

export const Ue5PanoramaViewer: React.FC<Ue5PanoramaViewerProps> = ({
  onBack,
  onSwitchTo3D,
  onOpenBooking,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [residenceType, setResidenceType] = useState<'f14' | 'duplex' | '4bhk'>('f14');
  const roomsList =
    residenceType === 'f14'
      ? UE5_F14_PENTHOUSE_ROOMS
      : residenceType === 'duplex'
      ? UE5_DUPLEX_ROOMS
      : UE5_PANO_ROOMS;
  const [activeRoomId, setActiveRoomId] = useState<string>('f14_1_ent_room');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isStepping, setIsStepping] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showMinimap, setShowMinimap] = useState<boolean>(true);
  const [radarYawDeg, setRadarYawDeg] = useState<number>(185);
  const [projectedHotspots, setProjectedHotspots] = useState<
    { targetRoomId: string; label: string; x: number; y: number; visible: boolean }[]
  >([]);

  const activeRoom = roomsList.find((r) => r.id === activeRoomId) ?? roomsList[0];

  const switchResidence = (nextType: 'f14' | 'duplex' | '4bhk') => {
    if (nextType === residenceType) return;
    setResidenceType(nextType);
    setActiveRoomId(
      nextType === 'f14' ? 'f14_1_ent_room' : nextType === 'duplex' ? 'd1_salon' : '01_living'
    );
  };
  const activeRoomRef = useRef(activeRoom);
  activeRoomRef.current = activeRoom;

  const yawRef = useRef<number>(activeRoom.initialYawDeg);
  const pitchRef = useRef<number>(0);
  const fovRef = useRef<number>(72);
  const targetFovRef = useRef<number>(72);
  const sphereMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const textureCacheRef = useRef<Map<string, THREE.Texture>>(new Map());
  const lastRadarSyncRef = useRef<number>(0);

  const stepToRoom = (targetId: string) => {
    if (targetId === activeRoomId || isStepping) return;
    setIsStepping(true);
    targetFovRef.current = 46;
    setTimeout(() => {
      setActiveRoomId(targetId);
      targetFovRef.current = 72;
      setTimeout(() => setIsStepping(false), 220);
    }, 260);
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(72, el.clientWidth / el.clientHeight, 0.1, 200);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);

    const geom = new THREE.SphereGeometry(50, 64, 32);
    geom.scale(-1, 1, 1);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    sphereMatRef.current = mat;
    const sphere = new THREE.Mesh(geom, mat);
    scene.add(sphere);

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let frameId = 0;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      yawRef.current -= dx * 0.18;
      pitchRef.current = Math.max(-78, Math.min(78, pitchRef.current + dy * 0.16));
    };
    const onPointerUp = () => {
      dragging = false;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetFovRef.current = Math.max(42, Math.min(88, targetFovRef.current + e.deltaY * 0.04));
    };
    const onResize = () => {
      if (!el) return;
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    };

    const dom = renderer.domElement;
    dom.style.cursor = 'grab';
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('resize', onResize);

    const tmpVec = new THREE.Vector3();
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      fovRef.current += (targetFovRef.current - fovRef.current) * 0.12;
      if (Math.abs(camera.fov - fovRef.current) > 0.05) {
        camera.fov = fovRef.current;
        camera.updateProjectionMatrix();
      }

      const phi = THREE.MathUtils.degToRad(90 - pitchRef.current);
      const theta = THREE.MathUtils.degToRad(yawRef.current);
      const look = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta),
        Math.cos(phi),
        Math.sin(phi) * Math.sin(theta)
      );
      camera.lookAt(look);
      renderer.render(scene, camera);

      const now = performance.now();
      if (now - lastRadarSyncRef.current > 80) {
        lastRadarSyncRef.current = now;
        setRadarYawDeg(yawRef.current);
      }

      const w = el.clientWidth;
      const h = el.clientHeight;
      const room = activeRoomRef.current;
      const next = room.hotspots.map((hs) => {
        const hPhi = THREE.MathUtils.degToRad(90 - hs.pitchDeg);
        const hTheta = THREE.MathUtils.degToRad(hs.yawDeg);
        tmpVec.set(
          40 * Math.sin(hPhi) * Math.cos(hTheta),
          40 * Math.cos(hPhi),
          40 * Math.sin(hPhi) * Math.sin(hTheta)
        );
        const inFront = tmpVec.clone().normalize().dot(look) > 0.15;
        tmpVec.project(camera);
        return {
          targetRoomId: hs.targetRoomId,
          label: hs.label,
          x: (tmpVec.x * 0.5 + 0.5) * w,
          y: (-tmpVec.y * 0.5 + 0.5) * h,
          visible: inFront && tmpVec.z < 1,
        };
      });
      setProjectedHotspots(next);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      geom.dispose();
      mat.dispose();
      renderer.dispose();
      if (dom.parentNode === el) el.removeChild(dom);
    };
  }, []);

  useEffect(() => {
    const mat = sphereMatRef.current;
    if (!mat) return;
    yawRef.current = activeRoom.initialYawDeg;
    pitchRef.current = 0;
    setRadarYawDeg(activeRoom.initialYawDeg);

    const cached = textureCacheRef.current.get(activeRoom.image);
    if (cached) {
      mat.map = cached;
      mat.needsUpdate = true;
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const loader = new THREE.TextureLoader();
    loader.load(
      activeRoom.image,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        textureCacheRef.current.set(activeRoom.image, tex);
        if (sphereMatRef.current) {
          sphereMatRef.current.map = tex;
          sphereMatRef.current.needsUpdate = true;
        }
        setIsLoading(false);
      },
      undefined,
      () => setIsLoading(false)
    );
  }, [activeRoom]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  return (
    <div className="w-screen h-screen relative overflow-hidden bg-[#0e0c0a] select-none">
      {/* 360° WebGL Canvas */}
      <div
        ref={containerRef}
        className={`w-full h-full transition-opacity duration-300 ${isStepping ? 'opacity-30' : 'opacity-100'}`}
      />

      {/* Interactive Room-to-Room Hotspots */}
      {!isLoading &&
        projectedHotspots.map(
          (hs) =>
            hs.visible && (
              <button
                key={hs.targetRoomId + hs.label}
                type="button"
                onClick={() => stepToRoom(hs.targetRoomId)}
                style={{ left: hs.x, top: hs.y }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#15120e]/85 hover:bg-[#c8a45d] text-[#f5efe6] hover:text-[#15120e] border border-[#c8a45d]/65 shadow-xl transition-all duration-200 cursor-pointer"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#e6c47a] group-hover:bg-[#15120e] animate-pulse" />
                <span className="text-[11px] font-semibold tracking-[0.12em] uppercase whitespace-nowrap">
                  {hs.label}
                </span>
              </button>
            )
        )}

      {/* Loading Indicator */}
      {isLoading && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#0e0c0a]/75 pointer-events-none">
          <div className="px-5 py-3 rounded-full bg-[#191510] border border-[#c8a45d]/40 text-[#f5efe6] text-xs tracking-[0.16em] uppercase">
            Loading 4K Ray-Traced View…
          </div>
        </div>
      )}

      {/* Top Bar */}
      <div className="absolute top-4 left-4 right-4 z-30 flex items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#15120e]/85 hover:bg-[#241e17] text-[#f5efe6] border border-white/15 text-[11px] font-semibold tracking-[0.14em] uppercase cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Home
          </button>
          <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-[#15120e]/85 border border-[#c8a45d]/45 text-[#f5efe6]">
            <Sparkles className="w-3.5 h-3.5 text-[#e6c47a]" />
            <span className="text-[11px] font-semibold tracking-[0.15em] uppercase">
              4K Tour · {activeRoom.label}
            </span>
          </div>
          <div className="flex items-center p-1 rounded-full bg-[#15120e]/88 border border-[#c8a45d]/40">
            <button
              type="button"
              onClick={() => switchResidence('f14')}
              className={`px-3 py-1 rounded-full text-[10px] font-semibold tracking-[0.12em] uppercase cursor-pointer transition-all ${
                residenceType === 'f14' ? 'bg-[#c8a45d] text-[#14110c]' : 'text-[#e8dfd0] hover:text-white'
              }`}
            >
              F14 Penthouse
            </button>
            <button
              type="button"
              onClick={() => switchResidence('duplex')}
              className={`px-3 py-1 rounded-full text-[10px] font-semibold tracking-[0.12em] uppercase cursor-pointer transition-all ${
                residenceType === 'duplex' ? 'bg-[#c8a45d] text-[#14110c]' : 'text-[#e8dfd0] hover:text-white'
              }`}
            >
              5BE2HK
            </button>
            <button
              type="button"
              onClick={() => switchResidence('4bhk')}
              className={`px-3 py-1 rounded-full text-[10px] font-semibold tracking-[0.12em] uppercase cursor-pointer transition-all ${
                residenceType === '4bhk' ? 'bg-[#c8a45d] text-[#14110c]' : 'text-[#e8dfd0] hover:text-white'
              }`}
            >
              4B2HK
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={() => setShowMinimap((v) => !v)}
            className={`px-3 py-2 rounded-full border text-[11px] font-semibold tracking-[0.12em] uppercase flex items-center gap-1.5 cursor-pointer ${
              showMinimap
                ? 'bg-[#c8a45d]/20 text-[#f0d9ad] border-[#c8a45d]/60'
                : 'bg-[#15120e]/85 text-[#f5efe6] border-white/15'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" />
            Floorplan
          </button>
          <button
            type="button"
            onClick={onSwitchTo3D}
            className="px-3.5 py-2 rounded-full bg-[#15120e]/85 hover:bg-[#241e17] text-[#f5efe6] border border-white/15 text-[11px] font-semibold tracking-[0.13em] uppercase cursor-pointer"
          >
            3D Free Walk
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-2 rounded-full bg-[#15120e]/85 hover:bg-[#241e17] text-[#f5efe6] border border-white/15 cursor-pointer"
            title="Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onOpenBooking}
            className="px-4 py-2 rounded-full bg-[#c8a45d] hover:bg-[#d8b772] text-[#14110c] text-[11px] font-bold tracking-[0.15em] uppercase cursor-pointer shadow-lg"
          >
            Inquire
          </button>
        </div>
      </div>

      {/* Live Interactive 2D Floorplan Minimap (Top-Right like Video-830) */}
      {showMinimap && (
        <div className="absolute top-16 right-4 z-30 w-[235px] sm:w-[260px] rounded-2xl bg-[#f7f4ee]/94 border border-[#c8a45d]/45 shadow-2xl p-3 text-[#1a1612]">
          <div className="flex items-center justify-between text-[9px] font-bold tracking-[0.16em] uppercase text-[#7a6850] mb-1.5">
            <span>
              {residenceType === 'f14'
                ? 'F14–15 PENTHOUSE · PAGE 26'
                : residenceType === 'duplex'
                ? '5BE2HK DUPLEX · PAGE 25'
                : '4B2HK LAYOUT · LIVE MAP'}
            </span>
            <span>
              {residenceType === 'f14' ? '5,725 SQFT' : residenceType === 'duplex' ? '5,015 SQFT' : '2,834 SQFT'}
            </span>
          </div>
          <svg viewBox="0 0 200 130" className="w-full h-auto block">
            {residenceType === 'f14' ? (
              <>
                {/* Page 26 Floor 14-15 Inverted Penthouse Schematic */}
                <rect x="6" y="10" width="46" height="58" fill="#dbe6cf" stroke="#2c241b" strokeWidth="1.6" />
                <rect x="52" y="10" width="142" height="104" fill="#fcfaf6" stroke="#2c241b" strokeWidth="2" />
                <rect x="18" y="68" width="34" height="46" fill="#fcfaf6" stroke="#2c241b" strokeWidth="1.6" />
                <line x1="52" y1="68" x2="140" y2="68" stroke="#2c241b" strokeWidth="1.4" />
                <line x1="140" y1="10" x2="140" y2="114" stroke="#2c241b" strokeWidth="1.4" />
                <line x1="140" y1="64" x2="194" y2="64" stroke="#2c241b" strokeWidth="1.4" />
                <line x1="82" y1="68" x2="82" y2="114" stroke="#2c241b" strokeWidth="1.2" />
                <text x="29" y="34" textAnchor="middle" fontSize="5.2" fill="#3a5228" fontWeight="700">2-HT. SKY</text>
                <text x="29" y="42" textAnchor="middle" fontSize="5.2" fill="#3a5228" fontWeight="700">GARDEN</text>
                <text x="96" y="28" textAnchor="middle" fontSize="5.8" fill="#6f6254" fontWeight="600">ENT. SALON / 15F LIVING</text>
                <text x="66" y="84" textAnchor="middle" fontSize="5.4" fill="#6f6254" fontWeight="600">MASTER-1</text>
                <text x="110" y="84" textAnchor="middle" fontSize="5.4" fill="#6f6254" fontWeight="600">SITTING / KITCHEN</text>
                <text x="167" y="28" textAnchor="middle" fontSize="5.5" fill="#6f6254" fontWeight="600">NE SUITE</text>
                <text x="167" y="86" textAnchor="middle" fontSize="5.5" fill="#6f6254" fontWeight="600">SE SUITE</text>
              </>
            ) : (
              <>
                {/* Outer Apartment Shell */}
                <rect x="6" y="10" width="188" height="92" fill="#fcfaf6" stroke="#2c241b" strokeWidth="2" />
                {/* Balcony Deck */}
                <rect x="52" y="102" width="96" height="22" fill="#efe9de" stroke="#2c241b" strokeWidth="1.5" strokeDasharray="3 2" />
                {/* Room Dividers */}
                <line x1="50" y1="10" x2="50" y2="102" stroke="#2c241b" strokeWidth="1.4" />
                <line x1="6" y1="54" x2="50" y2="54" stroke="#2c241b" strokeWidth="1.4" />
                <line x1="50" y1="56" x2="100" y2="56" stroke="#2c241b" strokeWidth="1.4" />
                <line x1="100" y1="10" x2="100" y2="56" stroke="#2c241b" strokeWidth="1.4" />
                <line x1="138" y1="10" x2="138" y2="102" stroke="#2c241b" strokeWidth="1.4" />
                <line x1="138" y1="58" x2="194" y2="58" stroke="#2c241b" strokeWidth="1.4" />
                <line x1="156" y1="58" x2="156" y2="102" stroke="#2c241b" strokeWidth="1.2" />

                {/* Room Labels */}
                <text x="28" y="34" textAnchor="middle" fontSize="6" fill="#6f6254" fontWeight="600">FOYER</text>
                <text x="75" y="25" textAnchor="middle" fontSize="6" fill="#6f6254" fontWeight="600">KITCHEN</text>
                <text x="119" y="25" textAnchor="middle" fontSize="6" fill="#6f6254" fontWeight="600">GUEST</text>
                <text x="166" y="25" textAnchor="middle" fontSize="6" fill="#6f6254" fontWeight="600">KID&apos;S</text>
                <text x="28" y="68" textAnchor="middle" fontSize="6" fill="#6f6254" fontWeight="600">PARENT&apos;S</text>
                <text x="74" y="94" textAnchor="middle" fontSize="6" fill="#6f6254" fontWeight="600">LIVING</text>
                <text x="112" y="94" textAnchor="middle" fontSize="6" fill="#6f6254" fontWeight="600">DINING</text>
                <text x="147" y="94" textAnchor="middle" fontSize="5" fill="#6f6254" fontWeight="600">BATH</text>
                <text x="175" y="94" textAnchor="middle" fontSize="6" fill="#6f6254" fontWeight="600">MASTER</text>
                <text x="100" y="121" textAnchor="middle" fontSize="5.5" fill="#6f6254" fontWeight="600">LAKE BALCONY</text>
              </>
            )}

            {/* Live Radar View Cone */}
            <g transform={`translate(${activeRoom.mapX}, ${activeRoom.mapY}) rotate(${radarYawDeg})`}>
              <path d="M 0 0 L 22 -12 A 24 24 0 0 1 22 12 Z" fill="rgba(200, 164, 93, 0.42)" />
            </g>

            {/* Clickable Room Nodes */}
            {roomsList.map((r) => {
              const isCurrent = r.id === activeRoom.id;
              return (
                <g
                  key={r.id}
                  onClick={() => stepToRoom(r.id)}
                  style={{ cursor: 'pointer' }}
                >
                  {isCurrent && (
                    <circle cx={r.mapX} cy={r.mapY} r="7.5" fill="rgba(200, 164, 93, 0.35)" />
                  )}
                  <circle
                    cx={r.mapX}
                    cy={r.mapY}
                    r={isCurrent ? 4.3 : 3.2}
                    fill={isCurrent ? '#b8872d' : '#ffffff'}
                    stroke={isCurrent ? '#1a1612' : '#7a6850'}
                    strokeWidth="1.2"
                  />
                </g>
              );
            })}
          </svg>
          <div className="mt-1 text-[9px] text-[#6d5d48] text-center tracking-wide">
            Click any dot on the plan to jump straight to that room
          </div>
        </div>
      )}

      {/* Bottom Room Selector & Drag Hint */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2 max-w-[96vw]">
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#15120e]/75 border border-white/10 text-[#e4dac8] text-[10px] tracking-[0.14em] uppercase">
          <Compass className="w-3 h-3 text-[#e6c47a]" />
          Drag to look 360° · Click pins or floorplan dots to step inside
        </div>

        <div className="flex items-center gap-1 p-1.5 rounded-full bg-[#15120e]/90 border border-[#c8a45d]/35 shadow-2xl overflow-x-auto max-w-full">
          {roomsList.map((room) => {
            const active = room.id === activeRoom.id;
            return (
              <button
                key={room.id}
                type="button"
                onClick={() => stepToRoom(room.id)}
                className={`px-3 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.1em] uppercase whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-[#c8a45d] text-[#14110c] shadow'
                    : 'text-[#e8dfd0] hover:bg-white/10'
                }`}
              >
                {room.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
