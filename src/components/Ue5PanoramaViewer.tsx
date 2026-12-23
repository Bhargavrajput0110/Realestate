import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowLeft, Compass, Maximize2, Minimize2, Sparkles } from 'lucide-react';

export interface Ue5PanoRoom {
  id: string;
  label: string;
  subtitle: string;
  image: string;
  initialYawDeg: number;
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
    subtitle: '4B2HK · Ray-Traced 4K 360°',
    image: '/ue5-panos/01_living.jpg',
    initialYawDeg: 155,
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
    subtitle: 'Minotti Dining Salon · Ray-Traced 4K 360°',
    image: '/ue5-panos/02_dining.jpg',
    initialYawDeg: 175,
    hotspots: [
      { targetRoomId: '04_balcony', label: 'Step to Lake Balcony', yawDeg: 95, pitchDeg: -6 },
      { targetRoomId: '05_master', label: 'Step to Master Suite', yawDeg: 185, pitchDeg: -7 },
      { targetRoomId: '01_living', label: 'Step to Living Salon', yawDeg: 15, pitchDeg: -7 },
      { targetRoomId: '03_kitchen', label: 'Step to Italian Kitchen', yawDeg: 295, pitchDeg: -7 },
    ],
  },
  {
    id: '03_kitchen',
    label: 'Italian Modular Kitchen',
    subtitle: 'Calacatta Waterfall Island · Ray-Traced 4K 360°',
    image: '/ue5-panos/03_kitchen.jpg',
    initialYawDeg: 185,
    hotspots: [
      { targetRoomId: '01_living', label: 'Step to Living Salon', yawDeg: 145, pitchDeg: -7 },
      { targetRoomId: '02_dining', label: 'Step to Family Dining', yawDeg: 115, pitchDeg: -7 },
    ],
  },
  {
    id: '04_balcony',
    label: 'Sevasi Lake Balcony',
    subtitle: 'Panoramic Lakefront Deck · Ray-Traced 4K 360°',
    image: '/ue5-panos/04_balcony.jpg',
    initialYawDeg: 265,
    hotspots: [
      { targetRoomId: '01_living', label: 'Step Inside · Living', yawDeg: 290, pitchDeg: -6 },
      { targetRoomId: '02_dining', label: 'Step Inside · Dining', yawDeg: 245, pitchDeg: -6 },
    ],
  },
  {
    id: '05_master',
    label: 'Master Bedroom Suite',
    subtitle: 'Ultima King Suite · Ray-Traced 4K 360°',
    image: '/ue5-panos/05_master.jpg',
    initialYawDeg: 170,
    hotspots: [
      { targetRoomId: '02_dining', label: 'Back to Family Dining', yawDeg: 35, pitchDeg: -7 },
    ],
  },
  {
    id: '06_parents',
    label: "Parent's Bedroom Suite",
    subtitle: 'Private Suite · Ray-Traced 4K 360°',
    image: '/ue5-panos/06_parents.jpg',
    initialYawDeg: 175,
    hotspots: [
      { targetRoomId: '01_living', label: 'Back to Living Salon', yawDeg: 10, pitchDeg: -7 },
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
  const [activeRoomId, setActiveRoomId] = useState<string>('01_living');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isStepping, setIsStepping] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const stepToRoom = (targetId: string) => {
    if (targetId === activeRoomId || isStepping) return;
    setIsStepping(true);
    targetFovRef.current = 46; // Matterport-style smooth walk-forward zoom glide!
    setTimeout(() => {
      setActiveRoomId(targetId);
      targetFovRef.current = 72;
      setTimeout(() => setIsStepping(false), 220);
    }, 260);
  };
  const [projectedHotspots, setProjectedHotspots] = useState<
    { targetRoomId: string; label: string; x: number; y: number; visible: boolean }[]
  >([]);

  const activeRoom = UE5_PANO_ROOMS.find((r) => r.id === activeRoomId) ?? UE5_PANO_ROOMS[0];
  const activeRoomRef = useRef(activeRoom);
  activeRoomRef.current = activeRoom;

  const yawRef = useRef<number>(activeRoom.initialYawDeg);
  const pitchRef = useRef<number>(0);
  const fovRef = useRef<number>(72);
  const targetFovRef = useRef<number>(72);
  const sphereMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const textureCacheRef = useRef<Map<string, THREE.Texture>>(new Map());

  // Initialize lightweight Three.js 360 sphere renderer (runs at 60 FPS on any device)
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
    geom.scale(-1, 1, 1); // Render inside of sphere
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

      // Project 3D hotspots to screen coordinates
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

  // Load room panorama texture (cached for instant switching)
  useEffect(() => {
    const mat = sphereMatRef.current;
    if (!mat) return;
    yawRef.current = activeRoom.initialYawDeg;
    pitchRef.current = 0;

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
            Loading 4K UE5 Lumen View…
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
              UE5 Lumen 4K · {activeRoom.label}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 pointer-events-auto">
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

      {/* Bottom Room Selector & Drag Hint */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2.5 max-w-[96vw]">
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#15120e]/75 border border-white/10 text-[#e4dac8] text-[10px] tracking-[0.14em] uppercase">
          <Compass className="w-3 h-3 text-[#e6c47a]" />
          Drag to look 360° · Scroll to zoom · Click room pins to step inside
        </div>

        <div className="flex items-center gap-1.5 p-1.5 rounded-full bg-[#15120e]/90 border border-[#c8a45d]/35 shadow-2xl overflow-x-auto max-w-full">
          {UE5_PANO_ROOMS.map((room) => {
            const active = room.id === activeRoom.id;
            return (
              <button
                key={room.id}
                type="button"
                onClick={() => stepToRoom(room.id)}
                className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold tracking-[0.1em] uppercase whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-[#c8a45d] text-[#14110c] shadow'
                    : 'text-[#e8dfd0] hover:bg-white/10'
                }`}
              >
                {room.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

