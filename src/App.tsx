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

type AppStage = 'hero' | 'viewer' | 'gallery' | 'ue5-tour';

export function App() {
  // Launch directly into the Floor 14-15 Inverted Penthouse 4K Tour (zero Three.js!)
  const [selectedFloor, setSelectedFloor] = useState<ResidenceFloor>(RESIDENCE_FLOORS[0]);
  const [stage, setStage] = useState<AppStage>('ue5-tour');
  const [galleryCategory, setGalleryCategory] = useState<RenderCategory>('all');
  const [isZooming, setIsZooming] = useState(false);
  const [viewerMode, setViewerMode] = useState<ViewerMode>('dollhouse');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('sunset');
  const [weather, setWeather] = useState<WeatherMode>('clear');
  const [flooringFinish, setFlooringFinish] = useState<FlooringFinish>('travertine');
  const [woodFinish, setWoodFinish] = useState<WoodFinish>('natural-oak');
  const [activeStopIndex, setActiveStopIndex] = useState(0);
  const [duplexLevel, setDuplexLevel] = useState<'lower' | 'upper'>('lower');
  const floorStops = getStopsForFloor(selectedFloor);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [dossierOpen, setDossierOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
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

  return (
    <main className="w-screen h-screen overflow-hidden relative bg-[#0b0c10]">
      {stage === 'hero' ? (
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
      ) : stage === 'ue5-tour' ? (
        <Suspense fallback={<div className="w-full h-full bg-[#0e0c0a]" />}>
          <Ue5PanoramaViewer
            onBack={() => setStage('hero')}
            onSwitchTo3D={() => {
              const duplexFloor = RESIDENCE_FLOORS.find((f) => f.isDuplex) ?? selectedFloor;
              setSelectedFloor(duplexFloor);
              const firstStop = getStopsForFloor(duplexFloor)[0];
              setActiveStopIndex(0);
              setViewerMode('fpv');
              setStage('viewer');
              if (firstStop) {
                setFpvTeleportTarget({
                  pos: firstStop.cameraPos,
                  target: firstStop.cameraTarget,
                  seq: Date.now(),
                });
              }
            }}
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
              setStage('hero');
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
            onClose={() => setBookingOpen(false)}
          />
        )}
      </Suspense>
    </main>
  );
}

export default App;
