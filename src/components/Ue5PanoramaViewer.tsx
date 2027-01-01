import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  Footprints,
  Layers,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Moon,
  Pause,
  Sparkles,
  Sun,
  Sunset,
} from 'lucide-react';
import type { EllementoUnitId } from './EllementoTowerShowcase';
import { TowerElevatorRail } from './TowerElevatorRail';
import { Interactive3DDollhouseModal } from './Interactive3DDollhouseModal';
import { luxurySound } from '../utils/luxurySound';

export interface Ue5PanoRoom {
  id: string;
  label: string;
  shortLabel: string;
  subtitle: string;
  image: string;
  /** Optional physically ray-traced Evening/Night Cycles panorama (warm cove LEDs + chandeliers ON) */
  nightImage?: string;
  initialYawDeg: number;
  floorLevel: 'lower' | 'upper';
  /** Position on the 200x130 SVG architectural minimap */
  mapX: number;
  mapY: number;
  hotspots: {
    targetRoomId: string;
    label: string;
    yawDeg: number;
    pitchDeg: number;
    /** When true, dynamically returns to the bedroom the buyer entered from */
    returnToPrevious?: boolean;
  }[];
}

export const UE5_DUPLEX_ROOMS: Ue5PanoRoom[] = [
  {
    id: 'd1_salon',
    label: 'Lower · Double-Height Living & Dining',
    shortLabel: 'Grand Salon',
    subtitle: 'Duplex Lower Level · 5,015 SQFT · 4K 360°',
    image: '/ue5-panos/d1_salon.jpg?v=plainglass6',
    nightImage: '/ue5-panos/d1_salon_night.jpg?v=l4',
    initialYawDeg: 270,
    floorLevel: 'lower',
    mapX: 88,
    mapY: 78,
    hotspots: [
      { targetRoomId: 'd3_terrace', label: '32-ft Sky Terrace', yawDeg: 270, pitchDeg: -16 },
      { targetRoomId: 'd2_kitchen', label: 'Italian Kitchen', yawDeg: 95, pitchDeg: -16 },
      { targetRoomId: 'd12_lower_wfh', label: 'Private Study', yawDeg: 52, pitchDeg: -15 },
      { targetRoomId: 'd11_lower_foyer', label: 'Grand Foyer', yawDeg: 18, pitchDeg: -14 },
      { targetRoomId: 'd7_lower_parents', label: "Parent's Suite", yawDeg: 345, pitchDeg: -9 },
      { targetRoomId: 'd8_lower_guest1', label: 'Guest Suite I', yawDeg: 202, pitchDeg: -9 },
      { targetRoomId: 'd9_lower_guest2', label: 'Guest Suite II', yawDeg: 165, pitchDeg: -9 },
      { targetRoomId: 'd4_upper_lounge', label: 'Upper Level', yawDeg: 132, pitchDeg: 10 },
    ],
  },
  {
    id: 'd11_lower_foyer',
    label: 'Lower · Grand Foyer & Mandir',
    shortLabel: 'Foyer',
    subtitle: 'Duplex Lower Level · Private Fluted Walnut Entrance',
    image: '/ue5-panos/d11_foyer_clean.jpg?v=dense4k',
    initialYawDeg: 180,
    floorLevel: 'lower',
    mapX: 28,
    mapY: 34,
    hotspots: [
      { targetRoomId: 'd12_lower_wfh', label: 'Private Study', yawDeg: 265, pitchDeg: -14 },
      { targetRoomId: 'd1_salon', label: 'Grand Salon', yawDeg: 175, pitchDeg: -14 },
    ],
  },
  {
    id: 'd12_lower_wfh',
    label: 'Lower · Executive Study',
    shortLabel: 'Study',
    subtitle: 'Duplex Lower Level · Private Glass-Front Study',
    image: '/ue5-panos/d12_lower_wfh.jpg?v=2',
    initialYawDeg: 90,
    floorLevel: 'lower',
    mapX: 63,
    mapY: 34,
    hotspots: [
      { targetRoomId: 'd11_lower_foyer', label: 'Grand Foyer', yawDeg: 15, pitchDeg: -14 },
      { targetRoomId: 'd2_kitchen', label: 'Italian Kitchen', yawDeg: 135, pitchDeg: -14 },
      { targetRoomId: 'd1_salon', label: 'Grand Salon', yawDeg: 235, pitchDeg: -14 },
    ],
  },
  {
    id: 'd2_kitchen',
    label: 'Lower · Open L-Shape Italian Kitchen',
    shortLabel: 'Kitchen',
    subtitle: 'Duplex Lower Level · Airy Calacatta L-Kitchen',
    image: '/ue5-panos/d2_kitchen.jpg?v=hd6k2',
    nightImage: '/ue5-panos/d2_kitchen_night.jpg?v=l4',
    initialYawDeg: 65,
    floorLevel: 'lower',
    mapX: 96,
    mapY: 36,
    hotspots: [
      { targetRoomId: 'd1_salon', label: 'Grand Salon', yawDeg: 280, pitchDeg: -16 },
      { targetRoomId: 'd12_lower_wfh', label: 'Private Study', yawDeg: 230, pitchDeg: -14 },
      { targetRoomId: 'd9_lower_guest2', label: 'Guest Suite II', yawDeg: 330, pitchDeg: -14 },
    ],
  },
  {
    id: 'd3_terrace',
    label: 'Lower · 32-ft Lakefront Sky Terrace',
    shortLabel: 'Sky Terrace',
    subtitle: 'Duplex Lower Level · Real Sevasi View (Floors 8–13)',
    image: '/ue5-panos/d3_terrace.jpg?v=hd6k2',
    nightImage: '/ue5-panos/d3_terrace_night.jpg?v=l4',
    initialYawDeg: 265,
    floorLevel: 'lower',
    mapX: 95,
    mapY: 114,
    hotspots: [
      { targetRoomId: 'd1_salon', label: 'Step Inside · Salon', yawDeg: 85, pitchDeg: -14 },
    ],
  },
  {
    id: 'd7_lower_parents',
    label: "Lower · Parent's Bedroom Suite",
    shortLabel: "Parent's",
    subtitle: 'Duplex Lower Level · En-Suite Spa Bath',
    image: '/ue5-panos/d7_lower_parents.jpg?v=hd6k2',
    initialYawDeg: 0,
    floorLevel: 'lower',
    mapX: 28,
    mapY: 80,
    hotspots: [
      { targetRoomId: 'd10_spa_bath', label: 'En-Suite Spa Bath', yawDeg: 315, pitchDeg: -14 },
      { targetRoomId: 'd1_salon', label: 'Grand Salon', yawDeg: 122, pitchDeg: -12 },
    ],
  },
  {
    id: 'd8_lower_guest1',
    label: 'Lower · Guest Suite I',
    shortLabel: 'Guest I',
    subtitle: 'Duplex Lower Level · En-Suite Spa Bath',
    image: '/ue5-panos/d8_lower_guest1.jpg?v=hd6k2',
    initialYawDeg: 180,
    floorLevel: 'lower',
    mapX: 168,
    mapY: 82,
    hotspots: [
      { targetRoomId: 'd1_salon', label: 'Grand Salon', yawDeg: 0, pitchDeg: -10 },
      { targetRoomId: 'd10_spa_bath', label: 'En-Suite Spa Bath', yawDeg: 40, pitchDeg: -12 },
    ],
  },
  {
    id: 'd9_lower_guest2',
    label: 'Lower · Guest Suite II',
    shortLabel: 'Guest II',
    subtitle: 'Duplex Lower Level · En-Suite Spa Bath',
    image: '/ue5-panos/d9_lower_guest2.jpg?v=3',
    initialYawDeg: 180,
    floorLevel: 'lower',
    mapX: 168,
    mapY: 34,
    hotspots: [
      { targetRoomId: 'd1_salon', label: 'Grand Salon', yawDeg: 259, pitchDeg: -10 },
      { targetRoomId: 'd10_spa_bath', label: 'En-Suite Spa Bath', yawDeg: 330, pitchDeg: -12 },
    ],
  },
  {
    id: 'd10_spa_bath',
    label: 'Luxury En-Suite Spa Bathroom',
    shortLabel: 'Spa Bath',
    subtitle: 'Duplex Lower Level · Backlit Mirror, Travertine & Glass Rain Shower',
    image: '/ue5-panos/f14_9_upper_bath.jpg?v=hd2',
    initialYawDeg: 0,
    floorLevel: 'lower',
    mapX: 146,
    mapY: 80,
    hotspots: [
      { targetRoomId: 'd8_lower_guest1', label: 'Back to Suite', yawDeg: 145, pitchDeg: -14, returnToPrevious: true },
      { targetRoomId: 'd1_salon', label: 'Grand Salon', yawDeg: 195, pitchDeg: -16 },
    ],
  },
  {
    id: 'd4_upper_lounge',
    label: 'Upper · Entertainment Lounge',
    shortLabel: 'Upper Lounge',
    subtitle: 'Duplex Upper Level · Overlooking 2-Ht. Void',
    image: '/ue5-panos/d4_upper_lounge.jpg?v=hd6k13',
    nightImage: '/ue5-panos/d4_upper_lounge_night.jpg?v=l4',
    initialYawDeg: 270,
    floorLevel: 'upper',
    mapX: 94,
    mapY: 36,
    hotspots: [
      { targetRoomId: 'd5_upper_master', label: 'Master Suite', yawDeg: 180, pitchDeg: -8 },
      { targetRoomId: 'd6_upper_kids', label: "Kid's Suite", yawDeg: 13, pitchDeg: -8 },
      { targetRoomId: 'd1_salon', label: 'Lower Level', yawDeg: 145, pitchDeg: -16 },
    ],
  },
  {
    id: 'd5_upper_master',
    label: 'Upper · Master Suite',
    shortLabel: 'Master Suite',
    subtitle: 'Duplex Upper Level · Private Suite & Spa Bath',
    image: '/ue5-panos/d5_upper_master.jpg?v=hd6k3',
    nightImage: '/ue5-panos/d5_upper_master_night.jpg?v=l4',
    initialYawDeg: 90,
    floorLevel: 'upper',
    mapX: 168,
    mapY: 34,
    hotspots: [
      { targetRoomId: 'd10_upper_bath', label: 'Master Spa Bath', yawDeg: 40, pitchDeg: -12 },
      { targetRoomId: 'd4_upper_lounge', label: 'Upper Lounge', yawDeg: 0, pitchDeg: -12 },
    ],
  },
  {
    id: 'd6_upper_kids',
    label: "Upper · Kid's Suite",
    shortLabel: "Kid's Suite",
    subtitle: 'Duplex Upper Level · En-Suite Dress & Spa Bath',
    image: '/ue5-panos/d6_upper_kids.jpg?v=hd6k3',
    initialYawDeg: 0,
    floorLevel: 'upper',
    mapX: 28,
    mapY: 34,
    hotspots: [
      { targetRoomId: 'd10_upper_bath', label: 'En-Suite Spa Bath', yawDeg: 140, pitchDeg: -12 },
      { targetRoomId: 'd4_upper_lounge', label: 'Upper Lounge', yawDeg: 180, pitchDeg: -12 },
    ],
  },
  {
    id: 'd10_upper_bath',
    label: 'Upper · En-Suite Spa Bathroom',
    shortLabel: 'Spa Bath',
    subtitle: 'Duplex Upper Level · Backlit Mirror, Travertine & Glass Rain Shower',
    image: '/ue5-panos/f14_9_upper_bath.jpg?v=hd2',
    initialYawDeg: 0,
    floorLevel: 'upper',
    mapX: 148,
    mapY: 34,
    hotspots: [
      { targetRoomId: 'd5_upper_master', label: 'Back to Suite', yawDeg: 145, pitchDeg: -14, returnToPrevious: true },
      { targetRoomId: 'd4_upper_lounge', label: 'Upper Lounge', yawDeg: 195, pitchDeg: -16 },
    ],
  },
];

interface Ue5PanoramaViewerProps {
  floorNumber?: number;
  onBack: () => void;
  onOpenSplatWalk?: () => void;
  onOpenBooking: () => void;
  onSwitchUnit?: (unitId: EllementoUnitId, floorNumber?: number) => void;
}

function getRoomEditorialMeta(roomId: string, label: string): { quote: string; materials: string[] } {
  const id = roomId.toLowerCase();
  if (id.includes('salon'))
    return {
      quote: 'Double-height travertine, fluted walnut & panoramic lake glass',
      materials: ['Italian Travertine', 'Fluted Walnut', 'Brushed Bronze'],
    };
  if (id.includes('kitchen'))
    return {
      quote: 'Open L-shape Italian kitchen with warm oak cabinetry & hidden LEDs',
      materials: ['Calacatta Stone', 'Warm Oak', 'Matte Bronze'],
    };
  if (id.includes('terrace') || id.includes('balcony'))
    return {
      quote: '32-ft private sky terrace overlooking Sevasi Lakefront',
      materials: ['Honed Basalt', 'Toughened Glass', 'Teak Deck'],
    };
  if (id.includes('kids'))
    return {
      quote: 'Private junior suite with serene finishes, study nook & en-suite bath',
      materials: ['Natural Oak', 'Woven Linen', 'Brushed Bronze'],
    };
  if (id.includes('master'))
    return {
      quote: 'Sanctuary suite with bespoke linen, walnut & horizon views',
      materials: ['Belgian Linen', 'Smoked Oak', 'Brushed Brass'],
    };
  if (id.includes('bath'))
    return {
      quote: 'Spa-grade backlit mirror, travertine vanity & glass rain shower',
      materials: ['Honed Travertine', 'Backlit Mirror', 'Brushed Brass'],
    };
  if (id.includes('lounge') || id.includes('upper'))
    return {
      quote: 'Elevated private mezzanine overlooking the 22-ft void',
      materials: ['Smoked Walnut', 'Bouclé Fabric', 'Low-Iron Glass'],
    };
  return {
    quote: `${label} crafted in warm architectural stone & natural timber`,
    materials: ['Travertine', 'Natural Oak', 'Brushed Bronze'],
  };
}

export const Ue5PanoramaViewer: React.FC<Ue5PanoramaViewerProps> = ({
  floorNumber = 11,
  onBack,
  onOpenSplatWalk,
  onOpenBooking,
  onSwitchUnit,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const roomsList = UE5_DUPLEX_ROOMS;
  const [activeRoomId, setActiveRoomId] = useState<string>('d1_salon');
  const [isAutoWalk, setIsAutoWalk] = useState<boolean>(false);
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(true);
  const [isSwitchingRoom, setIsSwitchingRoom] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showMinimap, setShowMinimap] = useState<boolean>(true);
  const [minimapMode, setMinimapMode] = useState<'3d' | '2d'>('3d');
  const [showCutawayModal, setShowCutawayModal] = useState<boolean>(false);
  const [cutawayLevel, setCutawayLevel] = useState<'lower' | 'upper'>('lower');
  const [roomMood, setRoomMood] = useState<'day' | 'sunset' | 'evening'>('day');
  const [radarYawDeg, setRadarYawDeg] = useState<number>(270);
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(false);
  const [floorCursor, setFloorCursor] = useState<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: false,
  });
  const [projectedHotspots, setProjectedHotspots] = useState<
    { targetRoomId: string; label: string; x: number; y: number; visible: boolean }[]
  >([]);

  const activeRoom = roomsList.find((r) => r.id === activeRoomId) ?? roomsList[0];
  const activeFloor: 'lower' | 'upper' = activeRoom.floorLevel;
  const floorRooms = roomsList.filter((r) => r.floorLevel === activeFloor);
  const activeRoomRef = useRef(activeRoom);
  activeRoomRef.current = activeRoom;
  const prevRoomIdRef = useRef<string>('d1_salon');
  const isAutoWalkRef = useRef(isAutoWalk);
  isAutoWalkRef.current = isAutoWalk;
  const isSteppingRef = useRef(false);

  const yawRef = useRef<number>(activeRoom.initialYawDeg);
  const yawVelRef = useRef<number>(0);
  const pitchRef = useRef<number>(0);
  const fovRef = useRef<number>(76);
  const targetFovRef = useRef<number>(72);
  const droneArrivalRef = useRef<boolean>(true);
  const [entryVeil, setEntryVeil] = useState<boolean>(true);
  const [isCleanView, setIsCleanView] = useState<boolean>(false);
  const [showGestureHint, setShowGestureHint] = useState<boolean>(true);

  useEffect(() => {
    const t = window.setTimeout(() => setShowGestureHint(false), 4200);
    return () => window.clearTimeout(t);
  }, []);
  const camOffsetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 0));
  const walkBobRef = useRef<number>(0);
  const walkHoldRef = useRef<number>(0);
  const keysHeldRef = useRef<Set<string>>(new Set());
  const sphereMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const prevSphereMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const crossfadeRef = useRef<number>(1.0);
  const textureCacheRef = useRef<Map<string, THREE.Texture>>(new Map());
  const lastRadarSyncRef = useRef<number>(0);
  const lastHotspotSyncRef = useRef<number>(0);
  const lastTapRef = useRef<{ time: number; x: number; y: number }>({ time: 0, x: 0, y: 0 });
  const pinchDistRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      setIsTouchDevice(window.matchMedia('(pointer: coarse)').matches);
    }
  }, []);

  const resolveHotspotTarget = (hs: Ue5PanoRoom['hotspots'][number]) => {
    if (hs.returnToPrevious) {
      const prev = prevRoomIdRef.current;
      const prevRoom = roomsList.find((r) => r.id === prev);
      if (prevRoom && prevRoom.id !== activeRoomRef.current.id && prevRoom.floorLevel === activeRoomRef.current.floorLevel) {
        return prevRoom.id;
      }
    }
    return hs.targetRoomId;
  };

  const stepToRoom = (targetId: string) => {
    if (targetId === activeRoomRef.current.id || isSteppingRef.current) return;
    luxurySound.playFloorTick(floorNumber);
    isSteppingRef.current = true;
    prevRoomIdRef.current = activeRoomRef.current.id;
    if (sphereMatRef.current?.map && prevSphereMatRef.current) {
      prevSphereMatRef.current.map = sphereMatRef.current.map;
      prevSphereMatRef.current.opacity = 1.0;
      prevSphereMatRef.current.needsUpdate = true;
    }
    targetFovRef.current = 58;
    window.setTimeout(() => {
      camOffsetRef.current.set(0, 0, 0);
      walkHoldRef.current = 0;
      setActiveRoomId(targetId);
      targetFovRef.current = 72;
      window.setTimeout(() => {
        isSteppingRef.current = false;
      }, 260);
    }, 140);
  };

  const switchFloor = (floor: 'lower' | 'upper') => {
    if (floor === activeFloor) return;
    const first = roomsList.find((r) => r.floorLevel === floor);
    if (first) stepToRoom(first.id);
  };

  const walkForward = (yawBiasDeg = 0) => {
    setIsAutoWalk(false);
    const room = activeRoomRef.current;
    if (room.hotspots.length === 0) return;
    const curYaw = (((yawRef.current + yawBiasDeg) % 360) + 360) % 360;
    let best: Ue5PanoRoom['hotspots'][number] | null = null;
    let bestDiff = 999;
    for (const hs of room.hotspots) {
      const hy = ((hs.yawDeg % 360) + 360) % 360;
      const d = Math.min(Math.abs(curYaw - hy), 360 - Math.abs(curYaw - hy));
      if (d < bestDiff) {
        bestDiff = d;
        best = hs;
      }
    }
    if (best && bestDiff <= 55) {
      stepToRoom(resolveHotspotTarget(best));
    }
  };

  const walkBackward = () => {
    setIsAutoWalk(false);
    const prev = prevRoomIdRef.current;
    if (prev && prev !== activeRoomRef.current.id) {
      stepToRoom(prev);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        setIsAutoWalk(false);
        keysHeldRef.current.add(k);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => keysHeldRef.current.delete(e.key.toLowerCase());
    const onBlur = () => keysHeldRef.current.clear();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  useEffect(() => {
    if (!isAutoWalk) return;
    const timer = window.setInterval(() => {
      const idx = roomsList.findIndex((r) => r.id === activeRoomRef.current.id);
      const next = roomsList[(idx + 1) % roomsList.length];
      if (next) stepToRoom(next.id);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [isAutoWalk, roomsList]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(72, el.clientWidth / el.clientHeight, 0.1, 200);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);

    const geom = new THREE.SphereGeometry(50, 64, 32);
    geom.scale(-1, 1, 1);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1 });
    sphereMatRef.current = mat;
    const sphere = new THREE.Mesh(geom, mat);
    sphere.renderOrder = 2;
    scene.add(sphere);

    const prevGeom = new THREE.SphereGeometry(52, 48, 24);
    prevGeom.scale(-1, 1, 1);
    const prevMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
    prevSphereMatRef.current = prevMat;
    const prevSphere = new THREE.Mesh(prevGeom, prevMat);
    prevSphere.renderOrder = 1;
    scene.add(prevSphere);

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let dragDist = 0;
    let frameId = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch' && pinchDistRef.current !== null) return;
      dragging = true;
      yawVelRef.current = 0;
      dragDist = 0;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        dragDist += Math.abs(dx) + Math.abs(dy);
        lastX = e.clientX;
        lastY = e.clientY;
        const stepYaw = -dx * 0.18;
        yawRef.current += stepYaw;
        yawVelRef.current = stepYaw * 0.45;
        pitchRef.current = Math.max(-78, Math.min(78, pitchRef.current + dy * 0.16));
      }
      if (e.pointerType === 'mouse') {
        const onFloor = e.clientY > window.innerHeight * 0.56 && e.clientY < window.innerHeight - 96;
        setFloorCursor({ x: e.clientX, y: e.clientY, visible: !dragging && onFloor });
      } else {
        setFloorCursor((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      }
    };
    const onPointerUp = (e: PointerEvent) => {
      const wasDragging = dragging;
      dragging = false;
      if (
        wasDragging &&
        dragDist < 6 &&
        e.clientY > window.innerHeight * 0.56 &&
        e.clientY < window.innerHeight - 105
      ) {
        const now = performance.now();
        const dtTap = now - lastTapRef.current.time;
        const dTap = Math.hypot(e.clientX - lastTapRef.current.x, e.clientY - lastTapRef.current.y);
        if (dtTap < 360 && dTap < 48) {
          const normX = (e.clientX / window.innerWidth - 0.5) * 2;
          walkForward(normX * 28);
          lastTapRef.current = { time: 0, x: 0, y: 0 };
        } else {
          lastTapRef.current = { time: now, x: e.clientX, y: e.clientY };
        }
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetFovRef.current = Math.max(42, Math.min(88, targetFovRef.current + e.deltaY * 0.04));
      luxurySound.playScrollTick(Math.round((88 - targetFovRef.current) / 2.5));
    };
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        dragging = false;
        pinchDistRef.current = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinchDistRef.current !== null) {
        e.preventDefault();
        const nextDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const delta = pinchDistRef.current - nextDist;
        pinchDistRef.current = nextDist;
        targetFovRef.current = Math.max(42, Math.min(88, targetFovRef.current + delta * 0.12));
      }
    };
    const onTouchEnd = () => {
      pinchDistRef.current = null;
    };
    const onResize = () => {
      if (!el) return;
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    };

    const dom = renderer.domElement;
    dom.style.cursor = 'grab';
    dom.style.touchAction = 'none';
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });
    dom.addEventListener('touchstart', onTouchStart, { passive: true });
    dom.addEventListener('touchmove', onTouchMove, { passive: false });
    dom.addEventListener('touchend', onTouchEnd);
    window.addEventListener('resize', onResize);

    const tmpVec = new THREE.Vector3();
    let lastTs = performance.now();
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      if (crossfadeRef.current < 1.0 && sphereMatRef.current && prevSphereMatRef.current) {
        crossfadeRef.current = Math.min(1.0, crossfadeRef.current + dt * 3.0);
        sphereMatRef.current.opacity = crossfadeRef.current;
        prevSphereMatRef.current.opacity = 1.0 - crossfadeRef.current;
      }

      const keys = keysHeldRef.current;
      if (keys.has('a') || keys.has('arrowleft')) yawRef.current -= 105 * dt;
      if (keys.has('d') || keys.has('arrowright')) yawRef.current += 105 * dt;

      if (!dragging) {
        if (Math.abs(yawVelRef.current) > 0.01) {
          yawRef.current += yawVelRef.current;
          yawVelRef.current *= Math.exp(-9 * dt);
        } else if (isAutoWalkRef.current) {
          yawRef.current += 11 * dt;
        }
      }

      const thetaRad = THREE.MathUtils.degToRad(yawRef.current);
      const fwdX = Math.cos(thetaRad);
      const fwdZ = Math.sin(thetaRad);
      let walking = false;
      const maxR = 2.8;

      if (keys.has('w') || keys.has('arrowup')) {
        camOffsetRef.current.x += fwdX * 5.0 * dt;
        camOffsetRef.current.z += fwdZ * 5.0 * dt;
        walkHoldRef.current += dt;
        targetFovRef.current = Math.max(58, targetFovRef.current - 22 * dt);
        walking = true;
        if (walkHoldRef.current > 0.42 && !isSteppingRef.current) {
          walkHoldRef.current = 0;
          walkForward();
        }
      } else if (keys.has('s') || keys.has('arrowdown')) {
        camOffsetRef.current.x -= fwdX * 4.5 * dt;
        camOffsetRef.current.z -= fwdZ * 4.5 * dt;
        walkHoldRef.current += dt;
        walking = true;
        if (walkHoldRef.current > 0.42 && !isSteppingRef.current) {
          walkHoldRef.current = 0;
          walkBackward();
        }
      } else {
        walkHoldRef.current = 0;
        const decay = Math.exp(-5 * dt);
        camOffsetRef.current.x *= decay;
        camOffsetRef.current.z *= decay;
        if (!isSteppingRef.current && targetFovRef.current < 72 && Math.abs(targetFovRef.current - 72) < 15) {
          targetFovRef.current += (72 - targetFovRef.current) * Math.min(1, dt * 4);
        }
      }

      if (walking) {
        walkBobRef.current += dt * 7.5;
        camOffsetRef.current.y = Math.sin(walkBobRef.current) * 0.08;
      } else {
        camOffsetRef.current.y *= Math.exp(-8 * dt);
      }

      const horizLen = Math.hypot(camOffsetRef.current.x, camOffsetRef.current.z);
      if (horizLen > maxR) {
        camOffsetRef.current.x = (camOffsetRef.current.x / horizLen) * maxR;
        camOffsetRef.current.z = (camOffsetRef.current.z / horizLen) * maxR;
      }

      // Smooth DJI-gimbal deceleration & rock-steady hover lock upon entering the floor
      if (droneArrivalRef.current) {
        pitchRef.current += (0 - pitchRef.current) * Math.min(1, dt * 2.8);
        fovRef.current += (targetFovRef.current - fovRef.current) * Math.min(1, dt * 2.6);
        if (Math.abs(fovRef.current - targetFovRef.current) < 0.18 && Math.abs(pitchRef.current) < 0.08) {
          fovRef.current = targetFovRef.current;
          pitchRef.current = 0;
          droneArrivalRef.current = false;
        }
        camera.fov = fovRef.current;
        camera.updateProjectionMatrix();
      } else {
        fovRef.current += (targetFovRef.current - fovRef.current) * 0.14;
        if (Math.abs(camera.fov - fovRef.current) > 0.05) {
          camera.fov = fovRef.current;
          camera.updateProjectionMatrix();
        }
      }

      camera.position.copy(camOffsetRef.current);
      const phi = THREE.MathUtils.degToRad(90 - pitchRef.current);
      const look = new THREE.Vector3(
        camOffsetRef.current.x + 25 * Math.sin(phi) * Math.cos(thetaRad),
        camOffsetRef.current.y + 25 * Math.cos(phi),
        camOffsetRef.current.z + 25 * Math.sin(phi) * Math.sin(thetaRad)
      );
      camera.lookAt(look);
      renderer.render(scene, camera);

      if (now - lastRadarSyncRef.current > 80) {
        lastRadarSyncRef.current = now;
        setRadarYawDeg(yawRef.current);
      }

      if (now - lastHotspotSyncRef.current > 33) {
        lastHotspotSyncRef.current = now;
        const w = el.clientWidth;
        const h = el.clientHeight;
        const room = activeRoomRef.current;
        const lookDir = look.clone().sub(camera.position).normalize();
        const next = room.hotspots.map((hs) => {
          const hPhi = THREE.MathUtils.degToRad(90 - hs.pitchDeg);
          const hTheta = THREE.MathUtils.degToRad(hs.yawDeg);
          tmpVec.set(
            40 * Math.sin(hPhi) * Math.cos(hTheta),
            40 * Math.cos(hPhi),
            40 * Math.sin(hPhi) * Math.sin(hTheta)
          );
          const inFront = tmpVec.clone().sub(camera.position).normalize().dot(lookDir) > 0.18;
          tmpVec.project(camera);
          return {
            targetRoomId: resolveHotspotTarget(hs),
            label: hs.label,
            x: (tmpVec.x * 0.5 + 0.5) * w,
            y: (-tmpVec.y * 0.5 + 0.5) * h,
            visible: inFront && tmpVec.z < 1,
          };
        });
        setProjectedHotspots(next);
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      dom.removeEventListener('touchstart', onTouchStart);
      dom.removeEventListener('touchmove', onTouchMove);
      dom.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('resize', onResize);
      geom.dispose();
      mat.dispose();
      prevGeom.dispose();
      prevMat.dispose();
      renderer.dispose();
      if (dom.parentNode === el) el.removeChild(dom);
    };
  }, []);

  const lastLoadedRoomIdRef = useRef<string>('');
  const [usingRealNightPano, setUsingRealNightPano] = useState<boolean>(false);

  useEffect(() => {
    const mat = sphereMatRef.current;
    if (!mat) return;
    let cancelled = false;

    const isSameRoomMoodSwitch = lastLoadedRoomIdRef.current === activeRoom.id;
    lastLoadedRoomIdRef.current = activeRoom.id;

    if (!isSameRoomMoodSwitch) {
      yawRef.current = activeRoom.initialYawDeg;
      yawVelRef.current = 0;
      if (!droneArrivalRef.current) {
        pitchRef.current = 0;
      } else {
        // Subtle editorial lens settle (76° -> 72°) with zero warping
        camOffsetRef.current.set(0, 0, 0);
        fovRef.current = 76;
        targetFovRef.current = 72;
        pitchRef.current = 0;
      }
      setRadarYawDeg(activeRoom.initialYawDeg);
    } else if (mat.map && prevSphereMatRef.current) {
      // Silky Day <-> Night lights-on crossfade in place without moving the camera!
      prevSphereMatRef.current.map = mat.map;
      prevSphereMatRef.current.opacity = 1.0;
      prevSphereMatRef.current.needsUpdate = true;
    }

    const wantNight = roomMood === 'evening' && Boolean(activeRoom.nightImage);
    const targetSrc = wantNight && activeRoom.nightImage ? activeRoom.nightImage : activeRoom.image;

    const applyTexture = (tex: THREE.Texture, isRealNight: boolean) => {
      if (sphereMatRef.current) {
        sphereMatRef.current.map = tex;
        sphereMatRef.current.needsUpdate = true;
        crossfadeRef.current = 0.0;
      }
      setUsingRealNightPano(isRealNight);
      setIsInitialLoading(false);
      setIsSwitchingRoom(false);
      window.requestAnimationFrame(() => setEntryVeil(false));
    };

    const cached = textureCacheRef.current.get(targetSrc);
    if (cached) {
      applyTexture(cached, wantNight);
      return;
    }

    if (!isSameRoomMoodSwitch) setIsSwitchingRoom(true);
    const loader = new THREE.TextureLoader();

    const loadUrl = (url: string, isRealNight: boolean, fallbackUrl?: string) => {
      loader.load(
        url,
        (tex) => {
          if (cancelled) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.generateMipmaps = false;
          tex.wrapS = THREE.RepeatWrapping;
          tex.repeat.x = -1;
          tex.offset.x = 1;

          const cache = textureCacheRef.current;
          cache.set(url, tex);
          if (cache.size > 4) {
            for (const [key, oldTex] of cache.entries()) {
              if (key !== url) {
                oldTex.dispose();
                cache.delete(key);
                break;
              }
            }
          }
          applyTexture(tex, isRealNight);
        },
        undefined,
        () => {
          if (cancelled) return;
          if (fallbackUrl) {
            const fbCached = textureCacheRef.current.get(fallbackUrl);
            if (fbCached) {
              applyTexture(fbCached, false);
            } else {
              loadUrl(fallbackUrl, false);
            }
          } else {
            setUsingRealNightPano(false);
            setIsInitialLoading(false);
            setIsSwitchingRoom(false);
          }
        }
      );
    };

    loadUrl(targetSrc, wantNight, wantNight ? activeRoom.image : undefined);
    return () => {
      cancelled = true;
    };
  }, [activeRoom, roomMood]);

  useEffect(() => {
    const nextIds = activeRoom.hotspots.slice(0, 2).map((h) => h.targetRoomId);
    const timer = window.setTimeout(() => {
      nextIds.forEach((id) => {
        const target = roomsList.find((r) => r.id === id);
        if (target && !textureCacheRef.current.has(target.image)) {
          const img = new Image();
          img.src = target.image;
        }
      });
    }, 650);
    return () => window.clearTimeout(timer);
  }, [activeRoom, roomsList]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  const roomMoodFilter =
    roomMood === 'sunset'
      ? 'brightness(0.95) contrast(1.06) saturate(1.18) sepia(0.16)'
      : roomMood === 'evening' && !usingRealNightPano
        ? 'brightness(0.76) contrast(1.14) saturate(1.08) hue-rotate(-6deg)'
        : undefined;

  return (
    <div className="w-screen h-screen relative overflow-hidden bg-[#0e0c0a] select-none">
      <div
        ref={containerRef}
        style={{ filter: roomMoodFilter }}
        className="w-full h-full transition-[filter] duration-500"
      />
      {roomMood !== 'day' && (
        <div
          className={`fixed inset-0 pointer-events-none z-10 transition-opacity duration-500 ${roomMood === 'sunset'
              ? 'bg-gradient-to-tr from-[#c97e38]/12 via-transparent to-[#f5b461]/10'
              : 'bg-gradient-to-b from-[#0c1428]/25 via-transparent to-[#1a120a]/20'
            }`}
        />
      )}

      {floorCursor.visible && !isInitialLoading && (
        <div
          style={{ left: floorCursor.x, top: floorCursor.y }}
          className="fixed -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none w-14 h-6 rounded-full border-2 border-[#e6c47a]/85 bg-[#e6c47a]/15 shadow-[0_0_20px_rgba(230,196,122,0.45)] transition-transform duration-75"
        />
      )}

      {!isInitialLoading &&
        !isCleanView &&
        projectedHotspots.map(
          (hs) =>
            hs.visible && (
              <button
                key={hs.targetRoomId + hs.label}
                type="button"
                onClick={() => {
                  setIsAutoWalk(false);
                  setShowGestureHint(false);
                  stepToRoom(hs.targetRoomId);
                }}
                style={{ left: hs.x, top: hs.y }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group flex flex-col items-center gap-1.5 cursor-pointer"
              >
                <span className="px-2.5 py-1 rounded-full bg-[#0d0c0a]/62 group-hover:bg-[#e6c47a] text-white/95 group-hover:text-[#14110c] border border-white/15 group-hover:border-[#f2d590] backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.45)] text-[9.5px] font-medium tracking-[0.12em] uppercase whitespace-nowrap transition-all duration-200">
                  {hs.label}
                </span>
                <span className="w-10 h-4.5 rounded-full border border-white/80 group-hover:border-[#f2d590] bg-white/12 group-hover:bg-[#e6c47a]/30 shadow-[0_0_16px_rgba(255,255,255,0.35)] flex items-center justify-center transition-transform duration-200 group-hover:scale-115">
                  <span className="w-2 h-1 rounded-full bg-white group-hover:bg-[#f2d590]" />
                </span>
              </button>
            )
        )}

      {isInitialLoading && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#0b0907] pointer-events-none">
          <div className="px-5 py-2.5 rounded-full bg-[#15120e]/90 border border-[#c8a45d]/35 text-[#f0dec0] text-[10px] tracking-[0.2em] uppercase">
            Entering Floor {floorNumber}…
          </div>
        </div>
      )}

      {/* Silky Editorial Obsidian Fade-In */}
      <div
        className={`fixed inset-0 z-[28] pointer-events-none bg-[#0b0a08] transition-opacity duration-[500ms] ease-out ${entryVeil ? 'opacity-100' : 'opacity-0'
          }`}
      />

      {!isInitialLoading && isSwitchingRoom && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-3.5 py-1 rounded-full bg-[#15120e]/85 border border-[#e6c47a]/40 text-[#f0dec0] text-[10px] tracking-[0.16em] uppercase backdrop-blur-md">
          Stepping into {activeRoom.shortLabel}…
        </div>
      )}

      {/* Floating Restore Button when in Cinema Clean View */}
      {isCleanView && (
        <button
          type="button"
          onClick={() => setIsCleanView(false)}
          className="fixed top-4 right-4 z-40 flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0d0c0a]/68 hover:bg-[#1a1610]/90 border border-white/15 text-white/90 text-[10px] font-medium tracking-[0.14em] uppercase backdrop-blur-2xl cursor-pointer shadow-xl transition-all"
        >
          <Eye className="w-3.5 h-3.5 text-[#e6c47a]" />
          Show Controls
        </button>
      )}

      {/* Clean Single-Row Apple Glass Top Bar */}
      {!isCleanView && (
        <div className="absolute top-4 left-4 right-4 z-30 flex items-center justify-between gap-2 pointer-events-none">
          <div className="flex items-center gap-2 pointer-events-auto min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0d0c0a]/65 hover:bg-[#1a1610]/90 border border-white/15 hover:border-[#e6c47a]/55 text-[#f2d590] text-[10px] font-semibold tracking-[0.14em] uppercase cursor-pointer backdrop-blur-2xl whitespace-nowrap shrink-0 transition-all"
            >
              ← Tower
            </button>
            <div className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0d0c0a]/62 border border-white/12 text-white/95 backdrop-blur-2xl truncate">
              <Sparkles className="w-3.5 h-3.5 text-[#e6c47a] shrink-0" />
              <span className="text-[10px] font-medium tracking-[0.14em] uppercase whitespace-nowrap">
                Floor {floorNumber} · Duplex Penthouse
              </span>
            </div>
            <div className="flex items-center p-0.5 rounded-full bg-[#0d0c0a]/65 border border-white/12 backdrop-blur-2xl shrink-0">
              <button
                type="button"
                onClick={() => switchFloor('lower')}
                className={`px-2.5 py-1.5 rounded-full text-[9.5px] font-semibold tracking-[0.12em] uppercase cursor-pointer transition-all whitespace-nowrap ${activeFloor === 'lower' ? 'bg-[#e6c47a] text-[#14110c]' : 'text-white/75 hover:text-white'
                  }`}
              >
                Lower
              </button>
              <button
                type="button"
                onClick={() => switchFloor('upper')}
                className={`px-2.5 py-1.5 rounded-full text-[9.5px] font-semibold tracking-[0.12em] uppercase cursor-pointer transition-all whitespace-nowrap ${activeFloor === 'upper' ? 'bg-[#e6c47a] text-[#14110c]' : 'text-white/75 hover:text-white'
                  }`}
              >
                Upper
              </button>
            </div>
          </div>

          <div className="hidden xl:flex items-center gap-0.5 p-0.5 rounded-full bg-[#0d0c0a]/62 border border-white/12 backdrop-blur-2xl pointer-events-auto shrink-0">
            {(
              [
                { id: 'day', label: 'Day', icon: Sun },
                { id: 'sunset', label: 'Sunset', icon: Sunset },
                { id: 'evening', label: 'Evening', icon: Moon },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setRoomMood(id)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[9.5px] font-semibold tracking-[0.12em] uppercase cursor-pointer transition-all whitespace-nowrap ${roomMood === id ? 'bg-[#e6c47a] text-[#14110c]' : 'text-white/75 hover:text-white'
                  }`}
              >
                <Icon className="w-3 h-3" />
                {label}
              </button>
            ))}
          </div>

          {/* Right: 3D Plan · Auto Tour · Map · Clean View · Fullscreen · Inquire */}
          <div className="flex items-center gap-1.5 pointer-events-auto shrink-0">
            <button
              type="button"
              onClick={() => {
                setCutawayLevel(activeFloor);
                setShowCutawayModal(true);
              }}
              className="px-3 py-2 rounded-full border border-white/15 hover:border-[#e6c47a]/55 bg-[#0d0c0a]/65 hover:bg-[#1a1610]/90 text-white/95 text-[10px] font-medium tracking-[0.12em] uppercase flex items-center gap-1.5 cursor-pointer backdrop-blur-2xl transition-all whitespace-nowrap"
            >
              <Layers className="w-3.5 h-3.5 text-[#e6c47a]" />
              3D Plan
            </button>
            <button
              type="button"
              onClick={() => setIsAutoWalk((v) => !v)}
              className={`px-3 py-2 rounded-full border text-[10px] font-medium tracking-[0.12em] uppercase flex items-center gap-1.5 cursor-pointer transition-all backdrop-blur-2xl whitespace-nowrap ${isAutoWalk
                  ? 'bg-[#e6c47a] text-[#14110c] border-[#e6c47a]'
                  : 'bg-[#0d0c0a]/65 text-white/90 border-white/15 hover:bg-[#1a1610]/90'
                }`}
            >
              {isAutoWalk ? <Pause className="w-3.5 h-3.5" /> : <Footprints className="w-3.5 h-3.5 text-[#e6c47a]" />}
              {isAutoWalk ? 'Stop' : 'Auto Tour'}
            </button>
            <button
              type="button"
              onClick={() => setShowMinimap((v) => !v)}
              className={`p-2 rounded-full border cursor-pointer backdrop-blur-2xl transition-all ${showMinimap
                  ? 'bg-[#e6c47a]/20 text-[#f2d590] border-[#e6c47a]/50'
                  : 'bg-[#0d0c0a]/65 text-white/85 border-white/15 hover:bg-[#1a1610]/90'
                }`}
              title="Toggle 3D Minimap"
            >
              <MapIcon className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setIsCleanView(true)}
              className="p-2 rounded-full bg-[#0d0c0a]/65 hover:bg-[#1a1610]/90 text-white/85 border border-white/15 cursor-pointer backdrop-blur-2xl transition-all"
              title="Hide Controls (Cinema View)"
            >
              <EyeOff className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="p-2 rounded-full bg-[#0d0c0a]/65 hover:bg-[#1a1610]/90 text-white/85 border border-white/15 cursor-pointer backdrop-blur-2xl transition-all"
              title="Fullscreen"
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={onOpenBooking}
              className="px-4 py-2 rounded-full bg-gradient-to-r from-[#e2c27e] to-[#c8a45d] hover:from-[#ecd299] hover:to-[#d8b46d] text-[#14110c] text-[10px] font-bold tracking-[0.15em] uppercase cursor-pointer shadow-[0_4px_20px_rgba(200,164,93,0.32)] whitespace-nowrap transition-all"
            >
              Inquire
            </button>
          </div>
        </div>
      )}

      {onSwitchUnit && !isCleanView && (
        <TowerElevatorRail
          currentUnitId="regular-penthouse"
          currentFloorNumber={floorNumber}
          onSwitchUnit={onSwitchUnit}
        />
      )}

      {showMinimap && !isCleanView && (
        <div className="hidden sm:flex flex-col absolute bottom-5 right-5 z-30 w-[214px] rounded-2xl bg-[#0d0c0a]/72 border border-white/14 shadow-2xl p-2 text-[#f5efe6] backdrop-blur-2xl">
          <div className="flex items-center justify-between text-[8px] font-bold tracking-[0.16em] uppercase text-[#e6c47a] mb-1.5 px-0.5">
            <span>{activeFloor === 'lower' ? `F${floorNumber} · Lower 3D Plan` : `F${floorNumber} · Upper 3D Plan`}</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMinimapMode((m) => (m === '3d' ? '2d' : '3d'))}
                className="px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[8px] text-[#e4dac8] cursor-pointer"
              >
                {minimapMode === '3d' ? '2D' : '3D'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCutawayLevel(activeFloor);
                  setShowCutawayModal(true);
                }}
                className="text-[8px] text-[#e6c47a] hover:text-white cursor-pointer"
              >
                Expand ↗
              </button>
            </div>
          </div>

          {minimapMode === '3d' ? (
            <button
              type="button"
              onClick={() => {
                setCutawayLevel(activeFloor);
                setShowCutawayModal(true);
              }}
              className="relative w-full h-[116px] rounded-xl overflow-hidden bg-[#efede8] cursor-pointer group"
              title="Tap to open full interactive 3D Cutaway Floorplan"
            >
              <img
                src={
                  activeFloor === 'lower'
                    ? '/ue5-panos/floorplan_3d_5bhk_lower.jpg'
                    : '/ue5-panos/floorplan_3d_5bhk_upper.jpg'
                }
                alt="3D Cutaway Floorplan"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <span className="absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-full bg-[#0e0c09]/85 text-[#f0dec0] text-[8px] font-bold tracking-[0.14em] uppercase">
                5,015 SQFT · Tap ↗
              </span>
            </button>
          ) : (
            <div className="rounded-xl bg-[#f7f4ee] p-2 text-[#1a1612]">
              <svg viewBox="0 0 200 130" className="w-full h-auto block">
                {activeFloor === 'lower' ? (
                  <>
                    <rect x="6" y="10" width="188" height="92" fill="#fcfaf6" stroke="#2c241b" strokeWidth="2" />
                    <rect x="50" y="102" width="90" height="22" fill="#efe9de" stroke="#2c241b" strokeWidth="1.5" strokeDasharray="3 2" />
                    <line x1="50" y1="10" x2="50" y2="102" stroke="#2c241b" strokeWidth="1.4" />
                    <line x1="6" y1="54" x2="50" y2="54" stroke="#2c241b" strokeWidth="1.4" />
                    <line x1="50" y1="54" x2="140" y2="54" stroke="#2c241b" strokeWidth="1.4" />
                    <line x1="76" y1="10" x2="76" y2="54" stroke="#2c241b" strokeWidth="1.2" />
                    <line x1="140" y1="10" x2="140" y2="102" stroke="#2c241b" strokeWidth="1.4" />
                    <line x1="140" y1="56" x2="194" y2="56" stroke="#2c241b" strokeWidth="1.4" />
                    <text x="28" y="34" textAnchor="middle" fontSize="5.5" fill="#6f6254" fontWeight="600">FOYER</text>
                    <text x="28" y="80" textAnchor="middle" fontSize="5.5" fill="#6f6254" fontWeight="600">06 PARENT&apos;S</text>
                    <text x="63" y="34" textAnchor="middle" fontSize="5.2" fill="#6f6254" fontWeight="600">03 WFH</text>
                    <text x="108" y="26" textAnchor="middle" fontSize="5.8" fill="#6f6254" fontWeight="600">07 KITCHEN</text>
                    <text x="95" y="92" textAnchor="middle" fontSize="5.8" fill="#6f6254" fontWeight="600">2-HT. LIVING &amp; DINING</text>
                    <text x="167" y="34" textAnchor="middle" fontSize="5.5" fill="#6f6254" fontWeight="600">11 GUEST 2</text>
                    <text x="167" y="82" textAnchor="middle" fontSize="5.5" fill="#6f6254" fontWeight="600">10 GUEST 1</text>
                    <text x="95" y="120" textAnchor="middle" fontSize="5.2" fill="#6f6254" fontWeight="600">5A · 32-FT SKY TERRACE</text>
                  </>
                ) : (
                  <>
                    <rect x="6" y="10" width="44" height="48" fill="#fcfaf6" stroke="#2c241b" strokeWidth="1.8" />
                    <rect x="50" y="10" width="90" height="44" fill="#fcfaf6" stroke="#2c241b" strokeWidth="1.8" />
                    <rect x="50" y="54" width="90" height="48" fill="#f2efe9" stroke="#8a8275" strokeWidth="1.2" strokeDasharray="3 2" />
                    <rect x="140" y="10" width="54" height="48" fill="#fcfaf6" stroke="#2c241b" strokeWidth="1.8" />
                    <rect x="140" y="58" width="54" height="44" fill="#dbe6cf" stroke="#2c241b" strokeWidth="1.6" />
                    <text x="28" y="26" textAnchor="middle" fontSize="5.5" fill="#6f6254" fontWeight="600">03 KID&apos;S</text>
                    <text x="95" y="25" textAnchor="middle" fontSize="5.8" fill="#6f6254" fontWeight="600">01 ENT. HALL</text>
                    <text x="95" y="80" textAnchor="middle" fontSize="5.4" fill="#7a7368" fontWeight="600">OPEN 2-HT. VOID</text>
                    <text x="167" y="26" textAnchor="middle" fontSize="5.5" fill="#6f6254" fontWeight="600">05 MASTER</text>
                    <text x="167" y="82" textAnchor="middle" fontSize="5.2" fill="#3a5228" fontWeight="700">06 SKY TERRACE</text>
                  </>
                )}

                <g transform={`translate(${activeRoom.mapX}, ${activeRoom.mapY}) rotate(${180 + radarYawDeg})`}>
                  <path d="M 0 0 L 22 -12 A 24 24 0 0 1 22 12 Z" fill="rgba(200, 164, 93, 0.42)" />
                </g>

                {floorRooms.map((r) => {
                  const isCurrent = r.id === activeRoom.id;
                  return (
                    <g key={r.id} onClick={() => stepToRoom(r.id)} style={{ cursor: 'pointer' }}>
                      {isCurrent && <circle cx={r.mapX} cy={r.mapY} r="7.5" fill="rgba(200, 164, 93, 0.35)" />}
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
            </div>
          )}
        </div>
      )}

      {/* Whisper-Quiet Editorial Room Title (Bottom-Left, never overlaps doorways) */}
      {!isCleanView && (() => {
        const meta = getRoomEditorialMeta(activeRoom.id, activeRoom.label);
        return (
          <div className="hidden lg:block fixed bottom-5 left-5 z-20 max-w-[235px] pointer-events-none drop-shadow-[0_2px_16px_rgba(0,0,0,0.85)]">
            <div className="text-[8.5px] font-semibold tracking-[0.26em] uppercase text-[#f2d590]">
              Floor {floorNumber} · {activeFloor === 'lower' ? 'Lower' : 'Upper'}
            </div>
            <h3 className="font-serif-editorial text-2xl font-light text-white leading-tight mt-0.5">
              {activeRoom.shortLabel}
            </h3>
            <p className="text-[10px] text-white/75 leading-snug mt-0.5 font-light">
              {meta.materials.join(' · ')}
            </p>
          </div>
        );
      })()}

      {/* Effortless One-Tap Room Dock with Prev/Next Steppers + Auto-Fading Hint */}
      {!isCleanView && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2 max-w-[94vw]">
          <div
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0d0c0a]/62 border border-white/10 text-white/80 text-[9.5px] tracking-[0.14em] uppercase backdrop-blur-xl transition-opacity duration-700 pointer-events-none ${showGestureHint ? 'opacity-100' : 'opacity-0'
              }`}
          >
            <Compass className="w-3 h-3 text-[#e6c47a]" />
            {isTouchDevice ? 'Drag to look · Tap rings to walk' : 'Drag to look · Click rings or ‹ › to walk'}
          </div>

          <div className="flex items-center gap-1 p-1 rounded-full bg-[#0d0c0a]/70 border border-white/14 shadow-[0_16px_44px_rgba(0,0,0,0.6)] backdrop-blur-2xl max-w-full">
            <button
              type="button"
              onClick={() => {
                const idx = floorRooms.findIndex((r) => r.id === activeRoom.id);
                const prev = floorRooms[(idx - 1 + floorRooms.length) % floorRooms.length];
                if (prev) stepToRoom(prev.id);
              }}
              className="w-7 h-7 rounded-full bg-white/[0.06] hover:bg-[#e6c47a] text-white/85 hover:text-[#14110c] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              title="Previous Room"
              aria-label="Previous Room"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <div className="flex items-center gap-0.5 overflow-x-auto no-scrollbar px-0.5">
              {floorRooms.map((room) => {
                const active = room.id === activeRoom.id;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => stepToRoom(room.id)}
                    className={`px-3 py-1.5 rounded-full text-[10px] font-medium tracking-[0.08em] uppercase whitespace-nowrap transition-all cursor-pointer ${active
                        ? 'bg-[#e6c47a] text-[#14110c] font-semibold shadow-sm'
                        : 'text-white/80 hover:text-white hover:bg-white/10'
                      }`}
                  >
                    {room.shortLabel}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                const idx = floorRooms.findIndex((r) => r.id === activeRoom.id);
                const next = floorRooms[(idx + 1) % floorRooms.length];
                if (next) stepToRoom(next.id);
              }}
              className="w-7 h-7 rounded-full bg-white/[0.06] hover:bg-[#e6c47a] text-white/85 hover:text-[#14110c] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              title="Next Room"
              aria-label="Next Room"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {showCutawayModal && (
        <Interactive3DDollhouseModal
          badge={`Floor ${floorNumber} · Interactive 3D Dollhouse Structure`}
          title={`5BE2HK Duplex Penthouse — ${cutawayLevel === 'lower' ? 'Lower Level' : 'Upper Level'}`}
          activeLevelIdx={cutawayLevel === 'lower' ? 0 : 1}
          turntableVideoSrc="/ue5-panos/duplex_dollhouse_360.mp4"
          onChangeLevel={(i) => setCutawayLevel(i === 0 ? 'lower' : 'upper')}
          onClose={() => setShowCutawayModal(false)}
          onSelectPin={(roomId) => {
            setShowCutawayModal(false);
            stepToRoom(roomId);
          }}
          levels={[
            {
              label: 'Lower Level',
              src: '/ue5-panos/floorplan_3d_5bhk_lower.jpg',
              pins: [
                { id: 'd3_terrace', label: '32-ft Sky Terrace', left: 46, top: 14, isCurrent: activeRoom.id === 'd3_terrace' },
                { id: 'd1_salon', label: '2-Ht. Salon & Dining', left: 47, top: 46, isCurrent: activeRoom.id === 'd1_salon' },
                { id: 'd2_kitchen', label: 'Italian Kitchen', left: 49, top: 70, isCurrent: activeRoom.id === 'd2_kitchen' },
                { id: 'd12_lower_wfh', label: '03 WFH Office', left: 40, top: 72, isCurrent: activeRoom.id === 'd12_lower_wfh' },
                { id: 'd11_lower_foyer', label: 'Private Foyer', left: 29, top: 74, isCurrent: activeRoom.id === 'd11_lower_foyer' },
                { id: 'd7_lower_parents', label: "Parent's Suite", left: 30, top: 46, isCurrent: activeRoom.id === 'd7_lower_parents' },
                { id: 'd8_lower_guest1', label: 'Guest Suite 1', left: 69, top: 44, isCurrent: activeRoom.id === 'd8_lower_guest1' },
                { id: 'd9_lower_guest2', label: 'Guest Suite 2', left: 69, top: 74, isCurrent: activeRoom.id === 'd9_lower_guest2' },
              ],
            },
            {
              label: 'Upper Level',
              src: '/ue5-panos/floorplan_3d_5bhk_upper.jpg',
              pins: [
                { id: 'd4_upper_lounge', label: 'Upper Ent. Hall', left: 48, top: 68, isCurrent: activeRoom.id === 'd4_upper_lounge' },
                { id: 'd5_upper_master', label: 'Upper Master', left: 84, top: 34, isCurrent: activeRoom.id === 'd5_upper_master' },
                { id: 'd6_upper_kids', label: "Upper Kid's Bed", left: 16, top: 36, isCurrent: activeRoom.id === 'd6_upper_kids' },
                { id: 'd10_upper_bath', label: 'Upper Spa Bath', left: 74, top: 66, isCurrent: activeRoom.id === 'd10_upper_bath' },
              ],
            },
          ]}
        />
      )}
    </div>
  );
};
