import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  Footprints,
  Layers,
  Maximize2,
  Minimize2,
  Moon,
  Pause,
  Sun,
  Sunset,
} from 'lucide-react';
import type { EllementoUnitId } from './EllementoTowerShowcase';
import { TowerElevatorRail } from './TowerElevatorRail';
import { Interactive3DDollhouseModal } from './Interactive3DDollhouseModal';
import { luxurySound } from '../utils/luxurySound';

interface RoomHotspot {
  targetRoomId: string;
  label: string;
  yawDeg: number;
  pitchDeg: number;
}

interface UnitRoom {
  id: string;
  label: string;
  subtitle: string;
  pano: string;
  initialYawDeg: number;
  /** 0 = Lower Level, 1 = Upper Level (used by Inverted Duplex) */
  level?: 0 | 1;
  /** [leftPct, topPct] pin coordinates on this unit's 3D cutaway floorplan */
  pin: [number, number];
  hotspots: RoomHotspot[];
}

interface UnitConfig {
  id: Exclude<EllementoUnitId, 'regular-penthouse'>;
  title: string;
  badge: string;
  floorplans: { label: string; src: string }[];
  rooms: UnitRoom[];
}

const UNIT_CONFIGS: Record<Exclude<EllementoUnitId, 'regular-penthouse'>, UnitConfig> = {
  'typical-4bhk': {
    id: 'typical-4bhk',
    title: 'TYPICAL 4BHK RESIDENCE · 2,834 SQFT',
    badge: 'FLOORS 1–7',
    floorplans: [{ label: '3D AutoCAD Cutaway', src: '/ellemento-layouts/pro_layout_typical_4bhk.jpg' }],
    rooms: [
      {
        id: 't4_living',
        label: 'Living & Dining',
        subtitle: 'Formal Living + Family Dining · Architectural Feature Wall',
        pano: '/ellemento-units/t4_living.jpg?v=lkit4k',
        initialYawDeg: 0,
        pin: [48, 52],
        hotspots: [
          { targetRoomId: 't4_balcony', label: 'Step onto Sky Balcony', yawDeg: 270, pitchDeg: -14 },
          { targetRoomId: 't4_kitchen', label: 'Walk to Italian Kitchen', yawDeg: 45, pitchDeg: -14 },
          { targetRoomId: 't4_master', label: 'Walk to Master Suite', yawDeg: 135, pitchDeg: -12 },
          { targetRoomId: 't4_parents', label: "Walk to Parent's Suite", yawDeg: 205, pitchDeg: -12 },
        ],
      },
      {
        id: 't4_kitchen',
        label: 'Italian Kitchen',
        subtitle: '06 Modular Kitchen · Calacatta Marble Island & Barstools',
        pano: '/ue5-panos/03_kitchen.jpg?v=hd2',
        initialYawDeg: 185,
        pin: [46, 26],
        hotspots: [
          { targetRoomId: 't4_living', label: 'Back to Living & Dining', yawDeg: 115, pitchDeg: -14 },
          { targetRoomId: 't4_balcony', label: 'Toward Sky Balcony', yawDeg: 265, pitchDeg: -14 },
        ],
      },
      {
        id: 't4_balcony',
        label: 'Sky Balcony',
        subtitle: '5A Lakefront Balcony · Real Sevasi View (Floors 1–7)',
        pano: '/ellemento-units/t4_balcony.jpg?v=raytraced4k',
        initialYawDeg: 270,
        pin: [48, 82],
        hotspots: [{ targetRoomId: 't4_living', label: 'Step Inside · Living & Dining', yawDeg: 90, pitchDeg: -14 }],
      },
      {
        id: 't4_master',
        label: 'Master Suite',
        subtitle: '10 Master Bedroom · 12×16 ft Private Suite',
        pano: '/ellemento-units/t4_master.jpg?v=raytraced4k',
        initialYawDeg: 15,
        pin: [78, 42],
        hotspots: [
          { targetRoomId: 't4_bath', label: 'Enter En-Suite Spa Bath', yawDeg: 120, pitchDeg: -14 },
          { targetRoomId: 't4_living', label: 'Exit to Living & Dining', yawDeg: 215, pitchDeg: -12 },
        ],
      },
      {
        id: 't4_parents',
        label: "Parent's Suite",
        subtitle: "04 Parent's Bedroom · 12×18 ft Lake-Facing Suite",
        pano: '/ellemento-units/t4_parents.jpg?v=raytraced4k',
        initialYawDeg: 350,
        pin: [20, 48],
        hotspots: [{ targetRoomId: 't4_living', label: 'Exit to Living & Dining', yawDeg: 155, pitchDeg: -12 }],
      },
      {
        id: 't4_bath',
        label: 'Spa Bath',
        subtitle: '10A En-Suite Spa Bathroom · Backlit Mirror, Travertine & Rain Shower',
        pano: '/ue5-panos/f14_9_upper_bath.jpg?v=hd2',
        initialYawDeg: 0,
        pin: [74, 72],
        hotspots: [{ targetRoomId: 't4_master', label: 'Back to Master Suite', yawDeg: 145, pitchDeg: -14 }],
      },
    ],
  },
  'inverted-penthouse': {
    id: 'inverted-penthouse',
    title: 'INVERTED DUPLEX PENTHOUSE · 5,725 SQFT',
    badge: 'FLOORS 14–17',
    floorplans: [
      { label: 'Lower Level (14th/16th)', src: '/ellemento-layouts/pro_layout_inverted_lower.jpg' },
      { label: 'Upper Level (15th/17th)', src: '/ellemento-layouts/pro_layout_inverted_upper.jpg' },
    ],
    rooms: [
      {
        id: 'inv_ent',
        label: 'Lower Ent. Hall',
        subtitle: '03 Entertainment Salon · 32×20 ft + Floating Stairs',
        pano: '/ellemento-units/inv_ent.jpg?v=raytraced4k',
        initialYawDeg: 0,
        level: 0,
        pin: [54, 42],
        hotspots: [
          { targetRoomId: 'inv_garden', label: 'Step onto 2-Ht Sky Garden', yawDeg: 270, pitchDeg: -14 },
          { targetRoomId: 'inv_master1', label: 'Walk to Lower Master 1', yawDeg: 185, pitchDeg: -12 },
          { targetRoomId: 'inv_up_living', label: 'Stairs Up · Upper Salon', yawDeg: 85, pitchDeg: 8 },
        ],
      },
      {
        id: 'inv_garden',
        label: '2-Ht Sky Garden',
        subtitle: '04 Double-Height Terrace · Real Sevasi View (Floors 14–17)',
        pano: '/ellemento-units/inv_garden.jpg?v=raytraced4k',
        initialYawDeg: 270,
        level: 0,
        pin: [18, 34],
        hotspots: [{ targetRoomId: 'inv_ent', label: 'Step Inside · Lower Ent. Hall', yawDeg: 90, pitchDeg: -14 }],
      },
      {
        id: 'inv_master1',
        label: 'Lower Master 1',
        subtitle: '02 Primary Master Bedroom · 16×20 ft Suite',
        pano: '/ellemento-units/inv_master1.jpg?v=raytraced4k',
        initialYawDeg: 15,
        level: 0,
        pin: [32, 68],
        hotspots: [{ targetRoomId: 'inv_ent', label: 'Exit to Lower Ent. Hall', yawDeg: 180, pitchDeg: -12 }],
      },
      {
        id: 'inv_up_living',
        label: 'Upper Salon',
        subtitle: '04/05 Upper Formal Living & Family Dining',
        pano: '/ellemento-units/inv_up_living.jpg?v=lkit4k',
        initialYawDeg: 0,
        level: 1,
        pin: [52, 38],
        hotspots: [
          { targetRoomId: 'inv_up_kitchen', label: 'Walk to Upper Kitchen', yawDeg: 145, pitchDeg: -14 },
          { targetRoomId: 'inv_up_parents', label: "Walk to Upper Parent's Suite", yawDeg: 225, pitchDeg: -12 },
          { targetRoomId: 'inv_ent', label: 'Stairs Down · Lower Hall', yawDeg: 65, pitchDeg: -16 },
        ],
      },
      {
        id: 'inv_up_kitchen',
        label: 'Upper Kitchen',
        subtitle: '06 Upper Italian Kitchen · Calacatta Waterfall Island & Barstools',
        pano: '/ue5-panos/03_kitchen.jpg?v=hd2',
        initialYawDeg: 185,
        level: 1,
        pin: [55, 68],
        hotspots: [{ targetRoomId: 'inv_up_living', label: 'Back to Upper Salon', yawDeg: 115, pitchDeg: -14 }],
      },
      {
        id: 'inv_up_parents',
        label: "Upper Parent's",
        subtitle: "09 Upper Parent's Bedroom · 12×16 ft Suite",
        pano: '/ellemento-units/inv_up_parents.jpg?v=raytraced4k',
        initialYawDeg: 0,
        level: 1,
        pin: [80, 44],
        hotspots: [{ targetRoomId: 'inv_up_living', label: 'Exit to Upper Salon', yawDeg: 175, pitchDeg: -12 }],
      },
    ],
  },
  'combined-mansion': {
    id: 'combined-mansion',
    title: 'COMBINED SKY MANSION · 6,180 SQFT',
    badge: 'FLOORS 18–20',
    floorplans: [{ label: 'Full-Width 3D Cutaway', src: '/ellemento-layouts/pro_layout_combined_6180.jpg' }],
    // Ordered along natural West -> Center -> East -> Balcony spatial flow
    rooms: [
      {
        id: 'cmb_lounge',
        label: 'West Lounge',
        subtitle: '10 Entertainment Lounge · 14×17 ft',
        pano: '/ellemento-units/cmb_lounge.jpg?v=raytraced4k',
        initialYawDeg: 15,
        pin: [27, 38],
        hotspots: [
          { targetRoomId: 'cmb_billiards', label: 'Walk to Billiards Salon', yawDeg: 95, pitchDeg: -14 },
          { targetRoomId: 'cmb_master', label: 'Walk to Grand Master', yawDeg: 185, pitchDeg: -12 },
        ],
      },
      {
        id: 'cmb_billiards',
        label: 'Billiards Salon',
        subtitle: '08 Center Formal Living · 34×18 ft Grand Span',
        pano: '/ellemento-units/cmb_billiards.jpg?v=raytraced4k',
        initialYawDeg: 0,
        pin: [49, 38],
        hotspots: [
          { targetRoomId: 'cmb_dining', label: 'Walk to East Dining', yawDeg: 90, pitchDeg: -14 },
          { targetRoomId: 'cmb_lounge', label: 'Walk to West Lounge', yawDeg: 270, pitchDeg: -14 },
          { targetRoomId: 'cmb_balcony', label: 'Step onto Sky Balcony', yawDeg: 35, pitchDeg: -14 },
        ],
      },
      {
        id: 'cmb_dining',
        label: 'East Dining',
        subtitle: '03 Family Sitting & Dining · 25×18 ft',
        pano: '/ellemento-units/cmb_dining.jpg?v=lkit4k',
        initialYawDeg: 0,
        pin: [74, 38],
        hotspots: [
          { targetRoomId: 'cmb_balcony', label: 'Step onto Sky Balcony', yawDeg: 355, pitchDeg: -14 },
          { targetRoomId: 'cmb_kitchen', label: 'Walk to Grand Kitchen', yawDeg: 145, pitchDeg: -14 },
          { targetRoomId: 'cmb_billiards', label: 'Back to Billiards Salon', yawDeg: 270, pitchDeg: -14 },
        ],
      },
      {
        id: 'cmb_kitchen',
        label: 'Grand Kitchen',
        subtitle: '04 Show Kitchen · Calacatta Waterfall Island & Barstools',
        pano: '/ue5-panos/03_kitchen.jpg?v=hd2',
        initialYawDeg: 185,
        pin: [75, 64],
        hotspots: [
          { targetRoomId: 'cmb_dining', label: 'Back to East Dining', yawDeg: 115, pitchDeg: -14 },
          { targetRoomId: 'cmb_billiards', label: 'Walk to Billiards Salon', yawDeg: 145, pitchDeg: -14 },
        ],
      },
      {
        id: 'cmb_master',
        label: 'Grand Master',
        subtitle: '13 Master Bedroom · 19×16 ft Private Wing',
        pano: '/ellemento-units/cmb_master.jpg?v=raytraced4k',
        initialYawDeg: 0,
        pin: [30, 64],
        hotspots: [
          { targetRoomId: 'cmb_lounge', label: 'Exit to West Lounge', yawDeg: 180, pitchDeg: -12 },
          { targetRoomId: 'cmb_billiards', label: 'Walk to Billiards Salon', yawDeg: 135, pitchDeg: -12 },
        ],
      },
      {
        id: 'cmb_balcony',
        label: 'Sky Balcony',
        subtitle: '3B Lakefront Balcony · Real Sevasi View (Floors 18–20)',
        pano: '/ellemento-units/cmb_balcony.jpg?v=raytraced4k',
        initialYawDeg: 270,
        pin: [72, 22],
        hotspots: [
          { targetRoomId: 'cmb_dining', label: 'Step Inside · East Dining', yawDeg: 90, pitchDeg: -14 },
          { targetRoomId: 'cmb_billiards', label: 'Step Inside · Billiards Salon', yawDeg: 125, pitchDeg: -14 },
        ],
      },
    ],
  },
};

interface UnitPanoramaTourProps {
  unitId: Exclude<EllementoUnitId, 'regular-penthouse'>;
  floorNumber?: number;
  onBackToTower: () => void;
  onSwitchUnit?: (unitId: EllementoUnitId, floorNumber?: number) => void;
  onOpenFreeWalk?: () => void;
  onOpenBooking: () => void;
}

export const UnitPanoramaTour: React.FC<UnitPanoramaTourProps> = ({
  unitId,
  floorNumber,
  onBackToTower,
  onSwitchUnit,
  onOpenBooking,
}) => {
  const config = UNIT_CONFIGS[unitId];
  const [roomIdx, setRoomIdx] = useState(0);
  const [isAutoWalk, setIsAutoWalk] = useState(false);
  const [isImmersiveWalk, setIsImmersiveWalk] = useState(false);
  const [roomMood, setRoomMood] = useState<'day' | 'sunset' | 'evening'>('day');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showFloorplan, setShowFloorplan] = useState(false);
  const [fpIdx, setFpIdx] = useState(0);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isSwitchingRoom, setIsSwitchingRoom] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [floorCursor, setFloorCursor] = useState<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: false,
  });
  const [projectedRings, setProjectedRings] = useState<
    { targetIdx: number; label: string; x: number; y: number; visible: boolean }[]
  >([]);

  const rootRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const matRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const prevMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const crossfadeRef = useRef<number>(1.0);
  const camOffsetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 0));
  const walkBobRef = useRef<number>(0);
  const walkHoldRef = useRef<number>(0);
  const keysHeldRef = useRef<Set<string>>(new Set());
  const isSteppingRef = useRef(false);
  const texCacheRef = useRef<Map<string, THREE.Texture>>(new Map());
  const yawDegRef = useRef(config.rooms[0]?.initialYawDeg ?? 0);
  const yawVelRef = useRef(0);
  const pitchDegRef = useRef(0);
  const fovRef = useRef(76);
  const targetFovRef = useRef(72);
  const droneArrivalRef = useRef(true);
  const [entryVeil, setEntryVeil] = useState(true);
  const [isCleanView, setIsCleanView] = useState(false);
  const [showGestureHint, setShowGestureHint] = useState(true);

  useEffect(() => {
    setShowGestureHint(true);
    const t = window.setTimeout(() => setShowGestureHint(false), 4200);
    return () => window.clearTimeout(t);
  }, [unitId]);
  const isAutoWalkRef = useRef(false);
  isAutoWalkRef.current = isAutoWalk;
  const roomIdxRef = useRef(0);
  roomIdxRef.current = roomIdx;
  const prevRoomIdxRef = useRef(0);
  const roomsRef = useRef(config.rooms);
  roomsRef.current = config.rooms;
  const draggingRef = useRef(false);
  const dragDistRef = useRef(0);
  const lastRef = useRef({ x: 0, y: 0 });
  const lastTapRef = useRef<{ time: number; x: number; y: number }>({ time: 0, x: 0, y: 0 });
  const pinchDistRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      setIsTouchDevice(window.matchMedia('(pointer: coarse)').matches);
    }
  }, []);

  useEffect(() => {
    setRoomIdx(0);
    prevRoomIdxRef.current = 0;
    setFpIdx(0);
    setIsAutoWalk(false);
    setEntryVeil(true);
    droneArrivalRef.current = true;
    fovRef.current = 76;
    targetFovRef.current = 72;
    yawDegRef.current = config.rooms[0]?.initialYawDeg ?? 0;
    pitchDegRef.current = 0;
    camOffsetRef.current.set(0, 0, 0);
  }, [unitId, config.rooms]);

  const activeRoom = useMemo(() => config.rooms[roomIdx] ?? config.rooms[0], [config, roomIdx]);

  // Auto-sync Lower/Upper cutaway floorplan thumbnail & modal tab on Inverted Duplex!
  useEffect(() => {
    if (typeof activeRoom.level === 'number' && config.floorplans[activeRoom.level]) {
      setFpIdx(activeRoom.level);
    }
  }, [activeRoom.level, config.floorplans]);

  const stepToRoom = useCallback(
    (nextIdx: number) => {
      const rooms = roomsRef.current;
      const clamped = ((nextIdx % rooms.length) + rooms.length) % rooms.length;
      if (clamped === roomIdxRef.current || isSteppingRef.current) return;
      luxurySound.playFloorTick(floorNumber ?? 10);
      isSteppingRef.current = true;
      prevRoomIdxRef.current = roomIdxRef.current;
      if (matRef.current?.map && prevMatRef.current) {
        prevMatRef.current.map = matRef.current.map;
        prevMatRef.current.opacity = 1.0;
        prevMatRef.current.needsUpdate = true;
      }
      targetFovRef.current = 58;
      window.setTimeout(() => {
        camOffsetRef.current.set(0, 0, 0);
        walkHoldRef.current = 0;
        setRoomIdx(clamped);
        targetFovRef.current = 72;
        window.setTimeout(() => {
          isSteppingRef.current = false;
        }, 260);
      }, 140);
    },
    [floorNumber]
  );

  const walkForward = useCallback(
    (yawBiasDeg = 0) => {
      setIsAutoWalk(false);
      const rooms = roomsRef.current;
      const room = rooms[roomIdxRef.current];
      if (!room || room.hotspots.length === 0) return;
      const curYaw = (((yawDegRef.current + yawBiasDeg) % 360) + 360) % 360;
      let best: RoomHotspot | null = null;
      let bestDiff = 999;
      for (const hs of room.hotspots) {
        const hy = ((hs.yawDeg % 360) + 360) % 360;
        const d = Math.min(Math.abs(curYaw - hy), 360 - Math.abs(curYaw - hy));
        if (d < bestDiff) {
          bestDiff = d;
          best = hs;
        }
      }
      // Directional cone guard: only walk into a doorway within ±55° of gaze
      if (best && bestDiff <= 55) {
        const targetIdx = rooms.findIndex((r) => r.id === best!.targetRoomId);
        if (targetIdx >= 0) stepToRoom(targetIdx);
      }
    },
    [stepToRoom]
  );

  const walkBackward = useCallback(() => {
    setIsAutoWalk(false);
    if (prevRoomIdxRef.current !== roomIdxRef.current) {
      stepToRoom(prevRoomIdxRef.current);
    }
  }, [stepToRoom]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      rootRef.current?.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => { });
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => { });
    }
  };

  // Guided Auto-Walk across rooms
  useEffect(() => {
    if (!isAutoWalk) return;
    const timer = window.setInterval(() => {
      stepToRoom(roomIdxRef.current + 1);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [isAutoWalk, stepToRoom]);

  // Continuous Hold-to-Walk WASD + Arrow Key 3D Free Walk Controls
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

  // Unified Three.js 360° sphere with identical physics & polarity to Ue5PanoramaViewer
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(72, container.clientWidth / container.clientHeight, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const geo = new THREE.SphereGeometry(20, 48, 32);
    geo.scale(-1, 1, 1);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1 });
    matRef.current = mat;
    const sphere = new THREE.Mesh(geo, mat);
    sphere.renderOrder = 2;
    scene.add(sphere);

    const prevGeo = new THREE.SphereGeometry(21, 40, 24);
    prevGeo.scale(-1, 1, 1);
    const prevMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
    prevMatRef.current = prevMat;
    const prevSphere = new THREE.Mesh(prevGeo, prevMat);
    prevSphere.renderOrder = 1;
    scene.add(prevSphere);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetFovRef.current = Math.max(42, Math.min(88, targetFovRef.current + e.deltaY * 0.04));
      luxurySound.playScrollTick(Math.round((88 - targetFovRef.current) / 2.5));
    };
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        draggingRef.current = false;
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

    const dom = renderer.domElement;
    dom.style.touchAction = 'none';
    window.addEventListener('resize', onResize);
    dom.addEventListener('wheel', onWheel, { passive: false });
    dom.addEventListener('touchstart', onTouchStart, { passive: true });
    dom.addEventListener('touchmove', onTouchMove, { passive: false });
    dom.addEventListener('touchend', onTouchEnd);

    let rafId = 0;
    const tmpVec = new THREE.Vector3();
    let lastRingSync = 0;
    let lastTs = performance.now();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      if (crossfadeRef.current < 1.0 && matRef.current && prevMatRef.current) {
        crossfadeRef.current = Math.min(1.0, crossfadeRef.current + dt * 3.0);
        matRef.current.opacity = crossfadeRef.current;
        prevMatRef.current.opacity = 1.0 - crossfadeRef.current;
      }

      const keys = keysHeldRef.current;
      // Identical polarity to Ue5PanoramaViewer: A turns left, D turns right
      if (keys.has('a') || keys.has('arrowleft')) yawDegRef.current -= 105 * dt;
      if (keys.has('d') || keys.has('arrowright')) yawDegRef.current += 105 * dt;

      if (!draggingRef.current) {
        if (Math.abs(yawVelRef.current) > 0.01) {
          yawDegRef.current += yawVelRef.current;
          yawVelRef.current *= Math.exp(-9 * dt);
        } else if (isAutoWalkRef.current) {
          yawDegRef.current += 11 * dt;
        }
      }

      const thetaRad = THREE.MathUtils.degToRad(yawDegRef.current);
      const fwdX = Math.cos(thetaRad);
      const fwdZ = Math.sin(thetaRad);
      let walking = false;
      const maxR = 1.1; // ≤ 6% of R=20 sphere so walls stay dead-straight!

      if (keys.has('w') || keys.has('arrowup')) {
        camOffsetRef.current.x += fwdX * 2.2 * dt;
        camOffsetRef.current.z += fwdZ * 2.2 * dt;
        walkHoldRef.current += dt;
        targetFovRef.current = Math.max(58, targetFovRef.current - 22 * dt);
        walking = true;
        if (walkHoldRef.current > 0.42 && !isSteppingRef.current) {
          walkHoldRef.current = 0;
          walkForward();
        }
      } else if (keys.has('s') || keys.has('arrowdown')) {
        camOffsetRef.current.x -= fwdX * 2.0 * dt;
        camOffsetRef.current.z -= fwdZ * 2.0 * dt;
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
        camOffsetRef.current.y = Math.sin(walkBobRef.current) * 0.04;
      } else {
        camOffsetRef.current.y *= Math.exp(-8 * dt);
      }

      const horizLen = Math.hypot(camOffsetRef.current.x, camOffsetRef.current.z);
      if (horizLen > maxR) {
        camOffsetRef.current.x = (camOffsetRef.current.x / horizLen) * maxR;
        camOffsetRef.current.z = (camOffsetRef.current.z / horizLen) * maxR;
      }

      // Smooth DJI-gimbal deceleration & rock-steady hover lock upon entering any floor
      if (droneArrivalRef.current) {
        pitchDegRef.current += (0 - pitchDegRef.current) * Math.min(1, dt * 2.8);
        fovRef.current += (targetFovRef.current - fovRef.current) * Math.min(1, dt * 2.6);
        if (Math.abs(fovRef.current - targetFovRef.current) < 0.18 && Math.abs(pitchDegRef.current) < 0.08) {
          fovRef.current = targetFovRef.current;
          pitchDegRef.current = 0;
          droneArrivalRef.current = false;
        }
        camera.fov = fovRef.current;
        camera.updateProjectionMatrix();
      } else if (Math.abs(fovRef.current - targetFovRef.current) > 0.05) {
        fovRef.current += (targetFovRef.current - fovRef.current) * 0.14;
        camera.fov = fovRef.current;
        camera.updateProjectionMatrix();
      }

      camera.position.copy(camOffsetRef.current);
      const phi = THREE.MathUtils.degToRad(90 - pitchDegRef.current);
      const look = new THREE.Vector3(
        camOffsetRef.current.x + 12 * Math.sin(phi) * Math.cos(thetaRad),
        camOffsetRef.current.y + 12 * Math.cos(phi),
        camOffsetRef.current.z + 12 * Math.sin(phi) * Math.sin(thetaRad)
      );
      camera.lookAt(look);
      renderer.render(scene, camera);

      if (now - lastRingSync > 33 && container) {
        lastRingSync = now;
        const w = container.clientWidth;
        const h = container.clientHeight;
        const rooms = roomsRef.current;
        const curRoom = rooms[roomIdxRef.current];
        if (!curRoom) return;
        const lookDir = look.clone().sub(camera.position).normalize();
        const projected = curRoom.hotspots.map((hs) => {
          const targetIdx = rooms.findIndex((r) => r.id === hs.targetRoomId);
          const hPhi = THREE.MathUtils.degToRad(90 - hs.pitchDeg);
          const hTheta = THREE.MathUtils.degToRad(hs.yawDeg);
          tmpVec.set(
            16 * Math.sin(hPhi) * Math.cos(hTheta),
            16 * Math.cos(hPhi),
            16 * Math.sin(hPhi) * Math.sin(hTheta)
          );
          const inFront = tmpVec.clone().sub(camera.position).normalize().dot(lookDir) > 0.2;
          tmpVec.project(camera);
          return {
            targetIdx,
            label: hs.label,
            x: (tmpVec.x * 0.5 + 0.5) * w,
            y: (-tmpVec.y * 0.5 + 0.5) * h,
            visible: targetIdx >= 0 && inFront && tmpVec.z < 1,
          };
        });
        setProjectedRings(projected);
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      dom.removeEventListener('wheel', onWheel);
      dom.removeEventListener('touchstart', onTouchStart);
      dom.removeEventListener('touchmove', onTouchMove);
      dom.removeEventListener('touchend', onTouchEnd);
      texCacheRef.current.forEach((t) => t.dispose());
      texCacheRef.current.clear();
      geo.dispose();
      mat.dispose();
      prevGeo.dispose();
      prevMat.dispose();
      renderer.dispose();
      if (dom.parentElement === container) {
        container.removeChild(dom);
      }
    };
  }, [walkForward, walkBackward]);

  // Load room 4K 360° texture — reset to per-room initialYawDeg & start crossfade AFTER texture loads
  useEffect(() => {
    const mat = matRef.current;
    if (!mat) return;
    let cancelled = false;
    yawDegRef.current = activeRoom.initialYawDeg;
    yawVelRef.current = 0;
    if (!droneArrivalRef.current) {
      pitchDegRef.current = 0;
    }

    const url = activeRoom.pano;
    const cached = texCacheRef.current.get(url);
    if (cached) {
      mat.map = cached;
      mat.needsUpdate = true;
      crossfadeRef.current = 0.0;
      setIsInitialLoading(false);
      setIsSwitchingRoom(false);
      setLoadError(null);
      return;
    }

    setIsSwitchingRoom(true);
    setLoadError(null);
    const loader = new THREE.TextureLoader();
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
        if (texCacheRef.current.size >= 2) {
          const oldestKey = texCacheRef.current.keys().next().value;
          if (oldestKey) {
            texCacheRef.current.get(oldestKey)?.dispose();
            texCacheRef.current.delete(oldestKey);
          }
        }
        texCacheRef.current.set(url, tex);
        mat.map = tex;
        mat.needsUpdate = true;
        crossfadeRef.current = 0.0;
        setIsInitialLoading(false);
        setIsSwitchingRoom(false);
        window.requestAnimationFrame(() => setEntryVeil(false));
      },
      undefined,
      () => {
        if (!cancelled) {
          setIsInitialLoading(false);
          setIsSwitchingRoom(false);
          setLoadError(`Failed to load 360° panorama: ${url}`);
        }
      }
    );
    return () => {
      cancelled = true;
    };
  }, [activeRoom]);

  // Silently pre-warm browser HTTP cache for neighboring rooms (0 extra GPU VRAM)
  useEffect(() => {
    const neighborIds = activeRoom.hotspots.slice(0, 2).map((h) => h.targetRoomId);
    const timer = window.setTimeout(() => {
      neighborIds.forEach((id) => {
        const target = config.rooms.find((r) => r.id === id);
        if (target && !texCacheRef.current.has(target.pano)) {
          const img = new Image();
          img.src = target.pano;
        }
      });
    }, 650);
    return () => window.clearTimeout(timer);
  }, [activeRoom, config.rooms]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch' && pinchDistRef.current !== null) return;
    draggingRef.current = true;
    yawVelRef.current = 0;
    dragDistRef.current = 0;
    setIsAutoWalk(false);
    lastRef.current = { x: e.clientX, y: e.clientY };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') {
      const onFloor = e.clientY > window.innerHeight * 0.56 && e.clientY < window.innerHeight - 96;
      setFloorCursor({ x: e.clientX, y: e.clientY, visible: !draggingRef.current && onFloor });
    } else if (floorCursor.visible) {
      setFloorCursor((prev) => ({ ...prev, visible: false }));
    }
    if (!draggingRef.current) return;
    const dx = e.clientX - lastRef.current.x;
    const dy = e.clientY - lastRef.current.y;
    dragDistRef.current += Math.abs(dx) + Math.abs(dy);
    lastRef.current = { x: e.clientX, y: e.clientY };
    // Identical drag polarity to Ue5PanoramaViewer
    const stepYaw = -dx * 0.18;
    yawDegRef.current += stepYaw;
    yawVelRef.current = stepYaw * 0.45;
    pitchDegRef.current = Math.max(-78, Math.min(78, pitchDegRef.current + dy * 0.16));
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const wasDragging = draggingRef.current;
    draggingRef.current = false;
    // Double-tap on floor steps toward doorway in that direction (no accidental single-tap teleports!)
    if (
      wasDragging &&
      dragDistRef.current < 6 &&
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

  const roomMoodFilter =
    roomMood === 'sunset'
      ? 'brightness(0.95) contrast(1.06) saturate(1.18) sepia(0.16)'
      : roomMood === 'evening'
        ? 'brightness(0.76) contrast(1.14) saturate(1.08) hue-rotate(-6deg)'
        : undefined;

  const isMultiLevel = config.floorplans.length > 1;
  const visibleCutawayRooms = config.rooms
    .map((r, idx) => ({ r, idx }))
    .filter(({ r }) => (!isMultiLevel ? true : (r.level ?? 0) === fpIdx));

  return (
    <div
      ref={rootRef}
      className="w-screen h-screen relative overflow-hidden bg-[#0e0c0a] select-none text-[#f5efe6]"
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
    >
      <div
        ref={mountRef}
        onPointerDown={onPointerDown}
        style={{ filter: roomMoodFilter }}
        className="absolute inset-0 cursor-grab active:cursor-grabbing transition-[filter] duration-500"
      />
      {roomMood !== 'day' && (
        <div
          className={`fixed inset-0 pointer-events-none z-10 transition-opacity duration-500 ${roomMood === 'sunset'
              ? 'bg-gradient-to-tr from-[#c97e38]/12 via-transparent to-[#f5b461]/10'
              : 'bg-gradient-to-b from-[#0c1428]/25 via-transparent to-[#1a120a]/20'
            }`}
        />
      )}

      {/* Live Matterport-Style 3D Perspective Floor Cursor Ring (Desktop Mouse Only) */}
      {floorCursor.visible && !isInitialLoading && (
        <div
          style={{ left: floorCursor.x, top: floorCursor.y }}
          className="fixed -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none w-14 h-6 rounded-full border-2 border-[#e6c47a]/85 bg-[#e6c47a]/15 shadow-[0_0_20px_rgba(230,196,122,0.45)] transition-transform duration-75"
        />
      )}

      {/* Interactive 3D Floor Walk Rings (Projected at Actual Room Doorways!) */}
      {!isInitialLoading &&
        !isCleanView &&
        projectedRings.map(
          (ring) =>
            ring.visible && (
              <button
                key={`${ring.targetIdx}-${ring.label}`}
                type="button"
                onClick={(ev) => {
                  ev.stopPropagation();
                  setIsAutoWalk(false);
                  setShowGestureHint(false);
                  stepToRoom(ring.targetIdx);
                }}
                style={{ left: ring.x, top: ring.y }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group flex flex-col items-center gap-1.5 cursor-pointer"
              >
                <span className="px-2.5 py-1 rounded-full bg-[#0d0c0a]/62 group-hover:bg-[#e6c47a] text-white/95 group-hover:text-[#14110c] border border-white/15 group-hover:border-[#f2d590] backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.45)] text-[9.5px] font-medium tracking-[0.12em] uppercase whitespace-nowrap transition-all duration-200">
                  {ring.label}
                </span>
                <span className="w-10 h-4.5 rounded-full border border-white/80 group-hover:border-[#f2d590] bg-white/12 group-hover:bg-[#e6c47a]/30 shadow-[0_0_16px_rgba(255,255,255,0.35)] flex items-center justify-center transition-transform duration-200 group-hover:scale-115">
                  <span className="w-2 h-1 rounded-full bg-white group-hover:bg-[#f2d590]" />
                </span>
              </button>
            )
        )}

      {/* Stacked 20-Storey Compact Elevator Pill */}
      {onSwitchUnit && !isCleanView && (
        <TowerElevatorRail
          currentUnitId={unitId}
          currentFloorNumber={floorNumber}
          onSwitchUnit={onSwitchUnit}
        />
      )}

      {/* Compact Bottom-Right 3D Cutaway Minimap Card */}
      {!isImmersiveWalk && !isCleanView && (
        <button
          type="button"
          onClick={() => setShowFloorplan(true)}
          className="hidden sm:flex flex-col fixed bottom-5 right-5 z-30 w-[196px] rounded-2xl bg-[#0d0c0a]/72 hover:bg-[#19150f]/92 border border-white/14 hover:border-[#e6c47a]/60 backdrop-blur-2xl p-2 shadow-2xl cursor-pointer transition-all group"
          title="Expand 3D Cutaway Floorplan"
        >
          <div className="flex items-center justify-between w-full px-1 mb-1.5">
            <span className="text-[8px] font-semibold tracking-[0.18em] uppercase text-[#e6c47a]">
              {isMultiLevel ? (fpIdx === 0 ? 'Lower 3D Plan' : 'Upper 3D Plan') : `${config.badge} 3D Plan`}
            </span>
            <span className="text-[8px] uppercase tracking-wider text-white/70 group-hover:text-white">
              Expand ↗
            </span>
          </div>
          <img
            src={config.floorplans[fpIdx]?.src ?? config.floorplans[0].src}
            alt={config.floorplans[fpIdx]?.label ?? config.floorplans[0].label}
            className="w-full h-[96px] object-cover rounded-xl bg-[#efede8]"
          />
        </button>
      )}

      {/* Initial Cold Load or Error Overlay */}
      {(isInitialLoading || loadError) && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#0b0907] pointer-events-none">
          <div className="px-5 py-2.5 rounded-full bg-[#15120e]/95 border border-[#e6c47a]/35 text-center shadow-2xl">
            <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#e6c47a]">
              {loadError ? 'Panorama Load Error' : `Entering ${floorNumber ? `Floor ${floorNumber}` : activeRoom.label}…`}
            </p>
          </div>
        </div>
      )}

      {/* Silky Editorial Obsidian Fade-In */}
      <div
        className={`fixed inset-0 z-[28] pointer-events-none bg-[#0b0a08] transition-opacity duration-[500ms] ease-out ${
          entryVeil ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Subtle Non-Blocking Room Transition Pill (Zero Black Flash!) */}
      {!isInitialLoading && !loadError && isSwitchingRoom && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-3.5 py-1 rounded-full bg-[#15120e]/85 border border-[#e6c47a]/40 text-[#f0dec0] text-[10px] tracking-[0.16em] uppercase backdrop-blur-md">
          Stepping into {activeRoom.label}…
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
        <div className="absolute top-4 left-4 right-4 z-30 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBackToTower}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0d0c0a]/65 hover:bg-[#1a1610]/90 text-[#f2d590] border border-white/15 hover:border-[#e6c47a]/55 text-[10px] font-semibold tracking-[0.14em] uppercase cursor-pointer backdrop-blur-2xl whitespace-nowrap shrink-0 transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Tower
            </button>

            <div className="px-3.5 py-2 rounded-full bg-[#0d0c0a]/62 border border-white/12 backdrop-blur-2xl truncate">
              <span className="text-[10px] font-medium tracking-[0.14em] uppercase text-white/95 whitespace-nowrap">
                {floorNumber ? `Floor ${floorNumber} · ` : ''}
                {config.title.split('·')[0].trim()}
              </span>
            </div>
          </div>

          {/* Center: Day / Sunset / Evening Mood Pill */}
          <div className="hidden lg:flex items-center gap-0.5 p-0.5 rounded-full bg-[#0d0c0a]/62 border border-white/12 backdrop-blur-2xl shrink-0">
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
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[9.5px] font-semibold tracking-[0.12em] uppercase cursor-pointer transition-all whitespace-nowrap ${
                  roomMood === id ? 'bg-[#e6c47a] text-[#14110c]' : 'text-white/75 hover:text-white'
                }`}
              >
                <Icon className="w-3 h-3" />
                {label}
              </button>
            ))}
          </div>

          {/* Right: 3D Plan · Auto Tour · Clean View · Fullscreen · Inquire */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowFloorplan(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#0d0c0a]/65 hover:bg-[#1a1610]/90 text-white/95 border border-white/15 hover:border-[#e6c47a]/55 text-[10px] font-medium tracking-[0.12em] uppercase cursor-pointer backdrop-blur-2xl whitespace-nowrap transition-all"
            >
              <Layers className="w-3.5 h-3.5 text-[#e6c47a]" />
              3D Plan
            </button>

            <button
              type="button"
              onClick={() => setIsAutoWalk((v) => !v)}
              className={`px-3 py-2 rounded-full border text-[10px] font-medium tracking-[0.12em] uppercase flex items-center gap-1.5 cursor-pointer transition-all backdrop-blur-2xl whitespace-nowrap ${
                isAutoWalk
                  ? 'bg-[#e6c47a] text-[#14110c] border-[#e6c47a]'
                  : 'bg-[#0d0c0a]/65 text-white/90 border-white/15 hover:bg-[#1a1610]/90'
              }`}
            >
              {isAutoWalk ? <Pause className="w-3.5 h-3.5" /> : <Footprints className="w-3.5 h-3.5 text-[#e6c47a]" />}
              {isAutoWalk ? 'Stop' : 'Auto Tour'}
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
              className="px-4 py-2 rounded-full bg-gradient-to-r from-[#e2c27e] to-[#c8a45d] hover:from-[#ecd299] hover:to-[#d8b46d] text-[#14110c] text-[10px] font-bold tracking-[0.16em] uppercase cursor-pointer shadow-[0_4px_20px_rgba(200,164,93,0.32)] whitespace-nowrap transition-all"
            >
              Inquire
            </button>
          </div>
        </div>
      )}

      {/* Whisper-Quiet Editorial Room Title (Bottom-Left, never overlaps doorways) */}
      {!isImmersiveWalk && !isCleanView && (
        <div className="hidden lg:block fixed bottom-5 left-5 z-20 max-w-[235px] pointer-events-none drop-shadow-[0_2px_16px_rgba(0,0,0,0.85)]">
          <div className="text-[8.5px] font-semibold tracking-[0.26em] uppercase text-[#f2d590]">
            {floorNumber ? `Floor ${floorNumber} · ` : ''}
            {isMultiLevel ? (activeRoom.level === 1 ? 'Upper' : 'Lower') : config.badge}
          </div>
          <h3 className="font-serif-editorial text-2xl font-light text-white leading-tight mt-0.5">
            {activeRoom.label}
          </h3>
          <p className="text-[10px] text-white/75 leading-snug mt-0.5 font-light">
            {(activeRoom.label.toLowerCase().includes('kitchen')
              ? ['Stone Countertop', 'Warm Oak', 'Matte Bronze']
              : activeRoom.label.toLowerCase().includes('balcony') || activeRoom.label.toLowerCase().includes('garden')
                ? ['Honed Pavers', 'Toughened Glass', 'Sky Views']
                : activeRoom.label.toLowerCase().includes('bath')
                  ? ['Italian Tile', 'Glass Shower', 'Brushed Brass']
                  : ['Warm Travertine', 'Natural Oak', 'Brushed Bronze']
            ).join(' · ')}
          </p>
        </div>
      )}

      {/* Immersive Free Walk On-Screen Walk Pad (Works on Mouse, Touch & WASD!) */}
      {isImmersiveWalk && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 px-4 py-2.5 rounded-3xl bg-[#0e0c09]/90 border border-[#e6c47a]/45 backdrop-blur-xl shadow-2xl">
          <div className="grid grid-cols-3 gap-1.5">
            <div />
            <button
              type="button"
              onPointerDown={() => keysHeldRef.current.add('w')}
              onPointerUp={() => keysHeldRef.current.delete('w')}
              onPointerLeave={() => keysHeldRef.current.delete('w')}
              className="w-10 h-9 rounded-xl bg-[#c8a45d]/20 hover:bg-[#c8a45d] text-[#f7e1b0] hover:text-[#14110c] border border-[#e6c47a]/50 text-xs font-bold cursor-pointer select-none"
              title="Walk Forward (W)"
            >
              ▲
            </button>
            <div />
            <button
              type="button"
              onPointerDown={() => keysHeldRef.current.add('a')}
              onPointerUp={() => keysHeldRef.current.delete('a')}
              onPointerLeave={() => keysHeldRef.current.delete('a')}
              className="w-10 h-9 rounded-xl bg-white/10 hover:bg-[#c8a45d] text-[#f5efe6] hover:text-[#14110c] border border-white/15 text-xs font-bold cursor-pointer select-none"
              title="Turn Left (A)"
            >
              ◀
            </button>
            <button
              type="button"
              onPointerDown={() => keysHeldRef.current.add('s')}
              onPointerUp={() => keysHeldRef.current.delete('s')}
              onPointerLeave={() => keysHeldRef.current.delete('s')}
              className="w-10 h-9 rounded-xl bg-white/10 hover:bg-[#c8a45d] text-[#f5efe6] hover:text-[#14110c] border border-white/15 text-xs font-bold cursor-pointer select-none"
              title="Step Back (S)"
            >
              ▼
            </button>
            <button
              type="button"
              onPointerDown={() => keysHeldRef.current.add('d')}
              onPointerUp={() => keysHeldRef.current.delete('d')}
              onPointerLeave={() => keysHeldRef.current.delete('d')}
              className="w-10 h-9 rounded-xl bg-white/10 hover:bg-[#c8a45d] text-[#f5efe6] hover:text-[#14110c] border border-white/15 text-xs font-bold cursor-pointer select-none"
              title="Turn Right (D)"
            >
              ▶
            </button>
          </div>
          <div className="text-left pr-1">
            <div className="text-[9px] font-bold tracking-[0.2em] uppercase text-[#e6c47a]">
              6K Free Walk
            </div>
            <div className="text-[11px] font-semibold text-white whitespace-nowrap">
              {activeRoom.label}
            </div>
            <div className="text-[9px] text-[#cfc3ae] whitespace-nowrap">
              Hold ▲ / W or tap doorway rings
            </div>
          </div>
        </div>
      )}

      {/* Effortless One-Tap Room Dock with Prev/Next Steppers + Auto-Fading Hint */}
      {!isImmersiveWalk && !isCleanView && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2 max-w-[94vw]">
          <div
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0d0c0a]/62 border border-white/10 backdrop-blur-xl text-[9.5px] tracking-[0.14em] uppercase text-white/80 transition-opacity duration-700 pointer-events-none ${
              showGestureHint ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <Compass className="w-3 h-3 text-[#e6c47a]" />
            {isTouchDevice ? 'Drag to look · Tap rings to walk' : 'Drag to look · Click rings or ‹ › to walk'}
          </div>
          <div className="flex items-center gap-1 p-1 rounded-full bg-[#0d0c0a]/70 border border-white/14 backdrop-blur-2xl max-w-full shadow-[0_16px_44px_rgba(0,0,0,0.6)]">
            <button
              type="button"
              onClick={() => stepToRoom((roomIdx - 1 + config.rooms.length) % config.rooms.length)}
              className="w-7 h-7 rounded-full bg-white/[0.06] hover:bg-[#e6c47a] text-white/85 hover:text-[#14110c] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              title="Previous Room"
              aria-label="Previous Room"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <div className="flex items-center gap-0.5 overflow-x-auto no-scrollbar px-0.5">
              {config.rooms.map((r, idx) => {
                const showLevelDivider =
                  isMultiLevel && idx > 0 && r.level !== config.rooms[idx - 1]?.level;
                return (
                  <React.Fragment key={r.id}>
                    {showLevelDivider && (
                      <span className="h-4 w-px bg-[#e6c47a]/35 mx-1 shrink-0" aria-hidden="true" />
                    )}
                    <button
                      type="button"
                      onClick={() => stepToRoom(idx)}
                      className={`px-3 py-1.5 rounded-full text-[10px] font-medium tracking-[0.08em] uppercase whitespace-nowrap cursor-pointer transition-all ${
                        idx === roomIdx
                          ? 'bg-[#e6c47a] text-[#14110c] font-semibold shadow-sm'
                          : 'text-white/80 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {r.label}
                    </button>
                  </React.Fragment>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => stepToRoom((roomIdx + 1) % config.rooms.length)}
              className="w-7 h-7 rounded-full bg-white/[0.06] hover:bg-[#e6c47a] text-white/85 hover:text-[#14110c] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              title="Next Room"
              aria-label="Next Room"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Interactive 3D Isometric Dollhouse Structure Modal */}
      {showFloorplan && (
        <Interactive3DDollhouseModal
          badge={`${floorNumber ? `Floor ${floorNumber} · ` : ''}${config.badge} · 3D Dollhouse Structure`}
          title={config.title}
          activeLevelIdx={fpIdx}
          onChangeLevel={setFpIdx}
          onClose={() => setShowFloorplan(false)}
          onSelectPin={(pinId) => {
            const targetIdx = config.rooms.findIndex((r) => r.id === pinId);
            setShowFloorplan(false);
            if (targetIdx >= 0) stepToRoom(targetIdx);
          }}
          levels={config.floorplans.map((fp, levelIdx) => ({
            label: fp.label,
            src: fp.src,
            pins: config.rooms
              .map((r, idx) => ({ r, idx }))
              .filter(({ r }) => (!isMultiLevel ? true : (r.level ?? 0) === levelIdx))
              .map(({ r, idx }) => ({
                id: r.id,
                label: r.label,
                left: r.pin[0],
                top: r.pin[1],
                isCurrent: idx === roomIdx,
              })),
          }))}
        />
      )}
    </div>
  );
};
