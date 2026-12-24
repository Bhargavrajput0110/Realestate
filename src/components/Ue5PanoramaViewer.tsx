import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Compass, Footprints, Map as MapIcon, Maximize2, Minimize2, Pause, Sparkles } from 'lucide-react';

export interface Ue5PanoRoom {
  id: string;
  label: string;
  shortLabel: string;
  subtitle: string;
  image: string;
  initialYawDeg: number;
  floorLevel?: '14F' | '15F';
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
    label: 'Lower · Double-Height Living & Dining',
    shortLabel: '2-Ht. Salon',
    subtitle: 'Penthouse Lower Floor · 5,015 SQFT · 4K 360°',
    image: '/ue5-panos/d1_salon.jpg?v=10',
    initialYawDeg: 270,
    floorLevel: '14F',
    mapX: 88,
    mapY: 78,
    hotspots: [
      { targetRoomId: 'd3_terrace', label: 'Walk to 32-ft Sky Terrace', yawDeg: 270, pitchDeg: -16 },
      { targetRoomId: 'd2_kitchen', label: 'Walk to Italian Kitchen', yawDeg: 85, pitchDeg: -16 },
      { targetRoomId: 'd12_lower_wfh', label: 'Walk to 03 WFH Office', yawDeg: 45, pitchDeg: -16 },
      { targetRoomId: 'd11_lower_foyer', label: 'Walk to 02 Foyer / Mandir', yawDeg: 25, pitchDeg: -16 },
      { targetRoomId: 'd7_lower_parents', label: "06 Parent's Bed Door", yawDeg: 10, pitchDeg: -8 },
      { targetRoomId: 'd8_lower_guest1', label: '10 Guest Bed 1 Door', yawDeg: 196, pitchDeg: -8 },
      { targetRoomId: 'd9_lower_guest2', label: '11 Guest Bed 2 Corridor', yawDeg: 168, pitchDeg: -8 },
      { targetRoomId: 'd4_upper_lounge', label: 'Stairs Up · 1st Floor Hall', yawDeg: 135, pitchDeg: 10 },
    ],
  },
  {
    id: 'd11_lower_foyer',
    label: 'Lower · 02 Grand Foyer & Mandir',
    shortLabel: '02 Foyer',
    subtitle: 'Penthouse Lower Floor · Private Entrance & Mandir Niche',
    image: '/ue5-panos/d11_lower_foyer.jpg?v=2',
    initialYawDeg: 90,
    floorLevel: '14F',
    mapX: 28,
    mapY: 34,
    hotspots: [
      { targetRoomId: 'd12_lower_wfh', label: 'Walk to 03 WFH Office', yawDeg: 180, pitchDeg: -14 },
      { targetRoomId: 'd1_salon', label: 'Walk to 2-Ht. Living Salon', yawDeg: 225, pitchDeg: -14 },
    ],
  },
  {
    id: 'd12_lower_wfh',
    label: 'Lower · 03 Executive WFH Office',
    shortLabel: '03 WFH',
    subtitle: 'Penthouse Lower Floor · Private Glass-Front Study',
    image: '/ue5-panos/d12_lower_wfh.jpg?v=2',
    initialYawDeg: 90,
    floorLevel: '14F',
    mapX: 63,
    mapY: 34,
    hotspots: [
      { targetRoomId: 'd11_lower_foyer', label: 'Walk to 02 Foyer', yawDeg: 0, pitchDeg: -14 },
      { targetRoomId: 'd2_kitchen', label: 'Walk to Italian Kitchen', yawDeg: 180, pitchDeg: -14 },
      { targetRoomId: 'd1_salon', label: 'Walk to 2-Ht. Salon', yawDeg: 270, pitchDeg: -14 },
    ],
  },
  {
    id: 'd2_kitchen',
    label: 'Lower · Open L-Shape Italian Kitchen',
    shortLabel: 'Kitchen',
    subtitle: 'Penthouse Lower Floor · Airy Calacatta L-Kitchen',
    image: '/ue5-panos/d2_kitchen.jpg?v=5',
    initialYawDeg: 255,
    floorLevel: '14F',
    mapX: 96,
    mapY: 36,
    hotspots: [
      { targetRoomId: 'd1_salon', label: 'Walk to 2-Ht. Living & Dining', yawDeg: 90, pitchDeg: -16 },
      { targetRoomId: 'd9_lower_guest2', label: 'Walk to 11 Guest Bed 2', yawDeg: 5, pitchDeg: -16 },
      { targetRoomId: 'd4_upper_lounge', label: 'Stairs Up · 1st Floor Hall', yawDeg: 340, pitchDeg: 12 },
    ],
  },
  {
    id: 'd3_terrace',
    label: 'Lower · 32-ft Lakefront Sky Terrace',
    shortLabel: 'Sky Terrace',
    subtitle: 'Penthouse Lower Floor · Double-Height Balcony',
    image: '/ue5-panos/d3_terrace.jpg',
    initialYawDeg: 265,
    floorLevel: '14F',
    mapX: 95,
    mapY: 114,
    hotspots: [
      { targetRoomId: 'd1_salon', label: 'Walk Inside · 2-Ht. Salon', yawDeg: 270, pitchDeg: -16 },
    ],
  },
  {
    id: 'd7_lower_parents',
    label: "Lower · 06 Parent's Bedroom Suite",
    shortLabel: "06 Parent's",
    subtitle: 'Penthouse Lower Floor · En-Suite Spa Bath',
    image: '/ue5-panos/d7_lower_parents.jpg',
    initialYawDeg: 0,
    floorLevel: '14F',
    mapX: 28,
    mapY: 80,
    hotspots: [
      { targetRoomId: 'd10_spa_bath', label: 'Enter En-Suite Spa Bath (6A)', yawDeg: 315, pitchDeg: -14 },
      { targetRoomId: 'd1_salon', label: 'Exit Door · 2-Ht. Salon', yawDeg: 180, pitchDeg: -12 },
    ],
  },
  {
    id: 'd8_lower_guest1',
    label: 'Lower · 10 Guest Bedroom 1',
    shortLabel: '10 Guest 1',
    subtitle: 'Penthouse Lower Floor · En-Suite Spa Bath',
    image: '/ue5-panos/d8_lower_guest1.jpg?v=4',
    initialYawDeg: 180,
    floorLevel: '14F',
    mapX: 168,
    mapY: 82,
    hotspots: [
      { targetRoomId: 'd1_salon', label: 'Exit Door · 2-Ht. Salon', yawDeg: 0, pitchDeg: -10 },
      { targetRoomId: 'd10_spa_bath', label: 'Enter En-Suite Spa Bath (10A)', yawDeg: 35, pitchDeg: -12 },
    ],
  },
  {
    id: 'd9_lower_guest2',
    label: 'Lower · 11 Guest Bedroom 2',
    shortLabel: '11 Guest 2',
    subtitle: 'Penthouse Lower Floor · En-Suite Spa Bath',
    image: '/ue5-panos/d9_lower_guest2.jpg?v=3',
    initialYawDeg: 180,
    floorLevel: '14F',
    mapX: 168,
    mapY: 34,
    hotspots: [
      { targetRoomId: 'd1_salon', label: 'Exit Door · 2-Ht. Salon', yawDeg: 0, pitchDeg: -10 },
      { targetRoomId: 'd10_spa_bath', label: 'Enter En-Suite Spa Bath (11A)', yawDeg: 330, pitchDeg: -12 },
    ],
  },
  {
    id: 'd10_spa_bath',
    label: 'Luxury En-Suite Spa Bathroom',
    shortLabel: 'Spa Bath',
    subtitle: 'Italian Marble · Backlit Mirror · Walk-in Rain Shower',
    image: '/ue5-panos/d10_spa_bath.jpg?v=2',
    initialYawDeg: 180,
    floorLevel: '14F',
    mapX: 146,
    mapY: 80,
    hotspots: [
      { targetRoomId: 'd8_lower_guest1', label: 'Back to Bedroom', yawDeg: 0, pitchDeg: -14 },
      { targetRoomId: 'd1_salon', label: 'Walk to 2-Ht. Salon', yawDeg: 90, pitchDeg: -16 },
    ],
  },
  {
    id: 'd4_upper_lounge',
    label: '1st Floor · Entertainment Hall',
    shortLabel: '1st Flr Hall',
    subtitle: 'Penthouse Upper Floor · Overlooking 2-Ht. Void',
    image: '/ue5-panos/d4_upper_lounge.jpg?v=7',
    initialYawDeg: 270,
    floorLevel: '15F',
    mapX: 94,
    mapY: 36,
    hotspots: [
      { targetRoomId: 'd5_upper_master', label: 'Master Bedroom Door (05)', yawDeg: 180, pitchDeg: -8 },
      { targetRoomId: 'd6_upper_kids', label: "Kid's Bedroom Door (03)", yawDeg: 0, pitchDeg: -8 },
      { targetRoomId: 'd1_salon', label: 'Stairs Down · Ground Floor', yawDeg: 155, pitchDeg: -16 },
    ],
  },
  {
    id: 'd5_upper_master',
    label: '1st Floor · Master Bedroom (05)',
    shortLabel: 'Master Bed',
    subtitle: 'Penthouse Upper Floor · Private Terrace & Spa Bath',
    image: '/ue5-panos/d5_upper_master.jpg?v=3',
    initialYawDeg: 90,
    floorLevel: '15F',
    mapX: 168,
    mapY: 38,
    hotspots: [
      { targetRoomId: 'd10_upper_bath', label: 'Enter Master Spa Bath (5A)', yawDeg: 35, pitchDeg: -12 },
      { targetRoomId: 'd4_upper_lounge', label: 'Exit Door · Entertainment Hall', yawDeg: 0, pitchDeg: -12 },
    ],
  },
  {
    id: 'd6_upper_kids',
    label: "1st Floor · Kid's Bedroom (03)",
    shortLabel: "Kid's Bed",
    subtitle: 'Penthouse Upper Floor · En-Suite Dress & Spa Bath',
    image: '/ue5-panos/d6_upper_kids.jpg?v=2',
    initialYawDeg: 0,
    floorLevel: '15F',
    mapX: 28,
    mapY: 82,
    hotspots: [
      { targetRoomId: 'd10_upper_bath', label: 'Enter En-Suite Spa Bath (3A)', yawDeg: 140, pitchDeg: -12 },
      { targetRoomId: 'd4_upper_lounge', label: 'Exit Door · Entertainment Hall', yawDeg: 180, pitchDeg: -12 },
    ],
  },
  {
    id: 'd10_upper_bath',
    label: '1st Floor · Master Spa Bathroom (5A)',
    shortLabel: 'Spa Bath',
    subtitle: 'Penthouse Upper Floor · Italian Marble & Rain Shower',
    image: '/ue5-panos/d10_spa_bath.jpg?v=2',
    initialYawDeg: 180,
    floorLevel: '15F',
    mapX: 148,
    mapY: 38,
    hotspots: [
      { targetRoomId: 'd5_upper_master', label: 'Back to Master Bedroom', yawDeg: 0, pitchDeg: -14 },
      { targetRoomId: 'd4_upper_lounge', label: 'Walk to Entertainment Hall', yawDeg: 90, pitchDeg: -16 },
    ],
  },
];

export const UE5_F14_PENTHOUSE_ROOMS: Ue5PanoRoom[] = [
  {
    id: 'f14_1_ent_room',
    label: '14F · Grand Entertainment Room & Bar',
    shortLabel: '14F Ent. Salon',
    subtitle: 'Floor 14 Lower · 5,725 SQFT · 4K 360°',
    image: '/ue5-panos/f14_1_ent_room.jpg',
    initialYawDeg: 185,
    floorLevel: '14F',
    mapX: 92,
    mapY: 42,
    hotspots: [
      { targetRoomId: 'f14_2_sky_garden', label: 'Walk to Double-Ht. Sky Garden', yawDeg: 0, pitchDeg: -16 },
      { targetRoomId: 'f14_3_master1', label: 'Walk to Primary Master Suite', yawDeg: 55, pitchDeg: -16 },
      { targetRoomId: 'f14_4_upper_living', label: 'Stairs Up · 15F Second Floor', yawDeg: 145, pitchDeg: 12 },
    ],
  },
  {
    id: 'f14_2_sky_garden',
    label: '14F · Double-Height Sky Garden',
    shortLabel: 'Sky Garden',
    subtitle: "Floor 14 Lower · 18'-10\" × 25'-1\" Terrace",
    image: '/ue5-panos/f14_2_sky_garden.jpg',
    initialYawDeg: 180,
    floorLevel: '14F',
    mapX: 29,
    mapY: 40,
    hotspots: [
      { targetRoomId: 'f14_1_ent_room', label: 'Walk Inside · Ent. Salon', yawDeg: 180, pitchDeg: -15 },
      { targetRoomId: 'f14_4_upper_living', label: 'Go Up · 15F Living Hall', yawDeg: 180, pitchDeg: 20 },
    ],
  },
  {
    id: 'f14_3_master1',
    label: '14F · Primary Master Suite (16×20)',
    shortLabel: '14F Master 1',
    subtitle: 'Floor 14 Lower · Walk-in Dress & Spa Bath',
    image: '/ue5-panos/f14_3_master1.jpg',
    initialYawDeg: 0,
    floorLevel: '14F',
    mapX: 66,
    mapY: 92,
    hotspots: [
      { targetRoomId: 'f14_1_ent_room', label: 'Walk to Entertainment Salon', yawDeg: 255, pitchDeg: -16 },
    ],
  },
  {
    id: 'f14_4_upper_living',
    label: '15F · Formal Living & Dining Hall',
    shortLabel: '15F Living',
    subtitle: "Floor 15 Upper · 32'-9\" × 20'-0\" Grand Hall",
    image: '/ue5-panos/f14_4_upper_living.jpg',
    initialYawDeg: 185,
    floorLevel: '15F',
    mapX: 94,
    mapY: 42,
    hotspots: [
      { targetRoomId: 'f14_5_upper_kitchen', label: 'Walk to Italian Show Kitchen', yawDeg: 95, pitchDeg: -16 },
      { targetRoomId: 'f14_6_upper_parents', label: "Walk to 15F Parent's Suite", yawDeg: 180, pitchDeg: -15 },
      { targetRoomId: 'f14_1_ent_room', label: 'Stairs Down · 14F Lower Floor', yawDeg: 135, pitchDeg: -14 },
    ],
  },
  {
    id: 'f14_5_upper_kitchen',
    label: '15F · Italian Show Kitchen',
    shortLabel: '15F Kitchen',
    subtitle: 'Floor 15 Upper · Calacatta Backsplash & Island',
    image: '/ue5-panos/f14_5_upper_kitchen.jpg?v=2',
    initialYawDeg: 90,
    floorLevel: '15F',
    mapX: 108,
    mapY: 92,
    hotspots: [
      { targetRoomId: 'f14_4_upper_living', label: 'Walk to 15F Living & Dining', yawDeg: 270, pitchDeg: -16 },
    ],
  },
  {
    id: 'f14_6_upper_parents',
    label: "15F · Parent's Bedroom Suite",
    shortLabel: "15F Parent's",
    subtitle: 'Floor 15 Upper · Private Dress & Bath Suite',
    image: '/ue5-panos/f14_6_upper_parents.jpg',
    initialYawDeg: 180,
    floorLevel: '15F',
    mapX: 168,
    mapY: 42,
    hotspots: [
      { targetRoomId: 'f14_4_upper_living', label: 'Walk to 15F Living & Dining', yawDeg: 0, pitchDeg: -16 },
    ],
  },
];

interface Ue5PanoramaViewerProps {
  onBack: () => void;
  onSwitchTo3D: () => void;
  onOpenBooking: () => void;
}

export const Ue5PanoramaViewer: React.FC<Ue5PanoramaViewerProps> = ({
  onSwitchTo3D,
  onOpenBooking,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const roomsList = UE5_DUPLEX_ROOMS;
  const [activeRoomId, setActiveRoomId] = useState<string>('d1_salon');
  const [prevRoomId, setPrevRoomId] = useState<string>('d1_salon');
  const [isAutoWalk, setIsAutoWalk] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isStepping, setIsStepping] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showMinimap, setShowMinimap] = useState<boolean>(true);
  const [radarYawDeg, setRadarYawDeg] = useState<number>(185);
  const [projectedHotspots, setProjectedHotspots] = useState<
    { targetRoomId: string; label: string; x: number; y: number; visible: boolean }[]
  >([]);

  const activeRoom = roomsList.find((r) => r.id === activeRoomId) ?? roomsList[0];
  const activeFloor: '14F' | '15F' = activeRoom.floorLevel ?? '14F';
  const floorRooms = roomsList.filter((r) => (r.floorLevel ?? '14F') === activeFloor);
  const activeRoomRef = useRef(activeRoom);
  activeRoomRef.current = activeRoom;
  const isAutoWalkRef = useRef(isAutoWalk);
  isAutoWalkRef.current = isAutoWalk;

  const yawRef = useRef<number>(activeRoom.initialYawDeg);
  const pitchRef = useRef<number>(0);
  const fovRef = useRef<number>(72);
  const targetFovRef = useRef<number>(72);
  const sphereMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const textureCacheRef = useRef<Map<string, THREE.Texture>>(new Map());
  const lastRadarSyncRef = useRef<number>(0);

  const stepToRoom = (targetId: string) => {
    if (targetId === activeRoomRef.current.id || isStepping) return;
    setPrevRoomId(activeRoomRef.current.id);
    setIsStepping(true);
    targetFovRef.current = 44;
    setTimeout(() => {
      setActiveRoomId(targetId);
      targetFovRef.current = 72;
      setTimeout(() => setIsStepping(false), 240);
    }, 280);
  };

  const switchFloor = (floor: '14F' | '15F') => {
    if (floor === activeFloor) return;
    const first = roomsList.find((r) => r.floorLevel === floor);
    if (first) stepToRoom(first.id);
  };

  const walkForward = () => {
    setIsAutoWalk(false);
    const room = activeRoomRef.current;
    if (room.hotspots.length === 0) return;
    const curYaw = ((yawRef.current % 360) + 360) % 360;
    let best = room.hotspots[0];
    let bestDiff = 999;
    for (const hs of room.hotspots) {
      const hy = ((hs.yawDeg % 360) + 360) % 360;
      const d = Math.min(Math.abs(curYaw - hy), 360 - Math.abs(curYaw - hy));
      if (d < bestDiff) {
        bestDiff = d;
        best = hs;
      }
    }
    stepToRoom(best.targetRoomId);
  };

  const walkBackward = () => {
    setIsAutoWalk(false);
    if (prevRoomId && prevRoomId !== activeRoomRef.current.id) {
      stepToRoom(prevRoomId);
    }
  };

  // WASD + Arrow Keys 3D Walk Controls
  useEffect(() => {
    const keys = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        setIsAutoWalk(false);
        keys.add(k);
      }
      if (k === 'w' || k === 'arrowup') {
        walkForward();
      } else if (k === 's' || k === 'arrowdown') {
        walkBackward();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());
    const turnInterval = window.setInterval(() => {
      if (keys.has('a') || keys.has('arrowleft')) yawRef.current -= 2.4;
      if (keys.has('d') || keys.has('arrowright')) yawRef.current += 2.4;
    }, 16);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.clearInterval(turnInterval);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [prevRoomId]);

  // Guided 3D Auto-Walk across all Floor 14 & Floor 15 rooms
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
        tex.generateMipmaps = false;
        // Fix horizontal left-right mirror caused by inside-out SphereGeometry(-1, 1, 1)
        tex.wrapS = THREE.RepeatWrapping;
        tex.repeat.x = -1;
        tex.offset.x = 1;
        // Fix horizontal mirror caused by inside-out SphereGeometry.scale(-1, 1, 1)
        tex.wrapS = THREE.RepeatWrapping;
        tex.repeat.x = -1;
        tex.offset.x = 1;
        // 2GB-RAM optimization: keep max 2 textures in GPU VRAM, dispose older ones immediately
        const cache = textureCacheRef.current;
        cache.set(activeRoom.image, tex);
        if (cache.size > 2) {
          for (const [key, oldTex] of cache.entries()) {
            if (key !== activeRoom.image) {
              oldTex.dispose();
              cache.delete(key);
              break;
            }
          }
        }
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

      {/* Interactive Matterport-Style 3D Floor Walk Rings + Labels */}
      {!isLoading &&
        projectedHotspots.map(
          (hs) =>
            hs.visible && (
              <button
                key={hs.targetRoomId + hs.label}
                type="button"
                onClick={() => {
                  setIsAutoWalk(false);
                  stepToRoom(hs.targetRoomId);
                }}
                style={{ left: hs.x, top: hs.y }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group flex flex-col items-center gap-1.5 cursor-pointer"
              >
                <span className="px-3 py-1 rounded-full bg-[#15120e]/88 group-hover:bg-[#c8a45d] text-[#f5efe6] group-hover:text-[#15120e] border border-[#c8a45d]/65 shadow-xl text-[10px] font-semibold tracking-[0.12em] uppercase whitespace-nowrap transition-all">
                  {hs.label}
                </span>
                <span className="w-11 h-5 rounded-full border-2 border-white/85 group-hover:border-[#e6c47a] bg-white/18 group-hover:bg-[#c8a45d]/35 shadow-[0_0_18px_rgba(255,255,255,0.45)] flex items-center justify-center transition-transform group-hover:scale-110">
                  <span className="w-2.5 h-1.5 rounded-full bg-white group-hover:bg-[#e6c47a]" />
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
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#15120e]/88 border border-[#c8a45d]/45 text-[#f5efe6]">
            <Sparkles className="w-3.5 h-3.5 text-[#e6c47a]" />
            <span className="text-[11px] font-semibold tracking-[0.15em] uppercase">
              Ellemento · 5BE2HK Duplex Penthouse
            </span>
          </div>
          <div className="flex items-center p-1 rounded-full bg-[#15120e]/88 border border-[#c8a45d]/40">
            <button
              type="button"
              onClick={() => switchFloor('14F')}
              className={`px-3 py-1 rounded-full text-[10px] font-semibold tracking-[0.12em] uppercase cursor-pointer transition-all ${
                activeFloor === '14F' ? 'bg-[#c8a45d] text-[#14110c]' : 'text-[#e8dfd0] hover:text-white'
              }`}
            >
              Lower Floor
            </button>
            <button
              type="button"
              onClick={() => switchFloor('15F')}
              className={`px-3 py-1 rounded-full text-[10px] font-semibold tracking-[0.12em] uppercase cursor-pointer transition-all ${
                activeFloor === '15F' ? 'bg-[#c8a45d] text-[#14110c]' : 'text-[#e8dfd0] hover:text-white'
              }`}
            >
              1st Floor (Upper)
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={() => setIsAutoWalk((v) => !v)}
            className={`px-3.5 py-2 rounded-full border text-[11px] font-semibold tracking-[0.12em] uppercase flex items-center gap-1.5 cursor-pointer transition-all ${
              isAutoWalk
                ? 'bg-[#c8a45d] text-[#14110c] border-[#c8a45d]'
                : 'bg-[#15120e]/85 text-[#f5efe6] border-white/15 hover:bg-[#241e17]'
            }`}
          >
            {isAutoWalk ? <Pause className="w-3.5 h-3.5" /> : <Footprints className="w-3.5 h-3.5" />}
            {isAutoWalk ? 'Stop Walk' : 'Auto Walk'}
          </button>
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

      {/* Live Interactive 2D Floorplan Minimap (Separate 14F Lower vs 15F Upper Page-26 Plans!) */}
      {showMinimap && (
        <div className="absolute top-16 right-4 z-30 w-[235px] sm:w-[260px] rounded-2xl bg-[#f7f4ee]/94 border border-[#c8a45d]/45 shadow-2xl p-3 text-[#1a1612]">
          <div className="flex items-center justify-between text-[9px] font-bold tracking-[0.16em] uppercase text-[#7a6850] mb-1.5">
            <span>{activeFloor === '14F' ? 'PENTHOUSE LOWER · PAGE 25' : 'PENTHOUSE UPPER (1ST) · PAGE 25'}</span>
            <span>5,015 SQFT</span>
          </div>
          <svg viewBox="0 0 200 130" className="w-full h-auto block">
            {activeFloor === '14F' ? (
              <>
                {/* Page 25 Regular Penthouse LOWER: Living/Dining, Kitchen, WFH, 3 Beds, 32-ft Terrace */}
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
                {/* Page 25 Regular Penthouse UPPER: 03 Kid's (NW), 01 Ent. Hall (Center), 05 Master (NE) all in line + Open 2-Ht. Void & 06 Sky Terrace */}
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

            {/* Live Radar View Cone (180 + yaw matches un-mirrored 360° compass in ALL 4 directions!) */}
            <g transform={`translate(${activeRoom.mapX}, ${activeRoom.mapY}) rotate(${180 + radarYawDeg})`}>
              <path d="M 0 0 L 22 -12 A 24 24 0 0 1 22 12 Z" fill="rgba(200, 164, 93, 0.42)" />
            </g>

            {/* Clickable Room Nodes for Current Floor */}
            {floorRooms.map((r) => {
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
            Click floor rings or press W / A / S / D to walk in 3D
          </div>
        </div>
      )}

      {/* Interactive On-Screen Walk Pad (Bottom-Left) for effortless 4K Photoreal Walking on PC & Mobile */}
      <div className="hidden sm:flex flex-col items-center gap-1 absolute bottom-20 left-4 z-30 p-2 rounded-2xl bg-[#15120e]/82 border border-[#c8a45d]/35 shadow-xl">
        <button
          type="button"
          onClick={walkForward}
          title="Walk Forward (W)"
          className="w-8 h-8 rounded-lg bg-white/10 hover:bg-[#c8a45d] text-[#f5efe6] hover:text-[#14110c] flex items-center justify-center cursor-pointer transition-colors"
        >
          <ChevronUp className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => { setIsAutoWalk(false); yawRef.current -= 28; }}
            title="Turn Left (A)"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-[#c8a45d] text-[#f5efe6] hover:text-[#14110c] flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={walkBackward}
            title="Step Back (S)"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-[#c8a45d] text-[#f5efe6] hover:text-[#14110c] flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => { setIsAutoWalk(false); yawRef.current += 28; }}
            title="Turn Right (D)"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-[#c8a45d] text-[#f5efe6] hover:text-[#14110c] flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <span className="text-[8px] font-semibold tracking-[0.14em] uppercase text-[#c8a45d] mt-0.5">
          4K Walk
        </span>
      </div>

      {/* Bottom Room Selector & Drag Hint */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2 max-w-[96vw]">
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#15120e]/75 border border-white/10 text-[#e4dac8] text-[10px] tracking-[0.14em] uppercase">
          <Compass className="w-3 h-3 text-[#e6c47a]" />
          Drag or A/D to look · W or click floor rings to walk 3D
        </div>

        <div className="flex items-center gap-1 p-1.5 rounded-full bg-[#15120e]/90 border border-[#c8a45d]/35 shadow-2xl overflow-x-auto max-w-full">
          {floorRooms.map((room) => {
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
