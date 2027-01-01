import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Compass,
  Layers,
  MapPin,
  Moon,
  Pause,
  Play,
  Radio,
  Share2,
  Sun,
  Sunset,
  Tv,
  Video,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ALL_20_FLOORS, getFloorInfo, type IndividualFloorInfo } from './TowerElevatorRail';
import { luxurySound } from '../utils/luxurySound';

let hasPlayedOpeningCurtain = false;

export type EllementoUnitId = 'typical-4bhk' | 'regular-penthouse' | 'inverted-penthouse' | 'combined-mansion';

type ViewMode = 'elevations' | 'site-video';
type CompletedAngleId = 'front' | 'lake' | 'east' | 'back' | 'west';

interface FloorBandRect {
  topPct: number;
  heightPct: number;
  leftPct: number;
  widthPct: number;
}

const COMPLETED_ANGLES: { id: CompletedAngleId; label: string; src: string }[] = [
  { id: 'front', label: 'Close-Up', src: '/ellemento-drone/drone_completed_dusk.jpg?v=4kcinema' },
  { id: 'lake', label: 'Wide Aerial', src: '/ellemento-drone/drone_orbit_left.jpg' },
  { id: 'east', label: 'East', src: '/ellemento-drone/drone_orbit_right.jpg' },
  { id: 'back', label: 'Back', src: '/ellemento-drone/drone_orbit_180.jpg' },
  { id: 'west', label: 'West', src: '/ellemento-drone/drone_orbit_270.jpg' },
];

const HERO_LANDMARKS = [
  { id: 'crown', label: '21F Sky Lounge', sub: '72m Crown', leftPct: 49.8, topPct: 16.5, highlight: true },
  { id: 'lake', label: 'Sevasi Lakefront', sub: 'Permanent View', leftPct: 28.0, topPct: 66.0 },
  { id: 'highway', label: 'Sevasi 40m Arterial', sub: '2 min Access', leftPct: 17.0, topPct: 62.0 },
  { id: 'corridor', label: 'Gotri–Sevasi Belt', sub: 'West Skyline', leftPct: 81.0, topPct: 54.0 },
];

interface WideMasterplanPin {
  id: string;
  label: string;
  tag: string;
  category: 'Amenity' | 'Location';
  description: string;
  image: string;
  leftPct: number;
  topPct: number;
  highlight?: boolean;
}

const WIDE_MASTERPLAN_PINS: WideMasterplanPin[] = [
  {
    id: 'wide-crown',
    label: '21F Sky Lounge & Crown',
    tag: '72m Observatory',
    category: 'Amenity',
    description: 'Panoramic rooftop lounge, stargazing deck & private resident sky terrace crowning the 20-storey tower.',
    image: '/ellemento/lounge-lakeview.jpg',
    leftPct: 50.0,
    topPct: 20.5,
    highlight: true,
  },
  {
    id: 'wide-gardens',
    label: 'Double-Height Sky Gardens',
    tag: 'Private Terraces',
    category: 'Amenity',
    description: 'Lush double-height landscaped sky pockets carved directly into the travertine façade.',
    image: '/ellemento/balcony-sunset.jpg',
    leftPct: 57.5,
    topPct: 36.5,
  },
  {
    id: 'wide-podium',
    label: 'Podium Clubhouse & Arrival',
    tag: 'Wellness · Sports',
    category: 'Amenity',
    description: 'Palm-lined grand drop-off portico, indoor games lounge, yoga studio & landscaped podium courts.',
    image: '/ellemento/podium-sports.jpg',
    leftPct: 50.0,
    topPct: 66.0,
    highlight: true,
  },
  {
    id: 'wide-lake',
    label: 'Sevasi Lakefront Sanctuary',
    tag: 'Permanent View',
    category: 'Location',
    description: 'Uninterrupted lakefront water reflection and green canopy directly fronting ELLEMENTO.',
    image: '/ellemento/tower-lake.jpg',
    leftPct: 54.5,
    topPct: 81.5,
    highlight: true,
  },
  {
    id: 'wide-arterial',
    label: '40m Sevasi Arterial Road',
    tag: '2 min Drive',
    category: 'Location',
    description: 'Direct 40-metre avenue connecting to Navrachana (4 min), Inorbit Mall (11 min) & Vadodara Airport.',
    image: '/ellemento/tower-front.jpg',
    leftPct: 16.5,
    topPct: 71.0,
  },
  {
    id: 'wide-skyline',
    label: 'Gotri–Sevasi West Corridor',
    tag: 'Prime Neighbourhood',
    category: 'Location',
    description: 'Surrounded by premier schools, Bhailal Amin & Sterling Hospitals, fine dining & private clubs.',
    image: '/ellemento/club-games.jpg',
    leftPct: 77.5,
    topPct: 51.0,
  },
];

/** Bespoke architectural residence names per floor (Burj Al Waha editorial style!) */
export const FLOOR_SIGNATURE_NAMES: Record<number, { name: string; view: string }> = {
  20: { name: 'The Crown Mansion', view: '360° Lake · Skyline' },
  19: { name: 'The Sovereign Sky Residence', view: '360° Lake · Skyline' },
  18: { name: 'The Horizon Mansion', view: 'Lakefront · West' },
  17: { name: 'The Upper Sky Garden', view: 'Lake · NW Garden' },
  16: { name: 'The Inverted Penthouse', view: 'Lake · NW Garden' },
  15: { name: 'The Terraced Duplex', view: 'Lake · Skyline' },
  14: { name: 'The Sky Diwan', view: 'Lake · NW Garden' },
  13: { name: 'The Grand Duplex', view: 'Lakefront · Park' },
  12: { name: 'The Lakefront Duplex', view: 'Lakefront · Park' },
  11: { name: 'The Pavilion Duplex', view: 'Lakefront · Park' },
  10: { name: 'The Atrium Penthouse', view: 'Lakefront · Park' },
  9: { name: 'The Veranda Duplex', view: 'Lakefront · Canopy' },
  8: { name: 'The Double-Height Residence', view: 'Lakefront · Canopy' },
  7: { name: 'The Canopy Suite', view: 'Lake · Tree Canopy' },
  6: { name: 'The Lakeview 4BHK', view: 'Lake · Tree Canopy' },
  5: { name: 'The Promenade Residence', view: 'Lake · Gardens' },
  4: { name: 'The Terrace 4BHK', view: 'Lake · Gardens' },
  3: { name: 'The Garden Residence', view: 'Podium · Lake' },
  2: { name: 'The Courtyard 4BHK', view: 'Podium · Gardens' },
  1: { name: 'The Sanctuary Suite', view: 'Private Greens' },
};

export interface EllementoUnitCard {
  id: EllementoUnitId;
  floors: string;
  floorNumbers: number[];
  title: string;
  sqft: string;
  badge: string;
  highlights: string;
  floorplanImg: string;
  bands: Record<CompletedAngleId, FloorBandRect>;
  dayFrontBand: FloorBandRect;
}

export const ELLEMENTO_UNITS: EllementoUnitCard[] = [
  {
    id: 'combined-mansion',
    floors: 'Floors 18 – 20',
    floorNumbers: [20, 19, 18],
    title: 'Combined Sky Mansion',
    sqft: '6,180 SQFT · 5BHK + Billiards',
    badge: 'One of Three',
    highlights: 'Full-width twin-wing · Billiards salon · 2 sky balconies',
    floorplanImg: '/ellemento-layouts/pro_layout_combined_6180.jpg',
    bands: {
      front: { topPct: 22.0, heightPct: 8.2, leftPct: 35.1, widthPct: 29.5 },
      lake: { topPct: 26.0, heightPct: 6.5, leftPct: 42.5, widthPct: 14.8 },
      east: { topPct: 16.5, heightPct: 9.0, leftPct: 39.8, widthPct: 19.6 },
      back: { topPct: 13.0, heightPct: 10.5, leftPct: 39.5, widthPct: 21.0 },
      west: { topPct: 13.0, heightPct: 11.0, leftPct: 43.2, widthPct: 13.6 },
    },
    dayFrontBand: { topPct: 32.8, heightPct: 5.4, leftPct: 42.8, widthPct: 12.2 },
  },
  {
    id: 'inverted-penthouse',
    floors: 'Floors 14 – 17',
    floorNumbers: [17, 16, 15, 14],
    title: 'Inverted Duplex Penthouse',
    sqft: '5,725 SQFT · 5BE2HK Duplex',
    badge: 'Sky Garden',
    highlights: 'Double-height NW Sky Garden · Lower entertainment · Upper kitchen',
    floorplanImg: '/ellemento-layouts/pro_layout_inverted_lower.jpg',
    bands: {
      front: { topPct: 30.2, heightPct: 14.3, leftPct: 35.1, widthPct: 29.5 },
      lake: { topPct: 32.5, heightPct: 9.5, leftPct: 42.5, widthPct: 14.8 },
      east: { topPct: 25.5, heightPct: 15.0, leftPct: 39.8, widthPct: 19.6 },
      back: { topPct: 23.5, heightPct: 15.0, leftPct: 39.5, widthPct: 21.0 },
      west: { topPct: 24.0, heightPct: 15.5, leftPct: 43.2, widthPct: 13.6 },
    },
    dayFrontBand: { topPct: 38.2, heightPct: 7.4, leftPct: 42.8, widthPct: 12.2 },
  },
  {
    id: 'regular-penthouse',
    floors: 'Floors 8 – 13',
    floorNumbers: [13, 12, 11, 10, 9, 8],
    title: 'Regular Duplex Penthouse',
    sqft: '5,015 SQFT · 5BE2HK Duplex',
    badge: '6K Tour',
    highlights: '13 6K 360° spaces · Double-height salon · 32-ft sky terrace',
    floorplanImg: '/ue5-panos/floorplan_3d_5bhk_lower.jpg',
    bands: {
      front: { topPct: 44.5, heightPct: 19.8, leftPct: 35.1, widthPct: 29.5 },
      lake: { topPct: 42.0, heightPct: 11.5, leftPct: 42.5, widthPct: 14.8 },
      east: { topPct: 40.5, heightPct: 18.0, leftPct: 39.8, widthPct: 19.6 },
      back: { topPct: 38.5, heightPct: 22.0, leftPct: 39.5, widthPct: 21.0 },
      west: { topPct: 39.5, heightPct: 22.0, leftPct: 43.2, widthPct: 13.6 },
    },
    dayFrontBand: { topPct: 45.6, heightPct: 8.6, leftPct: 42.8, widthPct: 12.2 },
  },
  {
    id: 'typical-4bhk',
    floors: 'Floors 1 – 7',
    floorNumbers: [7, 6, 5, 4, 3, 2, 1],
    title: 'Typical 4BHK Residence',
    sqft: '2,834 SQFT · Big Balcony',
    badge: '4B2HK',
    highlights: 'Formal living + family dining · 20-ft lake balcony · 4 suites',
    floorplanImg: '/ellemento-layouts/pro_layout_typical_4bhk.jpg',
    bands: {
      front: { topPct: 64.3, heightPct: 18.8, leftPct: 35.1, widthPct: 29.5 },
      lake: { topPct: 53.5, heightPct: 12.0, leftPct: 42.5, widthPct: 14.8 },
      east: { topPct: 58.5, heightPct: 18.5, leftPct: 39.8, widthPct: 19.6 },
      back: { topPct: 60.5, heightPct: 23.0, leftPct: 39.5, widthPct: 21.0 },
      west: { topPct: 61.5, heightPct: 23.0, leftPct: 43.2, widthPct: 13.6 },
    },
    dayFrontBand: { topPct: 54.2, heightPct: 8.2, leftPct: 42.8, widthPct: 12.2 },
  },
];

function getFloorBandRect(floorNumber: number, angle: CompletedAngleId): FloorBandRect {
  const unit =
    ELLEMENTO_UNITS.find((u) => u.floorNumbers.includes(floorNumber)) ?? ELLEMENTO_UNITS[2];
  const tierRect = unit.bands[angle];
  const idx = unit.floorNumbers.indexOf(floorNumber);
  const count = unit.floorNumbers.length;
  const h = tierRect.heightPct / count;
  return {
    topPct: tierRect.topPct + Math.max(0, idx) * h,
    heightPct: h,
    leftPct: tierRect.leftPct,
    widthPct: tierRect.widthPct,
  };
}

interface EllementoTowerShowcaseProps {
  onSelectUnit: (unitId: EllementoUnitId, floorNumber?: number) => void;
  onOpenFreeWalk?: () => void;
  onOpenSplatWalk: () => void;
  onOpenBooking: (floorNumber?: number) => void;
  onOpenConnectivityMap?: () => void;
  onOpenTowerSlice?: (floorNumber: number) => void;
  onOpenPresenterSync?: () => void;
  remoteConnected?: boolean;
  externalTimeHour?: number | null;
  externalFloorHighlight?: number | null;
  externalViewMode?: 'elevations' | 'site-video' | null;
  externalKioskLoop?: boolean;
}

export const EllementoTowerShowcase: React.FC<EllementoTowerShowcaseProps> = ({
  onSelectUnit,
  onOpenBooking,
  onOpenConnectivityMap,
  onOpenTowerSlice,
  onOpenPresenterSync,
  remoteConnected = false,
  externalTimeHour = null,
  externalFloorHighlight = null,
  externalViewMode = null,
  externalKioskLoop = false,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('elevations');
  const [completedAngle, setCompletedAngle] = useState<CompletedAngleId>('front');
  // Open in dramatic Golden Dusk (matching AURUM & Burj Al Waha mood!)
  const [timeHour, setTimeHour] = useState(18.0);
  const [kioskLoop, setKioskLoop] = useState(false);
  const [highlightFloors, setHighlightFloors] = useState(true);
  const [hoveredFloor, setHoveredFloor] = useState<number | null>(null);
  const [selectedFloorNum, setSelectedFloorNum] = useState<number>(11);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [flyingFloor, setFlyingFloor] = useState<IndividualFloorInfo | null>(null);
  const [showLandmarks, setShowLandmarks] = useState(false);
  const [activeWidePin, setActiveWidePin] = useState<WideMasterplanPin | null>(null);
  const [sharedCopied, setSharedCopied] = useState(false);
  const [soundOn, setSoundOn] = useState(() => luxurySound.isEnabled());
  const [curtainPhase, setCurtainPhase] = useState<'visible' | 'lifting' | 'gone'>(() =>
    hasPlayedOpeningCurtain ? 'gone' : 'visible'
  );
  const [introReady, setIntroReady] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const videoRef = useRef<HTMLVideoElement>(null);
  const heroTimelapseRef = useRef<HTMLVideoElement>(null);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [videoProgress, setVideoProgress] = useState(0);
  const draggingRef = useRef(false);

  // Sync incoming iPad / iPhone Remote Presenter commands live!
  useEffect(() => {
    if (typeof externalTimeHour === 'number') setTimeHour(externalTimeHour);
  }, [externalTimeHour]);

  useEffect(() => {
    if (typeof externalFloorHighlight === 'number') setSelectedFloorNum(externalFloorHighlight);
  }, [externalFloorHighlight]);

  useEffect(() => {
    if (externalViewMode) setViewMode(externalViewMode);
  }, [externalViewMode]);

  useEffect(() => {
    setKioskLoop(externalKioskLoop);
  }, [externalKioskLoop]);

  // Hands-free Kiosk Cinema Loop (smoothly cycles Morning -> Dusk -> Night on 85" Sales Gallery TV)
  useEffect(() => {
    if (!kioskLoop || viewMode !== 'elevations' || flyingFloor) return;
    let dir = 1;
    const id = window.setInterval(() => {
      setTimeHour((prev) => {
        let next = prev + dir * 0.08;
        if (next >= 22.2) {
          next = 22.2;
          dir = -1;
        } else if (next <= 9.5) {
          next = 9.5;
          dir = 1;
        }
        return Number(next.toFixed(2));
      });
    }, 80);
    return () => window.clearInterval(id);
  }, [kioskLoop, viewMode, flyingFloor]);

  // Continuous 60fps cinema time-lapse scrubbing: maps 8:00 AM -> 10:30 PM smoothly across 1.6s -> 9.7s!
  useEffect(() => {
    const vid = heroTimelapseRef.current;
    if (!vid || viewMode !== 'elevations' || completedAngle !== 'front') return;
    const norm = Math.max(0, Math.min(1, (timeHour - 8.0) / 14.5));
    const targetSec = 1.6 + norm * 8.1;
    let rafId = 0;
    const tick = () => {
      if (vid.readyState >= 2) {
        const diff = targetSec - vid.currentTime;
        if (Math.abs(diff) > 0.04) {
          vid.currentTime += diff * 0.16;
          rafId = requestAnimationFrame(tick);
        } else {
          vid.currentTime = targetSec;
        }
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [timeHour, viewMode, completedAngle]);
  const lastXRef = useRef(0);

  useEffect(() => {
    const t = window.setTimeout(() => setIntroReady(true), curtainPhase === 'gone' ? 60 : 950);
    if (curtainPhase !== 'gone') {
      const tLift = window.setTimeout(() => setCurtainPhase('lifting'), 1100);
      const tGone = window.setTimeout(() => {
        hasPlayedOpeningCurtain = true;
        setCurtainPhase('gone');
      }, 1950);
      return () => {
        window.clearTimeout(t);
        window.clearTimeout(tLift);
        window.clearTimeout(tGone);
      };
    }
    return () => window.clearTimeout(t);
  }, []);

  const isDay = timeHour < 16.0;
  const isNight = timeHour >= 19.8;
  const activeMood: 'day' | 'dusk' | 'night' = isDay ? 'day' : isNight ? 'night' : 'dusk';

  // 100% tripod-locked Day (lights OFF) -> Golden Dusk -> Night Lights
  const duskBlend = Math.max(0, Math.min(1, (timeHour - 14.5) / 3.2));
  const nightBlend = Math.max(0, Math.min(1, (timeHour - 18.2) / 2.4));

  const currentCompleted =
    COMPLETED_ANGLES.find((a) => a.id === completedAngle) ?? COMPLETED_ANGLES[0];
  const sideFilter = isDay
    ? 'brightness(1.16) saturate(0.95) contrast(0.98)'
    : isNight
    ? 'brightness(0.72) contrast(1.16) saturate(1.08)'
    : 'none';

  const displayFloorNum = hoveredFloor ?? selectedFloorNum;
  const activeFloorInfo = getFloorInfo(displayFloorNum);
  const activeUnitCard =
    ELLEMENTO_UNITS.find((u) => u.id === activeFloorInfo.unitId) ?? ELLEMENTO_UNITS[2];
  const activeSig = FLOOR_SIGNATURE_NAMES[displayFloorNum] ?? {
    name: activeFloorInfo.unitLabel,
    view: 'Sevasi Lakefront',
  };

  const triggerFlyIn = useCallback(
    (floorNumber: number) => {
      if (flyingFloor) return;
      const info = getFloorInfo(floorNumber);
      luxurySound.playEnterSwoosh();
      setSelectedFloorNum(floorNumber);
      setDrawerOpen(false);
      setFlyingFloor(info);

      // Pre-warm the exact entry 6K interior panorama while the drone dives!
      const entryPano =
        info.unitId === 'regular-penthouse'
          ? '/ue5-panos/d1_salon.jpg?v=plainglass6'
          : info.unitId === 'typical-4bhk'
          ? '/ellemento-units/t4_living.jpg?v=lkit4k'
          : info.unitId === 'inverted-penthouse'
          ? '/ellemento-units/inv_ent.jpg?v=raytraced4k'
          : '/ellemento-units/cmb_lounge.jpg?v=raytraced4k';
      const pre = new Image();
      pre.src = entryPano;

      // Refined AURUM-style subtle push-in + silky dark editorial crossfade (zero gimmicky digital zoom!)
      window.setTimeout(() => {
        onSelectUnit(info.unitId, info.floorNumber);
      }, 520);
    },
    [flyingFloor, onSelectUnit]
  );

  const flyRect = flyingFloor
    ? getFloorBandRect(flyingFloor.floorNumber, completedAngle)
    : null;
  const flyOriginX = flyRect ? flyRect.leftPct + flyRect.widthPct * 0.5 : 50;
  const flyOriginY = flyRect ? flyRect.topPct + flyRect.heightPct * 0.5 : 50;

  const activeBandRect = getFloorBandRect(displayFloorNum, completedAngle);

  const handleShareFloor = useCallback(async () => {
    luxurySound.haptic('medium');
    const url = new URL(window.location.href);
    url.searchParams.set('floor', String(activeFloorInfo.floorNumber));
    const shareUrl = url.toString();
    const title = `Raamah ELLEMENTO — Floor ${activeFloorInfo.floorNumber} (${activeSig.name})`;
    const text = `Explore Floor ${activeFloorInfo.floorNumber} · ${activeSig.name} (${activeFloorInfo.sqft}, ${activeFloorInfo.elevationMeters}m) at Raamah ELLEMENTO, Sevasi Lakefront:`;
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url: shareUrl });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      setSharedCopied(true);
      window.setTimeout(() => setSharedCopied(false), 2000);
    } catch {
      // User dismissed native share sheet
    }
  }, [activeFloorInfo, activeSig.name]);

  const toggleVideoPlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setVideoPlaying(true);
    } else {
      v.pause();
      setVideoPlaying(false);
    }
  };

  return (
    <div
      className="w-screen h-[100dvh] relative overflow-hidden bg-[#090a0d] select-none text-[#f5efe6]"
      onPointerDown={(e) => {
        if (viewMode !== 'site-video') return;
        if ((e.target as HTMLElement).closest('button, input')) return;
        draggingRef.current = true;
        lastXRef.current = e.clientX;
      }}
      onPointerMove={(e) => {
        if (viewMode === 'elevations' && !flyingFloor) {
          const nx = (e.clientX / window.innerWidth - 0.5) * 2;
          const ny = (e.clientY / window.innerHeight - 0.5) * 2;
          setParallax({ x: -nx * 9, y: -ny * 5 });
        }
        if (!draggingRef.current || viewMode !== 'site-video') return;
        const dx = e.clientX - lastXRef.current;
        lastXRef.current = e.clientX;
        const v = videoRef.current;
        if (v && v.duration) {
          v.pause();
          setVideoPlaying(false);
          const next = (v.currentTime + (dx / window.innerWidth) * v.duration) % v.duration;
          v.currentTime = next < 0 ? next + v.duration : next;
          setVideoProgress(v.currentTime / v.duration);
        }
      }}
      onPointerUp={() => {
        draggingRef.current = false;
      }}
      onPointerLeave={() => {
        draggingRef.current = false;
      }}
      onWheel={(e) => {
        if (viewMode !== 'elevations' || flyingFloor || drawerOpen) return;
        const delta = e.deltaY;
        if (Math.abs(delta) < 4) return;
        setSelectedFloorNum((prev) => {
          const next = Math.max(1, Math.min(20, prev + (delta < 0 ? 1 : -1)));
          if (next !== prev) {
            luxurySound.playScrollTick(next);
          }
          return next;
        });
      }}
    >
      {/* Main Viewport with Refined Editorial Camera Push-In & Subtle Parallax */}
      <div
        className={`absolute inset-0 will-change-transform ${
          flyingFloor
            ? 'transition-all duration-[560ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
            : introReady
            ? 'transition-transform duration-300 ease-out'
            : 'transition-transform duration-[1500ms] ease-[cubic-bezier(0.16,1,0.3,1)]'
        }`}
        style={{
          transformOrigin: flyingFloor ? `${flyOriginX}% ${flyOriginY}%` : '50% 50%',
          transform: flyingFloor
            ? 'scale(1.14)'
            : !introReady
            ? 'scale(1.08)'
            : viewMode === 'elevations'
            ? `translate3d(${parallax.x.toFixed(1)}px, ${parallax.y.toFixed(1)}px, 0) scale(1.025)`
            : 'scale(1)',
        }}
      >
        {viewMode === 'site-video' ? (
          <video
            key="site-drone-raw"
            ref={videoRef}
            src="/ellemento-drone/ellemento_drone_hero.mp4"
            poster="/ellemento-drone/drone_site_02.jpg"
            autoPlay
            loop
            muted
            playsInline
            onTimeUpdate={(e) => {
              const v = e.currentTarget;
              if (v.duration) setVideoProgress(v.currentTime / v.duration);
            }}
            className="w-full h-full object-cover object-center cursor-grab active:cursor-grabbing"
          />
        ) : (
          <div className="w-full h-full relative">
            {completedAngle === 'front' ? (
              <>
                <video
                  ref={heroTimelapseRef}
                  src="/ellemento-drone/ellemento_hero_timelapse.mp4"
                  poster="/ellemento-drone/hero_timelapse_poster.jpg"
                  muted
                  playsInline
                  preload="auto"
                  onLoadedData={(e) => {
                    const v = e.currentTarget;
                    v.pause();
                    v.currentTime = timeHour < 16.5 ? 2.5 : timeHour < 19.5 ? 5.8 : 9.6;
                  }}
                  className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
                />
                {/* Clean bottom text-legibility fade only (keeps tower & skyline 100% crisp and vivid!) */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: 'linear-gradient(to top, rgba(6,7,10,0.52) 0%, transparent 22%)',
                  }}
                />
              </>
            ) : (
              <img
                src={currentCompleted.src}
                alt={`Raamah ELLEMENTO — ${currentCompleted.label}`}
                draggable={false}
                style={{ filter: sideFilter }}
                className="w-full h-full object-cover object-center transition-all duration-500"
              />
            )}

            {/* Optional Sevasi Neighborhood Landmark Callouts (Close-Up View) */}
            {completedAngle === 'front' && showLandmarks && !flyingFloor && (
              <div className="absolute inset-0 pointer-events-none z-10">
                {HERO_LANDMARKS.map((lm) => (
                  <div
                    key={lm.id}
                    style={{ left: `${lm.leftPct}%`, top: `${lm.topPct}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1"
                  >
                    <div
                      className={`px-2.5 py-1 rounded-full backdrop-blur-md border shadow-xl whitespace-nowrap ${
                        lm.highlight
                          ? 'bg-[#12100d]/90 border-[#e6c47a]/75 text-[#f7e1b0]'
                          : 'bg-[#0e0c09]/80 border-white/20 text-[#f5efe6]'
                      }`}
                    >
                      <span className="text-[9px] font-bold tracking-[0.14em] uppercase">{lm.label}</span>
                      <span className="text-[8px] text-[#e6c47a] ml-1.5 font-medium">· {lm.sub}</span>
                    </div>
                    <span className="w-2 h-2 rounded-full bg-[#e6c47a] ring-4 ring-[#e6c47a]/30" />
                  </div>
                ))}
              </div>
            )}

            {/* Wide Aerial Masterplan — Interactive Location & Amenities Pins */}
            {completedAngle === 'lake' && !flyingFloor && (
              <div className="absolute inset-0 pointer-events-none z-30">
                {WIDE_MASTERPLAN_PINS.map((pin) => {
                  const isSel = activeWidePin?.id === pin.id;
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        luxurySound.playFloorTick(14);
                        setActiveWidePin(isSel ? null : pin);
                      }}
                      style={{ left: `${pin.leftPct}%`, top: `${pin.topPct}%` }}
                      className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 cursor-pointer transition-transform duration-200 ${
                        isSel ? 'scale-110 z-40' : 'hover:scale-105 z-30'
                      }`}
                    >
                      <div
                        className={`px-3 py-1 rounded-full backdrop-blur-xl border shadow-2xl whitespace-nowrap flex items-center gap-1.5 transition-all ${
                          isSel
                            ? 'bg-white text-[#141210] border-white shadow-[0_0_24px_rgba(255,255,255,0.65)]'
                            : pin.highlight
                            ? 'bg-[#100f0d]/88 border-[#e6c47a]/75 text-[#f7e1b0] hover:bg-white hover:text-[#141210]'
                            : 'bg-[#0e0d0b]/82 border-white/25 text-white/95 hover:border-[#e6c47a]'
                        }`}
                      >
                        <span className="text-[8px] font-bold tracking-[0.16em] uppercase opacity-75">
                          {pin.category}
                        </span>
                        <span className="text-[10px] font-semibold tracking-wide">{pin.label}</span>
                      </div>
                      <span
                        className={`w-2.5 h-2.5 rounded-full border ${
                          isSel
                            ? 'bg-white border-[#e6c47a] ring-4 ring-white/45'
                            : 'bg-[#e6c47a] border-white/80 ring-4 ring-[#e6c47a]/30'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            )}

            {/* 20 Individual 1-Floor Glowing Bands Directly On The Tower Façade */}
            <div className="absolute inset-0 pointer-events-none">
              {ALL_20_FLOORS.map((floor) => {
                const rect = getFloorBandRect(floor.floorNumber, completedAngle);
                const isActive = highlightFloors && displayFloorNum === floor.floorNumber;
                return (
                  <button
                    key={floor.floorNumber}
                    type="button"
                    onClick={() => triggerFlyIn(floor.floorNumber)}
                    onMouseEnter={() => {
                      if (hoveredFloor !== floor.floorNumber) {
                        luxurySound.playFloorTick(floor.floorNumber);
                      }
                      setHoveredFloor(floor.floorNumber);
                      setSelectedFloorNum(floor.floorNumber);
                    }}
                    onMouseLeave={() => setHoveredFloor(null)}
                    style={{
                      top: `${rect.topPct}%`,
                      height: `${rect.heightPct}%`,
                      left: `${rect.leftPct}%`,
                      width: `${rect.widthPct}%`,
                    }}
                    className={`absolute pointer-events-auto transition-all duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-r from-white/20 via-[#fff5dc]/45 to-white/20 border-y border-white/95 shadow-[0_0_28px_rgba(255,244,214,0.75)] z-20'
                        : 'bg-transparent border-y border-transparent hover:bg-white/15 z-10'
                    }`}
                    title={`Enter Floor ${floor.floorNumber} · ${FLOOR_SIGNATURE_NAMES[floor.floorNumber]?.name ?? floor.unitLabel}`}
                  />
                );
              })}

              {/* Delicate Architectural Leader Line + Clickable Floor Tag beside the Tower */}
              {highlightFloors && !flyingFloor && !drawerOpen && (
                <div
                  style={{
                    top: `${activeBandRect.topPct + activeBandRect.heightPct * 0.5}%`,
                    left: `${activeBandRect.leftPct + activeBandRect.widthPct}%`,
                  }}
                  className="hidden md:flex absolute -translate-y-1/2 items-center z-30 transition-all duration-200 ease-out"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-[#fff1c9] shadow-[0_0_12px_#f2d590] pointer-events-none" />
                  <div className="w-10 lg:w-16 h-px bg-gradient-to-r from-[#fff1c9]/90 to-[#e6c47a]/35 pointer-events-none" />
                  <button
                    type="button"
                    onClick={() => triggerFlyIn(activeFloorInfo.floorNumber)}
                    className="group pointer-events-auto flex items-center gap-3 px-3.5 py-2 rounded-2xl bg-[#0c0b09]/76 hover:bg-[#16130e]/92 border border-white/15 hover:border-[#e6c47a]/65 backdrop-blur-2xl shadow-[0_14px_40px_rgba(0,0,0,0.65)] cursor-pointer transition-all text-left"
                  >
                    <span className="font-serif-editorial text-2xl font-light text-[#f7e1b0] leading-none tabular-nums">
                      {String(activeFloorInfo.floorNumber).padStart(2, '0')}
                    </span>
                    <div className="w-px h-7 bg-white/15" />
                    <div className="leading-tight">
                      <div className="text-[11px] font-medium text-white tracking-wide whitespace-nowrap">
                        {activeSig.name}
                      </div>
                      <div className="text-[9px] uppercase tracking-[0.16em] text-[#e6c47a]/90 whitespace-nowrap mt-0.5">
                        {activeFloorInfo.sqft} · {activeFloorInfo.elevationMeters}m
                      </div>
                    </div>
                    <span className="ml-1 w-6 h-6 rounded-full bg-white/10 group-hover:bg-[#e6c47a] text-[#f7e1b0] group-hover:text-[#14110c] flex items-center justify-center transition-colors">
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 1.5-Second Cinematic Opening Curtain Reveal (Plays once on initial arrival!) */}
      {curtainPhase !== 'gone' && (
        <div
          className={`fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[#080706] transition-all duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            curtainPhase === 'lifting' ? '-translate-y-full opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
          }`}
        >
          <p className="text-[10px] font-semibold tracking-[0.38em] uppercase text-[#e6c47a] mb-3">
            Sevasi Lakefront · Vadodara
          </p>
          <h1 className="font-serif-editorial text-4xl sm:text-6xl font-light tracking-[0.22em] uppercase text-white">
            ELLEMENTO
          </h1>
          <div className="w-28 h-px bg-gradient-to-r from-transparent via-[#e6c47a] to-transparent my-4" />
          <p className="text-[10px] tracking-[0.28em] uppercase text-[#cfc3ae]/75">
            Raamah Lifespace · 20-Storey Sky Residences
          </p>
        </div>
      )}

      {/* Single Silky Editorial Obsidian Dissolve Veil */}
      <div
        className={`fixed inset-0 z-50 pointer-events-none flex items-center justify-center bg-[#0b0a08] transition-opacity duration-[420ms] ease-in-out ${
          flyingFloor ? 'opacity-100 delay-[90ms]' : 'opacity-0'
        }`}
      >
        {flyingFloor && (
          <div className="text-center px-8 py-5">
            <p className="text-[10px] font-semibold tracking-[0.32em] uppercase text-[#e6c47a]">
              Floor {String(flyingFloor.floorNumber).padStart(2, '0')} · {flyingFloor.elevationMeters}m
            </p>
            <h2 className="font-serif-editorial text-4xl font-light text-white mt-1.5 tracking-tight">
              {FLOOR_SIGNATURE_NAMES[flyingFloor.floorNumber]?.name ?? flyingFloor.unitLabel}
            </h2>
            <p className="text-xs tracking-[0.2em] uppercase text-[#cfc3ae]/80 mt-2">
              {flyingFloor.sqft}
            </p>
          </div>
        )}
      </div>

      {/* Editorial Atmospheric Vignettes (lightweight so 95% of tower architecture shines) */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#08090c]/55 via-transparent to-[#08090c]/40 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#08090c]/80 via-transparent to-[#08090c]/30 pointer-events-none" />

      {/* Bandra-Heights Style Centered Floating Frosted Pill Navbar */}
      <div
        className={`absolute top-4 left-4 right-4 z-30 flex items-center justify-between gap-2 pointer-events-none transition-opacity duration-300 ${
          flyingFloor ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {/* Top-Left: iOS-Style Highlight Floors Toggle Pill */}
        <div className="pointer-events-auto flex items-center gap-2">
          {viewMode === 'elevations' && (
            <button
              type="button"
              onClick={() => {
                luxurySound.playFloorTick(selectedFloorNum);
                setHighlightFloors((v) => !v);
              }}
              className="flex items-center gap-2.5 pl-3.5 pr-2 py-1.5 rounded-full bg-[#0d0c0a]/72 hover:bg-[#161410]/90 border border-white/15 backdrop-blur-2xl shadow-xl cursor-pointer transition-all"
              title="Toggle interactive floor highlight & spec card"
            >
              <span className="text-[10.5px] font-medium text-white/92 tracking-wide whitespace-nowrap">
                Highlight floors
              </span>
              <span
                className={`relative w-8 h-4.5 rounded-full transition-colors duration-200 ${
                  highlightFloors ? 'bg-[#d98456]' : 'bg-white/25'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full bg-white shadow transition-transform duration-200 ${
                    highlightFloors ? 'translate-x-3.5' : 'translate-x-0'
                  }`}
                />
              </span>
            </button>
          )}
        </div>

        {/* Center: Iconic Floating White-Frosted Brand Pill Navbar */}
        <nav className="pointer-events-auto hidden md:flex items-center gap-1 px-2 py-1.5 rounded-full bg-white/92 text-[#141210] shadow-[0_14px_44px_rgba(0,0,0,0.45)] backdrop-blur-2xl border border-white/70">
          <button
            type="button"
            onClick={() => {
              setViewMode('elevations');
              setCompletedAngle('front');
              setActiveWidePin(null);
            }}
            className={`px-3 py-1 rounded-full text-[11px] font-medium tracking-wide cursor-pointer transition-colors ${
              viewMode === 'elevations' && completedAngle === 'front'
                ? 'bg-[#141210]/10 text-[#141210] font-semibold'
                : 'text-[#5b554c] hover:text-[#141210]'
            }`}
          >
            Tower
          </button>
          <button
            type="button"
            onClick={() => {
              luxurySound.playFloorTick(15);
              setViewMode('elevations');
              setCompletedAngle('lake');
              setActiveWidePin(WIDE_MASTERPLAN_PINS[0]);
            }}
            className={`px-3 py-1 rounded-full text-[11px] font-medium tracking-wide cursor-pointer transition-colors whitespace-nowrap ${
              viewMode === 'elevations' && completedAngle === 'lake'
                ? 'bg-[#141210]/10 text-[#141210] font-semibold'
                : 'text-[#5b554c] hover:text-[#141210]'
            }`}
            title="Wide Aerial View — See Location, Sevasi Lake & Amenities around the Tower"
          >
            Wide Aerial
          </button>
          {onOpenTowerSlice && (
            <button
              type="button"
              onClick={() => onOpenTowerSlice(activeFloorInfo.floorNumber)}
              className="px-3 py-1 rounded-full text-[11px] font-medium tracking-wide text-[#5b554c] hover:text-[#141210] cursor-pointer transition-colors whitespace-nowrap"
              title="3D Cutaway Tower Slice & Podium Masterplan"
            >
              3D Slice
            </button>
          )}
          <button
            type="button"
            onClick={() => setDrawerOpen((o) => !o)}
            className={`px-3 py-1 rounded-full text-[11px] font-medium tracking-wide cursor-pointer transition-colors ${
              drawerOpen ? 'text-[#a36b2c] font-semibold' : 'text-[#5b554c] hover:text-[#141210]'
            }`}
          >
            Floors
          </button>

          {/* Center Brand Emblem */}
          <div className="flex flex-col items-center px-5 border-x border-black/10 mx-1 leading-none">
            <span className="font-serif-editorial text-[13px] font-semibold tracking-[0.26em] uppercase text-[#141210]">
              ELLEMENTO
            </span>
            <span className="text-[7.5px] tracking-[0.24em] uppercase text-[#8a6b3d] mt-0.5">
              Sevasi · Vadodara
            </span>
          </div>

          {onOpenConnectivityMap && (
            <button
              type="button"
              onClick={onOpenConnectivityMap}
              className="px-3 py-1 rounded-full text-[11px] font-medium tracking-wide text-[#5b554c] hover:text-[#141210] cursor-pointer transition-colors whitespace-nowrap"
            >
              Radar Map
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setViewMode(viewMode === 'site-video' ? 'elevations' : 'site-video');
              setVideoPlaying(true);
            }}
            className={`px-3 py-1 rounded-full text-[11px] font-medium tracking-wide cursor-pointer transition-colors ${
              viewMode === 'site-video' ? 'text-[#a36b2c] font-semibold' : 'text-[#5b554c] hover:text-[#141210]'
            }`}
          >
            Film
          </button>
          <button
            type="button"
            onClick={() => triggerFlyIn(activeFloorInfo.floorNumber)}
            className="ml-1 px-4 py-1.5 rounded-full bg-[#141210] hover:bg-[#2a251f] text-white text-[10.5px] font-semibold tracking-wide cursor-pointer transition-colors whitespace-nowrap"
          >
            Explore homes
          </button>
        </nav>

        {/* Top-Right Compact Utility Pills (TV Sync · Sound · Private Viewing) */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          {onOpenPresenterSync && (
            <button
              type="button"
              onClick={onOpenPresenterSync}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-full border text-[10px] font-semibold tracking-[0.12em] uppercase cursor-pointer backdrop-blur-2xl transition-all ${
                remoteConnected
                  ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                  : 'bg-[#0d0c0a]/72 border-white/15 text-white/90 hover:border-[#e6c47a]/60'
              }`}
              title="Pair iPhone / iPad to control this screen live"
            >
              {remoteConnected ? (
                <Radio className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
              ) : (
                <Tv className="w-3.5 h-3.5 text-[#e6c47a]" />
              )}
              {remoteConnected ? 'Live' : 'TV Sync'}
            </button>
          )}

          <button
            type="button"
            onClick={() => setSoundOn(luxurySound.toggle())}
            className={`p-2 rounded-full border backdrop-blur-2xl cursor-pointer transition-all ${
              soundOn
                ? 'bg-[#e6c47a]/20 border-[#e6c47a] text-[#f2d590]'
                : 'bg-[#0d0c0a]/72 border-white/15 text-white/80 hover:text-white'
            }`}
            title={soundOn ? 'Mute Soundscape' : 'Enable Soundscape'}
            aria-label="Toggle Sound"
          >
            {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => onOpenBooking(activeFloorInfo.floorNumber)}
            className="px-3.5 py-2 rounded-full bg-[#0d0c0a]/75 hover:bg-white text-white hover:text-[#141210] border border-white/18 text-[10px] font-semibold tracking-[0.14em] uppercase cursor-pointer backdrop-blur-2xl transition-all whitespace-nowrap"
          >
            Inquire
          </button>
        </div>
      </div>

      {/* Bandra-Heights Style Floating Left 2×2 Dark-Glass Unit Spec Card */}
      {viewMode === 'elevations' && highlightFloors && !flyingFloor && (
        <div className="hidden lg:flex flex-col absolute left-6 top-20 z-25 w-[278px] rounded-2xl bg-[#101012]/78 border border-white/14 backdrop-blur-2xl shadow-[0_24px_64px_rgba(0,0,0,0.65)] p-5 text-white transition-all duration-300">
          {/* Header: Giant Serif Floor + Stepper */}
          <div className="flex items-start justify-between gap-2 pb-3.5 border-b border-white/10">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-serif-editorial text-4xl font-light text-white leading-none tabular-nums">
                  {String(activeFloorInfo.floorNumber).padStart(2, '0')}
                </span>
                <span className="text-[10px] font-medium tracking-[0.18em] uppercase text-white/55">
                  Tower A
                </span>
              </div>
              <div className="font-serif-editorial italic text-sm text-[#f2d590] mt-1 truncate max-w-[185px]">
                {activeSig.name}
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => {
                  const next = Math.min(20, activeFloorInfo.floorNumber + 1);
                  luxurySound.playFloorTick(next);
                  setSelectedFloorNum(next);
                }}
                disabled={activeFloorInfo.floorNumber >= 20}
                className="w-6 h-6 rounded-full bg-white/10 hover:bg-white hover:text-[#141210] disabled:opacity-25 flex items-center justify-center cursor-pointer transition-colors"
                aria-label="Higher Floor"
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const prev = Math.max(1, activeFloorInfo.floorNumber - 1);
                  luxurySound.playFloorTick(prev);
                  setSelectedFloorNum(prev);
                }}
                disabled={activeFloorInfo.floorNumber <= 1}
                className="w-6 h-6 rounded-full bg-white/10 hover:bg-white hover:text-[#141210] disabled:opacity-25 flex items-center justify-center cursor-pointer transition-colors"
                aria-label="Lower Floor"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 2×2 Architectural Spec Grid */}
          <div className="grid grid-cols-2 gap-y-3.5 gap-x-3 py-3.5 border-b border-white/10">
            <div>
              <div className="text-sm font-semibold text-white leading-tight">
                {activeFloorInfo.unitId === 'typical-4bhk'
                  ? '4 BHK'
                  : activeFloorInfo.unitId === 'combined-mansion'
                  ? '5 BHK Sky'
                  : '5BE2HK'}
              </div>
              <div className="text-[9.5px] text-white/50 mt-0.5">Home type</div>
            </div>
            <div>
              <div className="text-sm font-semibold text-white leading-tight tabular-nums">
                Level {activeFloorInfo.floorNumber}
              </div>
              <div className="text-[9.5px] text-white/50 mt-0.5">of 20 storeys</div>
            </div>
            <div>
              <div className="text-sm font-semibold text-white leading-tight">
                {activeFloorInfo.sqft.split('·')[0].trim()}
              </div>
              <div className="text-[9.5px] text-white/50 mt-0.5">Residence area</div>
            </div>
            <div>
              <div className="text-sm font-semibold text-white leading-tight">
                {activeFloorInfo.unitId === 'typical-4bhk' ? '3.4 m' : '6.7 m'}
              </div>
              <div className="text-[9.5px] text-white/50 mt-0.5">
                {activeFloorInfo.unitId === 'typical-4bhk' ? 'Floor to floor' : 'Double-height'}
              </div>
            </div>
          </div>

          {/* Metadata Rows */}
          <div className="py-3 space-y-1.5 text-[11px]">
            <div className="flex items-center justify-between">
              <span className="text-white/50">Floor level</span>
              <span className="font-medium text-white tabular-nums">+{activeFloorInfo.elevationMeters}.0 m</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/50">Outlook</span>
              <span className="font-medium text-[#f2d590]">{activeSig.view}</span>
            </div>
          </div>

          {/* Full-Width Crisp White CTA + Share */}
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => triggerFlyIn(activeFloorInfo.floorNumber)}
              className="group flex-1 py-2.5 px-4 rounded-full bg-white hover:bg-[#f2d590] text-[#141210] text-[11px] font-semibold tracking-wide flex items-center justify-center gap-2 cursor-pointer shadow-lg transition-all"
            >
              <span>Open this floor</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
            <button
              type="button"
              onClick={handleShareFloor}
              className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/12 text-white cursor-pointer transition-colors"
              title={`Share Floor ${activeFloorInfo.floorNumber}`}
              aria-label="Share Floor"
            >
              {sharedCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Compact Angle Switcher Chips */}
          <div className="flex flex-wrap gap-1 mt-3 pt-3 border-t border-white/10">
            {COMPLETED_ANGLES.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setCompletedAngle(a.id)}
                className={`px-2 py-0.5 rounded-full text-[8.5px] font-semibold tracking-[0.12em] uppercase cursor-pointer border transition-all ${
                  completedAngle === a.id
                    ? 'bg-white text-[#141210] border-white'
                    : 'bg-white/[0.04] border-white/10 text-white/65 hover:text-white'
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Bandra-Heights Bottom-Left Editorial Time Mood Overlay */}
      {viewMode === 'elevations' && !flyingFloor && (
        <div className="hidden md:block fixed bottom-6 left-6 z-20 pointer-events-none drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]">
          <div className="text-[9px] font-semibold tracking-[0.28em] uppercase text-white/70">
            Sevasi, Vadodara
          </div>
          <div className="font-serif-editorial text-4xl font-light text-white leading-none mt-1">
            {activeMood === 'day' ? 'Morning light' : activeMood === 'dusk' ? 'Golden hour' : 'Twilight glow'}
          </div>
        </div>
      )}

      {/* Wide Aerial Active Location / Amenity Preview Card (Bottom-Right) */}
      {viewMode === 'elevations' && completedAngle === 'lake' && activeWidePin && !flyingFloor && !drawerOpen && (
        <div className="fixed bottom-20 md:bottom-6 right-5 z-35 w-[min(310px,90vw)] rounded-2xl bg-[#101012]/88 border border-white/15 backdrop-blur-2xl shadow-[0_24px_64px_rgba(0,0,0,0.75)] overflow-hidden text-white">
          <div className="relative h-32 w-full">
            <img
              src={activeWidePin.image}
              alt={activeWidePin.label}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#101012] via-transparent to-black/30" />
            <span className="absolute top-2.5 left-3 px-2.5 py-0.5 rounded-full bg-[#101012]/80 border border-[#e6c47a]/50 text-[8.5px] font-bold tracking-[0.18em] uppercase text-[#f2d590]">
              {activeWidePin.category} · {activeWidePin.tag}
            </span>
            <button
              type="button"
              onClick={() => setActiveWidePin(null)}
              className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 hover:bg-white hover:text-[#141210] text-white flex items-center justify-center cursor-pointer transition-colors"
              aria-label="Close pin detail"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="p-3.5 pt-2">
            <h4 className="font-serif-editorial text-lg font-light text-white leading-tight">
              {activeWidePin.label}
            </h4>
            <p className="text-[11px] text-white/70 leading-relaxed mt-1">
              {activeWidePin.description}
            </p>
            <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  setCompletedAngle('front');
                  setActiveWidePin(null);
                }}
                className="text-[10px] font-semibold tracking-[0.12em] uppercase text-[#f2d590] hover:text-white cursor-pointer"
              >
                ← Close-Up Tower
              </button>
              {onOpenConnectivityMap && (
                <button
                  type="button"
                  onClick={onOpenConnectivityMap}
                  className="px-3 py-1 rounded-full bg-white text-[#141210] text-[9.5px] font-bold tracking-[0.12em] uppercase cursor-pointer"
                >
                  Full Radar Map
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bandra-Heights Bottom-Center Warm-Amber → Twilight-Blue Gradient Sun Scrubber */}
      {viewMode === 'elevations' && completedAngle === 'front' && !flyingFloor && (() => {
        const pct = Math.max(0, Math.min(100, ((timeHour - 8.0) / 14.5) * 100));
        const hrs = Math.floor(timeHour);
        const mins = Math.round((timeHour - hrs) * 60);
        const ampm = hrs >= 12 ? 'PM' : 'AM';
        const h12 = hrs % 12 === 0 ? 12 : hrs % 12;
        const formattedTime = `${h12}:${String(mins).padStart(2, '0')} ${ampm}`;
        return (
          <div className="hidden md:flex fixed bottom-6 left-1/2 -translate-x-1/2 z-30 items-center gap-3 px-4 py-2.5 rounded-full bg-[#0d0c0a]/72 border border-white/14 backdrop-blur-2xl shadow-[0_18px_50px_rgba(0,0,0,0.65)]">
            <button
              type="button"
              onClick={() => setKioskLoop((v) => !v)}
              className={`w-7 h-7 rounded-full flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
                kioskLoop
                  ? 'bg-white text-[#141210]'
                  : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
              title={kioskLoop ? 'Pause Auto Sun-Cycle' : 'Auto Sun-Cycle (Kiosk Mode)'}
              aria-label="Toggle Auto Sun Cycle"
            >
              {kioskLoop ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            </button>

            <div className="relative w-56 lg:w-72 h-6 flex items-center">
              {/* Floating Crisp White Live Time Pill right above thumb */}
              <div
                style={{ left: `${pct}%` }}
                className="absolute -top-7 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-white text-[#141210] text-[10px] font-semibold tracking-wide tabular-nums shadow-lg whitespace-nowrap pointer-events-none transition-[left] duration-75"
              >
                {formattedTime}
              </div>

              {/* Warm-Amber to Twilight-Blue Gradient Track */}
              <div className="w-full h-1.5 rounded-full bg-gradient-to-r from-[#f8d082] via-[#e48652] to-[#3c5a99] shadow-inner pointer-events-none" />

              {/* Glowing Circular Thumb */}
              <div
                style={{ left: `${pct}%` }}
                className="absolute -translate-x-1/2 w-4 h-4 rounded-full bg-white border-2 border-[#e48652] shadow-[0_0_14px_rgba(255,255,255,0.9)] pointer-events-none transition-[left] duration-75"
              />

              {/* Invisible Native Range Input for buttery touch & mouse dragging */}
              <input
                type="range"
                min={8.0}
                max={22.5}
                step={0.05}
                value={timeHour}
                onChange={(e) => {
                  setKioskLoop(false);
                  setTimeHour(parseFloat(e.target.value));
                }}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                aria-label="Scrub Tower Time of Day"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowLandmarks((v) => !v)}
              className={`px-2.5 py-1 rounded-full text-[9.5px] font-semibold tracking-[0.12em] uppercase cursor-pointer transition-colors ${
                showLandmarks ? 'bg-white text-[#141210]' : 'bg-white/10 text-white/80 hover:text-white'
              }`}
              title="Toggle Landmark Pins"
            >
              <MapPin className="w-3 h-3 inline mr-1" />
              Pins
            </button>
          </div>
        );
      })()}

      {/* Mobile Bottom Spec Bar + Quick Day/Dusk/Night */}
      {viewMode === 'site-video' ? (
        <div
          className={`absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 px-4 py-2 rounded-full bg-[#0e0c09]/90 border border-[#e6c47a]/40 backdrop-blur-xl transition-opacity duration-300 ${
            flyingFloor ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <button
            type="button"
            onClick={toggleVideoPlay}
            className="p-1.5 rounded-full bg-[#c8a45d] text-[#14110c] cursor-pointer"
          >
            {videoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <span className="text-[10px] font-bold tracking-[0.14em] uppercase text-[#e6c47a] whitespace-nowrap">
            Drag Screen or Scrub Real DJI Site Flight
          </span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.003}
            value={videoProgress}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              setVideoProgress(val);
              if (videoRef.current && videoRef.current.duration) {
                videoRef.current.pause();
                setVideoPlaying(false);
                videoRef.current.currentTime = val * videoRef.current.duration;
              }
            }}
            className="w-36 accent-[#c8a45d] cursor-pointer"
          />
        </div>
      ) : (
        <>
          {/* Mobile Day · Dusk · Night + Close-Up / Wide Aerial Pill */}
          {!flyingFloor && (
            <div className="flex md:hidden fixed bottom-[88px] left-1/2 -translate-x-1/2 z-30 items-center gap-1 p-1 rounded-full bg-[#0b0a08]/85 border border-white/15 backdrop-blur-2xl shadow-xl">
              <button
                type="button"
                onClick={() => {
                  const nextAngle = completedAngle === 'lake' ? 'front' : 'lake';
                  setCompletedAngle(nextAngle);
                  setActiveWidePin(nextAngle === 'lake' ? WIDE_MASTERPLAN_PINS[0] : null);
                }}
                className={`px-2.5 py-1.5 rounded-full text-[10px] font-semibold cursor-pointer whitespace-nowrap ${
                  completedAngle === 'lake' ? 'bg-[#e6c47a] text-[#14110c]' : 'text-[#f2d590]'
                }`}
              >
                {completedAngle === 'lake' ? 'Close-Up' : 'Wide View'}
              </button>
              <div className="w-px h-3.5 bg-white/15" />
              <button
                type="button"
                onClick={() => setTimeHour(12.0)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[10px] font-semibold cursor-pointer ${
                  activeMood === 'day' ? 'bg-white text-[#14110c]' : 'text-white/80'
                }`}
              >
                <Sun className="w-3 h-3" />
                Day
              </button>
              <button
                type="button"
                onClick={() => setTimeHour(18.0)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[10px] font-semibold cursor-pointer ${
                  activeMood === 'dusk' ? 'bg-white text-[#14110c]' : 'text-white/80'
                }`}
              >
                <Sunset className="w-3 h-3" />
                Dusk
              </button>
              <button
                type="button"
                onClick={() => setTimeHour(22.0)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[10px] font-semibold cursor-pointer ${
                  activeMood === 'night' ? 'bg-white text-[#14110c]' : 'text-white/80'
                }`}
              >
                <Moon className="w-3 h-3" />
                Night
              </button>
            </div>
          )}

          {/* Mobile Compact Floor Bar */}
          <div
            className={`flex md:hidden absolute bottom-4 left-1/2 -translate-x-1/2 z-30 w-[94vw] rounded-2xl bg-[#0d0c0a]/82 border border-white/14 backdrop-blur-2xl shadow-2xl px-4 py-2.5 items-center justify-between gap-3 transition-opacity duration-300 ${
              flyingFloor ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
          >
            <div className="flex items-baseline gap-2.5 min-w-0">
              <span className="font-serif-editorial text-2xl font-light text-[#f2d590] leading-none tabular-nums">
                {String(activeFloorInfo.floorNumber).padStart(2, '0')}
              </span>
              <div className="min-w-0">
                <div className="font-serif-editorial italic text-sm text-white truncate">
                  {activeSig.name}
                </div>
                <div className="text-[9px] tracking-[0.14em] uppercase text-white/65 truncate">
                  {activeFloorInfo.sqft}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => triggerFlyIn(activeFloorInfo.floorNumber)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#141210] text-[10px] font-bold tracking-[0.16em] uppercase shrink-0"
            >
              Open
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </>
      )}

      {/* Sleek Right-Edge Pull Tab */}
      {!drawerOpen && !flyingFloor && (
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-30 group flex items-center gap-1.5 pl-3 pr-2.5 py-4 rounded-l-2xl bg-[#0b0a08]/80 hover:bg-[#1a150f]/95 border-y border-l border-[#e6c47a]/35 hover:border-[#e6c47a] backdrop-blur-xl shadow-[-8px_0_28px_rgba(0,0,0,0.55)] cursor-pointer transition-all"
          title="Open 20-Floor Residences Selector"
        >
          <ChevronLeft className="w-4 h-4 text-[#e6c47a] group-hover:-translate-x-0.5 transition-transform" />
          <span
            className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#f5efe6] group-hover:text-[#e6c47a]"
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
          >
            20 Floors · Select
          </span>
        </button>
      )}

      {/* Luxury Collapsible Slide-Over 20-Floor Residences Drawer */}
      <aside
        className={`fixed top-0 right-0 bottom-0 z-40 w-[405px] max-w-[92vw] bg-[#0b0a08]/95 backdrop-blur-2xl border-l border-[#e6c47a]/25 shadow-[-24px_0_64px_rgba(0,0,0,0.8)] flex flex-col transition-transform duration-300 ease-out ${
          drawerOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'
        }`}
      >
        <div className="px-6 pt-6 pb-4 border-b border-white/10 flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold tracking-[0.26em] uppercase text-[#e6c47a] mb-1">
              20 Storeys · Individual Floor Selection
            </p>
            <h2 className="font-serif-editorial text-2xl font-light text-white tracking-tight">
              The Residences
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-[#e4dac8] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
            aria-label="Close Residences Drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div
          className="flex-1 overflow-y-auto divide-y divide-white/10"
          onScroll={() => luxurySound.playScrollTick(displayFloorNum)}
        >
          {ELLEMENTO_UNITS.map((unit) => {
            const isTierHovered = unit.floorNumbers.includes(displayFloorNum);
            return (
              <div
                key={unit.id}
                className={`relative px-6 py-4 transition-colors duration-200 ${
                  isTierHovered ? 'bg-[#e6c47a]/10' : 'hover:bg-white/[0.03]'
                }`}
              >
                <div
                  className={`absolute left-0 top-0 bottom-0 w-[3px] transition-opacity duration-200 ${
                    isTierHovered ? 'bg-[#e6c47a] opacity-100' : 'bg-transparent opacity-0'
                  }`}
                />
                <div className="flex items-center gap-3.5">
                  <img
                    src={unit.floorplanImg}
                    alt={unit.title}
                    className="w-[80px] h-[58px] rounded-xl object-cover border border-white/15 shrink-0 bg-[#1a1713]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span className="text-[10px] font-bold tracking-[0.18em] uppercase text-[#e6c47a]">
                        {unit.floors}
                      </span>
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-white/10 text-[#d8ccb8] tracking-wider uppercase">
                        {unit.badge}
                      </span>
                    </div>
                    <div className="text-[14px] font-semibold text-white truncate">{unit.title}</div>
                    <div className="text-[11px] text-[#d4c8b4] font-medium mt-0.5">{unit.sqft}</div>
                  </div>
                </div>

                <div className="mt-3">
                  <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.16em] text-[#a79c89] mb-1.5">
                    <span className="flex items-center gap-1">
                      <Layers className="w-3 h-3 text-[#e6c47a]" />
                      Pick Your Exact Floor
                    </span>
                    <span>Tap to Enter →</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {unit.floorNumbers.map((fNum) => {
                      const active = displayFloorNum === fNum;
                      const fMeta = getFloorInfo(fNum);
                      const dotColor =
                        fMeta.status === 'reserved'
                          ? 'bg-white/30'
                          : fMeta.status === 'limited'
                          ? 'bg-amber-400'
                          : 'bg-emerald-400';
                      return (
                        <button
                          key={fNum}
                          type="button"
                          onMouseEnter={() => {
                            setHoveredFloor(fNum);
                            setSelectedFloorNum(fNum);
                          }}
                          onMouseLeave={() => setHoveredFloor(null)}
                          onClick={() => triggerFlyIn(fNum)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-[0.08em] uppercase tabular-nums cursor-pointer transition-all border ${
                            active
                              ? 'bg-[#c8a45d] text-[#14110c] border-[#f2d590] shadow-[0_0_14px_rgba(200,164,93,0.45)]'
                              : 'bg-white/5 hover:bg-[#e6c47a]/20 text-[#e4dac8] hover:text-[#f7e1b0] border-white/10 hover:border-[#e6c47a]/60'
                          }`}
                          title={`Floor ${fNum} · ${fMeta.status === 'reserved' ? 'Reserved' : fMeta.status === 'limited' ? 'On Hold / Limited' : 'Available'}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-[#14110c]' : dotColor}`}
                          />
                          Floor {fNum}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-5 border-t border-white/10 bg-black/30">
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              onOpenBooking(activeFloorInfo.floorNumber);
            }}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#d4b068] to-[#c29b4d] hover:from-[#e2c27e] hover:to-[#d1ab5d] text-[#14110c] text-[11px] font-bold tracking-[0.18em] uppercase cursor-pointer shadow-[0_6px_24px_rgba(200,164,93,0.28)] transition-all"
          >
            Schedule Private Viewing
          </button>
        </div>
      </aside>
    </div>
  );
};
