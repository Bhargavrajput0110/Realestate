import React, { Suspense, lazy, startTransition, useCallback, useEffect, useRef, useState } from 'react';
import { getStopsForFloor, RESIDENCE_FLOORS, ResidenceFloor } from './data/residences';
import { TimeOfDay, WeatherMode } from './data/atmosphere';
import { FlooringFinish, WoodFinish } from './data/finishesAndUnits';
import { RenderCategory } from './data/ellementoGallery';
import { HeroSection } from './components/HeroSection';
import type { ViewerMode } from './three/ApartmentScene';

const loadApartmentScene = () =>
  import('./three/ApartmentScene').then((m) => ({ default: m.ApartmentScene }));
const ApartmentScene = lazy(loadApartmentScene);
const TourHUD = lazy(() => import('./components/TourHUD').then((m) => ({ default: m.TourHUD })));
const RealRendersShowcase = lazy(() =>
  import('./components/RealRendersShowcase').then((m) => ({ default: m.RealRendersShowcase }))
);
const ProjectInfoModal = lazy(() =>
  import('./components/ProjectInfoModal').then((m) => ({ default: m.ProjectInfoModal }))
);
const LocationMapModal = lazy(() =>
  import('./components/LocationMapModal').then((m) => ({ default: m.LocationMapModal }))
);
const RenderLightbox = lazy(() =>
  import('./components/RenderLightbox').then((m) => ({ default: m.RenderLightbox }))
);
const BookingModal = lazy(() =>
  import('./components/BookingModal').then((m) => ({ default: m.BookingModal }))
);
const Ue5PanoramaViewer = lazy(() =>
  import('./components/Ue5PanoramaViewer').then((m) => ({ default: m.Ue5PanoramaViewer }))
);
const GaussianSplatWalk = lazy(() =>
  import('./components/GaussianSplatWalk').then((m) => ({ default: m.GaussianSplatWalk }))
);
const EllementoTowerShowcase = lazy(() =>
  import('./components/EllementoTowerShowcase').then((m) => ({ default: m.EllementoTowerShowcase }))
);
const UnitPanoramaTour = lazy(() =>
  import('./components/UnitPanoramaTour').then((m) => ({ default: m.UnitPanoramaTour }))
);
const SevasiConnectivityMapModal = lazy(() =>
  import('./components/SevasiConnectivityMapModal').then((m) => ({
    default: m.SevasiConnectivityMapModal,
  }))
);
const PresenterPairingModal = lazy(() =>
  import('./components/PresenterPairingModal').then((m) => ({
    default: m.PresenterPairingModal,
  }))
);
const PresenterRemoteView = lazy(() =>
  import('./components/PresenterRemoteView').then((m) => ({
    default: m.PresenterRemoteView,
  }))
);
const TowerSlice3DModal = lazy(() =>
  import('./components/TowerSlice3DModal').then((m) => ({
    default: m.TowerSlice3DModal,
  }))
);

import {
  getOrCreateSessionCode,
  PresenterSyncChannel,
} from './utils/presenterSync';

import type { EllementoUnitId } from './components/EllementoTowerShowcase';
import {
  getDefaultFloorForUnit,
  getFloorInfo,
  TowerElevatorRail,
} from './components/TowerElevatorRail';

type AppStage = 'tower-hub' | 'unit-tour' | 'hero' | 'viewer' | 'gallery' | 'ue5-tour' | 'splat-walk';

export function App() {
  // Launch directly into the Unified 360° 20-Storey 3D Tower + All 4 Residences Hub
  const [selectedFloor, setSelectedFloor] = useState<ResidenceFloor>(RESIDENCE_FLOORS[0]);
  const [stage, setStage] = useState<AppStage>('tower-hub');
  const [activeUnitId, setActiveUnitId] = useState<Exclude<EllementoUnitId, 'regular-penthouse'>>('typical-4bhk');
  const [activeFloorNumber, setActiveFloorNumber] = useState<number>(11);
  const [elevatorRide, setElevatorRide] = useState<{
    direction: 'up' | 'down';
    short: string;
    label: string;
    elevation: string;
  } | null>(null);
  const [galleryCategory, setGalleryCategory] = useState<RenderCategory>('all');
  const [isZooming, setIsZooming] = useState(false);
  const [viewerMode, setViewerMode] = useState<ViewerMode>('dollhouse');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('noon');
  const [weather, setWeather] = useState<WeatherMode>('clear');
  const [flooringFinish, setFlooringFinish] = useState<FlooringFinish>('travertine');
  const [woodFinish, setWoodFinish] = useState<WoodFinish>('natural-oak');
  const [activeStopIndex, setActiveStopIndex] = useState(0);
  const [duplexLevel, setDuplexLevel] = useState<'lower' | 'upper'>('lower');
  const floorStops = getStopsForFloor(selectedFloor);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [dossierOpen, setDossierOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [connectivityOpen, setConnectivityOpen] = useState(false);
  const [towerSliceOpen, setTowerSliceOpen] = useState(false);
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [remoteConnected, setRemoteConnected] = useState(false);
  const [remoteTimeHour, setRemoteTimeHour] = useState<number | null>(null);
  const [remoteFloorHighlight, setRemoteFloorHighlight] = useState<number | null>(null);
  const [remoteViewMode, setRemoteViewMode] = useState<'elevations' | 'site-video' | null>(null);
  const [remoteKioskLoop, setRemoteKioskLoop] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);

  const remoteSessionParam =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('remote')
      : null;
  const [presenterSessionCode] = useState<string>(() => getOrCreateSessionCode());
  const [inspectedRender, setInspectedRender] = useState<{
    src: string;
    title: string;
    subtitle?: string;
  } | null>(null);
  const [isPointerLocked, setIsPointerLocked] = useState(false);
  const [fpvTeleportTarget, setFpvTeleportTarget] = useState<{
    pos: [number, number, number];
    target: [number, number, number];
    seq: number;
  } | null>(null);

  const [cameraState, setCameraState] = useState<{ x: number; z: number; angleDeg: number }>();
  const lastCamUpdateRef = useRef(0);
  const mobileMoveRef = useRef({ forward: 0, right: 0 });

  const handleCameraUpdate = useCallback((x: number, z: number, angleDeg: number) => {
    const now = performance.now();
    if (now - lastCamUpdateRef.current > 120) {
      lastCamUpdateRef.current = now;
      setCameraState({ x, z, angleDeg });
    }
  }, []);

  // Sync stage navigation with browser history + support direct ?floor=1..20 deep-links!
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('dev') === 'splat') {
      setStage('splat-walk');
      window.history.replaceState({ stage: 'splat-walk', unitId: 'typical-4bhk' }, '');
      return;
    }
    const floorParam = parseInt(params.get('floor') ?? '', 10);
    if (!Number.isNaN(floorParam) && floorParam >= 1 && floorParam <= 20) {
      const info = getFloorInfo(floorParam);
      setActiveFloorNumber(info.floorNumber);
      const nextStage: AppStage = info.unitId === 'regular-penthouse' ? 'ue5-tour' : 'unit-tour';
      if (info.unitId !== 'regular-penthouse') {
        setActiveUnitId(info.unitId);
      }
      setStage(nextStage);
      window.history.replaceState({ stage: nextStage, unitId: info.unitId }, '');
    } else {
      window.history.replaceState({ stage: 'tower-hub', unitId: 'typical-4bhk' }, '');
    }
    const onPopState = (e: PopStateEvent) => {
      const st = e.state as { stage?: AppStage; unitId?: Exclude<EllementoUnitId, 'regular-penthouse'> } | null;
      if (st?.stage) {
        setStage(st.stage);
        if (st.unitId) setActiveUnitId(st.unitId);
      } else {
        setStage('tower-hub');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateStage = useCallback(
    (nextStage: AppStage, unitId?: Exclude<EllementoUnitId, 'regular-penthouse'>) => {
      if (unitId) setActiveUnitId(unitId);
      setStage(nextStage);
      window.history.pushState({ stage: nextStage, unitId: unitId ?? activeUnitId }, '');
    },
    [activeUnitId]
  );

  const handleSelectBuildingUnit = useCallback(
    (unitId: EllementoUnitId, floorNumber?: number) => {
      const targetFloorNum = floorNumber ?? getDefaultFloorForUnit(unitId);
      const targetInfo = getFloorInfo(targetFloorNum);

      // Sync selectedFloor so BookingModal always reflects the exact residence being toured
      const matchFloor =
        unitId === 'typical-4bhk'
          ? RESIDENCE_FLOORS.find((f) => !f.isDuplex) ?? RESIDENCE_FLOORS[0]
          : unitId === 'regular-penthouse'
          ? RESIDENCE_FLOORS.find((f) => f.isDuplex && f.planType !== 'inverted-duplex') ?? RESIDENCE_FLOORS[0]
          : RESIDENCE_FLOORS[RESIDENCE_FLOORS.length - 1] ?? RESIDENCE_FLOORS[0];
      if (matchFloor) setSelectedFloor(matchFloor);

      // Smooth vertical elevator shaft transition whenever moving to ANY different floor (even same layout!)
      const isInsideResidence = stage === 'unit-tour' || stage === 'ue5-tour';
      if (isInsideResidence && targetFloorNum !== activeFloorNumber) {
        const direction: 'up' | 'down' = targetFloorNum > activeFloorNumber ? 'up' : 'down';
        setElevatorRide({
          direction,
          short: `Floor ${targetInfo.floorNumber}`,
          label: targetInfo.unitLabel,
          elevation: `${targetInfo.elevationMeters}m`,
        });
        window.setTimeout(() => {
          setActiveFloorNumber(targetFloorNum);
          if (unitId === 'regular-penthouse') {
            navigateStage('ue5-tour');
          } else {
            navigateStage('unit-tour', unitId);
          }
          window.setTimeout(() => setElevatorRide(null), 320);
        }, 260);
        return;
      }

      setActiveFloorNumber(targetFloorNum);
      if (unitId === 'regular-penthouse') {
        navigateStage('ue5-tour');
      } else {
        navigateStage('unit-tour', unitId);
      }
    },
    [navigateStage, stage, activeFloorNumber]
  );

  const handleOpenFreeWalk3D = useCallback(
    (unitId?: EllementoUnitId) => {
      const targetId =
        unitId ?? (stage === 'ue5-tour' ? 'regular-penthouse' : activeUnitId);
      if (targetId !== 'regular-penthouse') {
        setActiveUnitId(targetId);
      }
      const matchFloor =
        targetId === 'typical-4bhk'
          ? RESIDENCE_FLOORS.find((f) => !f.isDuplex) ?? RESIDENCE_FLOORS[0]
          : targetId === 'regular-penthouse'
          ? RESIDENCE_FLOORS.find((f) => f.isDuplex && f.planType !== 'inverted-duplex') ?? RESIDENCE_FLOORS[1] ?? RESIDENCE_FLOORS[0]
          : targetId === 'inverted-penthouse'
          ? RESIDENCE_FLOORS.find((f) => f.planType === 'inverted-duplex') ?? RESIDENCE_FLOORS[RESIDENCE_FLOORS.length - 1]
          : RESIDENCE_FLOORS[RESIDENCE_FLOORS.length - 1] ?? RESIDENCE_FLOORS[0];
      if (matchFloor) setSelectedFloor(matchFloor);
      setViewerMode('fpv');
      setActiveStopIndex(0);
      setDuplexLevel('lower');
      setIsAutoPlaying(false);
      navigateStage('viewer');
    },
    [stage, activeUnitId, navigateStage]
  );

  const handleOpen3DTower = useCallback(() => {
    setIsAutoPlaying(false);
    setViewerMode('tower');
    setStage('viewer');
  }, []);

  const handleEnterResidence = useCallback((floor: ResidenceFloor) => {
    setSelectedFloor(floor);
    setIsZooming(true);
    setTimeout(() => {
      setStage('viewer');
      setViewerMode('dollhouse');
      setActiveStopIndex(0);
      setIsAutoPlaying(false);
      setIsZooming(false);
    }, 1050);
  }, []);

  const handleEnterFreeWalk = useCallback((floor: ResidenceFloor) => {
    setSelectedFloor(floor);
    setIsZooming(true);
    setTimeout(() => {
      setStage('viewer');
      setViewerMode('fpv');
      setActiveStopIndex(0);
      setIsAutoPlaying(false);
      setIsZooming(false);
    }, 950);
  }, []);

  const handleOpenGallery = useCallback((category: RenderCategory = 'all') => {
    setIsAutoPlaying(false);
    setGalleryCategory(category);
    setStage('gallery');
  }, []);

  const handleInspectRealRender = useCallback((src: string, title: string, subtitle?: string) => {
    setInspectedRender({ src, title, subtitle });
  }, []);

  const handleSelectStop = useCallback((index: number) => {
    startTransition(() => {
      setActiveStopIndex(index);
      setViewerMode('walkthrough');
    });
  }, []);

  useEffect(() => {
    if (!isAutoPlaying || stage !== 'viewer') return;

    if (viewerMode === 'dollhouse') {
      const startTimer = setTimeout(() => {
        setViewerMode('walkthrough');
        setActiveStopIndex(0);
      }, 900);
      return () => clearTimeout(startTimer);
    }

    const interval = setInterval(() => {
      setActiveStopIndex((prev) => {
        if (prev >= floorStops.length - 1) {
          setViewerMode('dollhouse');
          setIsAutoPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 5200);

    return () => clearInterval(interval);
  }, [isAutoPlaying, stage, viewerMode, floorStops.length]);

  useEffect(() => {
    if (stage !== 'viewer' || bookingOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (viewerMode === 'fpv') {
        if (e.key === 'Escape' && !isPointerLocked) {
          setViewerMode('dollhouse');
        }
        return;
      }

      if (e.key === 'ArrowRight') {
        startTransition(() => {
          setIsAutoPlaying(false);
          setViewerMode('walkthrough');
          setActiveStopIndex((prev) => (prev + 1) % floorStops.length);
        });
      } else if (e.key === 'ArrowLeft') {
        startTransition(() => {
          setIsAutoPlaying(false);
          setViewerMode('walkthrough');
          setActiveStopIndex((prev) => (prev - 1 + floorStops.length) % floorStops.length);
        });
      } else if (e.key === 'Escape') {
        startTransition(() => {
          setIsAutoPlaying(false);
          if (viewerMode === 'walkthrough') {
            setViewerMode('dollhouse');
          } else {
            setStage('hero');
          }
        });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, viewerMode, bookingOpen, isPointerLocked]);

  // Listen for Live iPhone / iPad Remote Presenter Commands on this Display (TV / Laptop)
  useEffect(() => {
    if (remoteSessionParam) return;
    const ch = new PresenterSyncChannel(presenterSessionCode);
    const unsub = ch.onCommand((cmd) => {
      setRemoteConnected(true);
      if (cmd.type === 'ping') {
        setSyncModalOpen(false);
        return;
      }
      if (cmd.type === 'set-stage') {
        if (cmd.stage === 'map') {
          setBookingOpen(false);
          setConnectivityOpen(true);
        } else if (cmd.stage === 'booking') {
          setConnectivityOpen(false);
          setBookingOpen(true);
        } else if (cmd.stage === 'site-video') {
          setConnectivityOpen(false);
          setBookingOpen(false);
          setRemoteViewMode('site-video');
          navigateStage('tower-hub');
        } else {
          setConnectivityOpen(false);
          setBookingOpen(false);
          setRemoteViewMode('elevations');
          navigateStage('tower-hub');
        }
      } else if (cmd.type === 'set-time-hour') {
        setConnectivityOpen(false);
        setRemoteViewMode('elevations');
        setRemoteTimeHour(cmd.hour);
      } else if (cmd.type === 'highlight-floor') {
        setConnectivityOpen(false);
        setRemoteViewMode('elevations');
        setRemoteFloorHighlight(cmd.floorNumber);
        setActiveFloorNumber(cmd.floorNumber);
      } else if (cmd.type === 'enter-floor') {
        setConnectivityOpen(false);
        setBookingOpen(false);
        const info = getFloorInfo(cmd.floorNumber);
        handleSelectBuildingUnit(info.unitId, info.floorNumber);
      } else if (cmd.type === 'toggle-kiosk-loop') {
        setRemoteKioskLoop(cmd.enabled);
      }
    });
    return () => {
      unsub();
      ch.close();
    };
  }, [remoteSessionParam, presenterSessionCode, navigateStage, handleSelectBuildingUnit]);

  // If opened via QR Code (?remote=XXXX), render the instant iPad/iPhone Executive Remote Deck!
  if (remoteSessionParam) {
    return (
      <Suspense fallback={<div className="w-screen h-screen bg-[#080706]" />}>
        <PresenterRemoteView sessionCode={remoteSessionParam} />
      </Suspense>
    );
  }

  return (
    <main className="w-screen h-screen overflow-hidden relative bg-[#0b0c10]">
      {/* Stacked Tower Vertical Elevator Shaft Transition Overlay */}
      {elevatorRide && (
        <div className="fixed inset-0 z-[70] pointer-events-none flex items-center justify-center bg-[#0b0a08]/80 backdrop-blur-md transition-all duration-300">
          <div className="flex flex-col items-center gap-2 px-8 py-5 rounded-3xl bg-[#12100d]/95 border border-[#e6c47a]/55 shadow-[0_0_50px_rgba(230,196,122,0.22)]">
            <span className="text-[10px] font-bold tracking-[0.28em] uppercase text-[#e6c47a]">
              {elevatorRide.direction === 'up' ? '▲ Ascending Private Elevator' : '▼ Descending Private Elevator'}
            </span>
            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-semibold text-white tracking-tight">
                {elevatorRide.short} · {elevatorRide.label}
              </span>
              <span className="text-xs font-bold text-[#e6c47a] tabular-nums">
                {elevatorRide.elevation}
              </span>
            </div>
            <span className="text-[10px] tracking-[0.16em] uppercase text-[#cfc3ae]/80">
              Adjusting Sevasi Lakefront Elevation View
            </span>
          </div>
        </div>
      )}
      {stage === 'tower-hub' ? (
        <Suspense fallback={<div className="w-full h-full bg-[#101216]" />}>
          <EllementoTowerShowcase
            onSelectUnit={handleSelectBuildingUnit}
            onOpenFreeWalk={() => handleOpenFreeWalk3D('regular-penthouse')}
            onOpenSplatWalk={() => navigateStage('splat-walk')}
            onOpenBooking={(fNum) => {
              if (typeof fNum === 'number') setActiveFloorNumber(fNum);
              setBookingOpen(true);
            }}
            onOpenConnectivityMap={() => setConnectivityOpen(true)}
            onOpenTowerSlice={(fNum) => {
              setActiveFloorNumber(fNum);
              setTowerSliceOpen(true);
            }}
            onOpenPresenterSync={() => setSyncModalOpen(true)}
            remoteConnected={remoteConnected}
            externalTimeHour={remoteTimeHour}
            externalFloorHighlight={remoteFloorHighlight}
            externalViewMode={remoteViewMode}
            externalKioskLoop={remoteKioskLoop}
          />
        </Suspense>
      ) : stage === 'unit-tour' ? (
        <Suspense
          fallback={
            <div className="w-full h-full flex items-center justify-center bg-[#0e0c0a] text-[#e6c47a] text-xs tracking-[0.2em] uppercase">
              Loading 4K Residence Tour…
            </div>
          }
        >
          <UnitPanoramaTour
            unitId={activeUnitId}
            floorNumber={activeFloorNumber}
            onBackToTower={() => navigateStage('tower-hub')}
            onSwitchUnit={handleSelectBuildingUnit}
            onOpenFreeWalk={() => handleOpenFreeWalk3D(activeUnitId)}
            onOpenBooking={() => setBookingOpen(true)}
          />
        </Suspense>
      ) : stage === 'hero' ? (
        <HeroSection
          selectedFloor={selectedFloor}
          onSelectFloor={setSelectedFloor}
          onEnterResidence={handleEnterResidence}
          onEnterFreeWalk={handleEnterFreeWalk}
          onOpenUe5Tour={() => setStage('ue5-tour')}
          onOpen3DTower={handleOpen3DTower}
          onOpenGallery={handleOpenGallery}
          onOpenDossier={() => setDossierOpen(true)}
          onOpenLocation={() => setLocationOpen(true)}
          onOpenBooking={() => setBookingOpen(true)}
          isZooming={isZooming}
        />
      ) : stage === 'splat-walk' ? (
        <Suspense fallback={<div className="w-full h-full bg-[#0e0c0a]" />}>
          <GaussianSplatWalk onBack={() => setStage('ue5-tour')} />
        </Suspense>
      ) : stage === 'ue5-tour' ? (
        <Suspense fallback={<div className="w-full h-full bg-[#0e0c0a]" />}>
          <Ue5PanoramaViewer
            floorNumber={activeFloorNumber}
            onBack={() => navigateStage('tower-hub')}
            onOpenSplatWalk={() => navigateStage('splat-walk')}
            onSwitchUnit={handleSelectBuildingUnit}
            onOpenBooking={() => setBookingOpen(true)}
          />
        </Suspense>
      ) : stage === 'gallery' ? (
        <Suspense fallback={<div className="w-full h-full bg-[#0b0c10]" />}>
          <RealRendersShowcase
            floor={selectedFloor}
            initialCategory={galleryCategory}
            onBackToHero={() => setStage('hero')}
            onSwitchTo3D={(mode) => {
              setViewerMode(mode);
              setStage('viewer');
            }}
            onOpenBooking={() => setBookingOpen(true)}
          />
        </Suspense>
      ) : (
        <div className="w-full h-full relative">
          {/* Stacked 20-Storey Tower Elevator Rail inside Free Walk 3D so all 4 houses feel stacked! */}
          {viewerMode === 'fpv' && (
            <TowerElevatorRail
              currentUnitId={
                selectedFloor.planType === 'inverted-duplex'
                  ? 'inverted-penthouse'
                  : selectedFloor.isDuplex
                  ? 'regular-penthouse'
                  : selectedFloor.id.includes('combined') || selectedFloor.id.includes('mansion')
                  ? 'combined-mansion'
                  : 'typical-4bhk'
              }
              onSwitchUnit={(uId) => handleOpenFreeWalk3D(uId)}
            />
          )}
          <Suspense
            fallback={
              <div className="w-full h-full flex items-center justify-center bg-[#efece6] text-[#1d1915]">
                <div className="flex flex-col items-center gap-2.5 px-6 py-5 rounded-2xl bg-white/85 border border-[#d6c9b4]/60 shadow-lg">
                  <span className="text-[10px] font-semibold tracking-[0.26em] uppercase text-[#a47c3e]">
                    Raamah Ellemento · 3D
                  </span>
                  <span className="text-xs tracking-[0.14em] uppercase text-[#5b5246]">
                    Opening 3D Experience…
                  </span>
                </div>
              </div>
            }
          >
            <ApartmentScene
              floor={selectedFloor}
              mode={viewerMode}
              timeOfDay={timeOfDay}
              weather={weather}
              flooringFinish={flooringFinish}
              woodFinish={woodFinish}
              activeStopIndex={activeStopIndex}
              duplexLevel={duplexLevel}
              onDuplexLevelChange={setDuplexLevel}
              onSelectFloor={(f) => startTransition(() => setSelectedFloor(f))}
              onEnterFromTower={(f) => {
                startTransition(() => {
                  setSelectedFloor(f);
                  setDuplexLevel('lower');
                  setActiveStopIndex(0);
                  setViewerMode('dollhouse');
                });
              }}
              onSelectStop={handleSelectStop}
              onCameraUpdate={handleCameraUpdate}
              onPointerLockChange={setIsPointerLocked}
              fpvTeleportTarget={fpvTeleportTarget}
              mobileMoveRef={mobileMoveRef}
              onInspectRealRender={handleInspectRealRender}
            />
            <TourHUD
              floor={selectedFloor}
              onSelectFloor={(f) => {
                startTransition(() => {
                  setSelectedFloor(f);
                  setDuplexLevel('lower');
                  setActiveStopIndex(0);
                });
              }}
              mode={viewerMode}
              onChangeMode={(m) => {
                if (m === 'tower') {
                  setIsAutoPlaying(false);
                  navigateStage('tower-hub');
                  return;
                }
                startTransition(() => {
                  setIsAutoPlaying(false);
                  setViewerMode(m);
                });
              }}
              timeOfDay={timeOfDay}
              onChangeTimeOfDay={(t) => startTransition(() => setTimeOfDay(t))}
              weather={weather}
              onChangeWeather={(w) => startTransition(() => setWeather(w))}
              flooringFinish={flooringFinish}
              onChangeFlooringFinish={(f) => startTransition(() => setFlooringFinish(f))}
              woodFinish={woodFinish}
              onChangeWoodFinish={(w) => startTransition(() => setWoodFinish(w))}
              activeStopIndex={activeStopIndex}
              duplexLevel={duplexLevel}
              onChangeDuplexLevel={setDuplexLevel}
              onSelectStop={(idx) => {
                setIsAutoPlaying(false);
                handleSelectStop(idx);
              }}
              isAutoPlaying={isAutoPlaying}
              onToggleAutoPlay={() => setIsAutoPlaying((v) => !v)}
              onBackToHero={() => {
                setIsAutoPlaying(false);
                navigateStage('tower-hub');
              }}
              onOpenBooking={() => setBookingOpen(true)}
              onInspectRealRender={(src, title, subtitle) =>
                setInspectedRender({ src, title, subtitle })
              }
              cameraState={cameraState}
              isPointerLocked={isPointerLocked}
              mobileMoveRef={mobileMoveRef}
              onMinimapTeleport={(idx) => {
                const stop = floorStops[idx];
                if (!stop) return;
                setActiveStopIndex(idx);
                setDuplexLevel(stop.cameraPos[1] > 3.0 ? 'upper' : 'lower');
                setFpvTeleportTarget({
                  pos: stop.cameraPos,
                  target: stop.cameraTarget,
                  seq: Date.now(),
                });
              }}
            />
          </Suspense>
        </div>
      )}

      <Suspense fallback={null}>
        {inspectedRender && (
          <RenderLightbox
            render={inspectedRender}
            floor={selectedFloor}
            onClose={() => setInspectedRender(null)}
            onOpenBooking={() => setBookingOpen(true)}
          />
        )}

        {locationOpen && (
          <LocationMapModal
            open={locationOpen}
            onClose={() => setLocationOpen(false)}
            onOpenBooking={() => setBookingOpen(true)}
          />
        )}

        {connectivityOpen && (
          <SevasiConnectivityMapModal
            open={connectivityOpen}
            onClose={() => setConnectivityOpen(false)}
            onOpenBooking={() => setBookingOpen(true)}
          />
        )}

        {towerSliceOpen && (
          <TowerSlice3DModal
            open={towerSliceOpen}
            initialFloor={activeFloorNumber}
            onClose={() => setTowerSliceOpen(false)}
            onEnterFloor={(uId, fNum) => handleSelectBuildingUnit(uId, fNum)}
          />
        )}

        {syncModalOpen && (
          <PresenterPairingModal
            open={syncModalOpen}
            sessionCode={presenterSessionCode}
            remoteConnected={remoteConnected}
            onClose={() => setSyncModalOpen(false)}
          />
        )}

        {dossierOpen && (
          <ProjectInfoModal
            open={dossierOpen}
            onClose={() => setDossierOpen(false)}
            onOpenBooking={() => setBookingOpen(true)}
          />
        )}

        {bookingOpen && (
          <BookingModal
            open={bookingOpen}
            floor={selectedFloor}
            floorNumber={activeFloorNumber}
            onClose={() => setBookingOpen(false)}
          />
        )}
      </Suspense>
    </main>
  );
}

export default App;
