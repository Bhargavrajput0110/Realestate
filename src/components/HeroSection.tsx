import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  ArrowRight,
  Building2,
  ChevronDown,
  ChevronUp,
  Compass,
  FileText,
  Film,
  Footprints,
  Layers,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { RESIDENCE_FLOORS, ResidenceFloor } from '../data/residences';
import { RenderCategory } from '../data/ellementoGallery';
import { FLOOR_UNIT_INVENTORY, UnitCode } from '../data/finishesAndUnits';

const HeroTowerCanvas = lazy(() =>
  import('../three/HeroTowerCanvas').then((m) => ({ default: m.HeroTowerCanvas }))
);

interface HeroSectionProps {
  selectedFloor: ResidenceFloor;
  onSelectFloor: (floor: ResidenceFloor) => void;
  onEnterResidence: (floor: ResidenceFloor) => void;
  onEnterFreeWalk: (floor: ResidenceFloor) => void;
  onOpen3DTower: () => void;
  onOpenGallery: (category?: RenderCategory) => void;
  onOpenDossier: () => void;
  onOpenLocation: () => void;
  onOpenBooking: () => void;
  isZooming: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  selectedFloor,
  onSelectFloor,
  onEnterResidence,
  onEnterFreeWalk,
  onOpen3DTower,
  onOpenGallery,
  onOpenDossier,
  onOpenLocation,
  onOpenBooking,
  isZooming,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [heroView, setHeroView] = useState<'tower-film' | 'interior-film' | '3d' | 'elevation'>('tower-film');
  const [is3DReady, setIs3DReady] = useState(false);
  const [selectedUnitCode, setSelectedUnitCode] = useState<UnitCode>('A');

  const units = FLOOR_UNIT_INVENTORY[selectedFloor.id] ?? FLOOR_UNIT_INVENTORY['level-05'];
  const activeUnit = units.find((u) => u.code === selectedUnitCode) ?? units[0];

  const activeIndex = RESIDENCE_FLOORS.findIndex((f) => f.id === selectedFloor.id);

  const stepFloor = (delta: number) => {
    const next = Math.min(RESIDENCE_FLOORS.length - 1, Math.max(0, activeIndex + delta));
    onSelectFloor(RESIDENCE_FLOORS[next]);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isZooming) return;
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        stepFloor(1);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        stepFloor(-1);
      } else if (e.key === 'Enter') {
        onEnterResidence(selectedFloor);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, isZooming, selectedFloor]);

  const zoomOriginY = `${selectedFloor.bandTopPct + selectedFloor.bandHeightPct / 2}%`;

  return (
    <div className="relative w-full h-full overflow-y-auto lg:overflow-hidden bg-[#0b0c10] select-none">
      {/* Full-bleed Live Interactive 3D ELLEMENTO Tower (default) OR Real Photo Elevation / Lakefront */}
      <div
        className="fixed lg:absolute inset-0 transition-transform duration-[1150ms] ease-[cubic-bezier(0.76,0,0.24,1)]"
        style={{
          transformOrigin: `50% ${zoomOriginY}`,
          transform: isZooming ? 'scale(4.2)' : 'scale(1.0)',
        }}
      >
        {heroView === 'tower-film' || heroView === 'interior-film' ? (
          <div className="relative w-full h-full bg-[#0b0c10]">
            <video
              key={heroView}
              src={
                heroView === 'tower-film'
                  ? '/videos/omni-tower-hero.mp4'
                  : '/videos/omni-4bhk-walkthrough.mp4'
              }
              poster={
                heroView === 'tower-film'
                  ? '/ellemento/tower-front-web.jpg'
                  : '/ellemento/living-dining.jpg'
              }
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              className="w-full h-full object-cover"
            />
            {/* Editorial gradient vignettes for crisp typography */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#0a0c12]/80 via-[#0a0c12]/10 to-[#0a0c12]/74 pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0c12]/82 via-transparent to-[#0a0c12]/42 pointer-events-none" />
          </div>
        ) : heroView === '3d' ? (
          <div className="relative w-full h-full bg-gradient-to-b from-[#2c435c] via-[#5e7a96] to-[#1a222b]">
            {/* Instant zero-latency poster backdrop while the live 3D Tower initializes */}
            <img
              src="/ellemento/tower-front-web.jpg"
              alt="ELLEMENTO Lakefront Luxury Tower"
              fetchPriority="high"
              decoding="async"
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 pointer-events-none ${is3DReady ? 'opacity-0' : 'opacity-100'
                }`}
            />

            {/* Live Interactive 3D ELLEMENTO Tower centered right on the Hero */}
            <div className="absolute inset-0 z-0">
              <Suspense fallback={null}>
                <HeroTowerCanvas
                  selectedFloor={selectedFloor}
                  onSelectFloor={onSelectFloor}
                  onEnterFloor={onEnterResidence}
                  onReady={() => setIs3DReady(true)}
                />
              </Suspense>
            </div>

            {/* Subtle edge vignettes for crisp editorial typography while keeping center 3D tower clear */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#0a0c12]/80 via-transparent to-[#0a0c12]/72 pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0c12]/82 via-transparent to-[#0a0c12]/42 pointer-events-none" />
          </div>
        ) : (
          <div className="relative w-full h-full flex items-center justify-center">
            {/* Aspect-locked stage aligned to Ellemento-4.jpeg (3:2 / 4:3 front elevation) */}
            <div className="relative w-full h-full min-w-[150vh] min-h-[66.66vw] aspect-[3/2]">
              <img
                src="/ellemento/tower-front-web.jpg"
                alt="ELLEMENTO Lakefront Luxury Tower"
                fetchPriority="high"
                decoding="async"
                className="w-full h-full object-cover transition-opacity duration-700"
              />

              {/* Cinematic gradient vignette for crisp editorial typography */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#0a0c12]/80 via-[#0a0c12]/12 to-[#0a0c12]/78 pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a0c12]/85 via-transparent to-[#0a0c12]/48 pointer-events-none" />

              {/* Interactive Floor Bands directly overlaid on the Real ELLEMENTO Tower Facade */}
              {heroView === 'elevation' && (
                <div className="absolute inset-0 pointer-events-none">
                  {RESIDENCE_FLOORS.map((floor) => {
                    const isSelected = floor.id === selectedFloor.id;
                    const isHovered = hoveredId === floor.id;
                    return (
                      <button
                        key={floor.id}
                        type="button"
                        aria-label={`Select Level ${floor.levelLabel} ${floor.name}`}
                        onMouseEnter={() => {
                          setHoveredId(floor.id);
                          onSelectFloor(floor);
                        }}
                        onMouseLeave={() => setHoveredId(null)}
                        onClick={() => onEnterResidence(floor)}
                        style={{
                          top: `${floor.bandTopPct}%`,
                          height: `${floor.bandHeightPct}%`,
                          left: '34.4%',
                          width: '31.2%',
                        }}
                        className={`absolute pointer-events-auto cursor-pointer transition-all duration-300 rounded-[2px] ${isSelected
                            ? 'floor-band-active bg-[#e5bd73]/28 border border-[#f5d594]/95'
                            : isHovered
                              ? 'bg-[#e5bd73]/16 border border-[#f5d594]/55'
                              : 'bg-transparent border border-transparent hover:border-[#f5d594]/40'
                          }`}
                      >
                        {isSelected && !isZooming && (
                          <div className="hidden lg:flex items-center absolute left-full top-1/2 -translate-y-1/2 pl-2 pointer-events-none">
                            <span className="w-8 h-px bg-gradient-to-r from-[#f3d18f] to-transparent" />
                            <span className="ml-1.5 text-[10px] tracking-[0.2em] uppercase text-[#f3d18f] font-semibold whitespace-nowrap drop-shadow">
                              L{floor.levelLabel}
                            </span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Warm golden architectural flash during zoom transition */}
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-700 ${isZooming ? 'opacity-100' : 'opacity-0'
          }`}
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(248, 236, 214, 0.96) 0%, rgba(239, 236, 230, 1) 70%)',
          transitionDelay: isZooming ? '550ms' : '0ms',
        }}
      />

      {/* ===================== UI OVERLAY ===================== */}
      <div
        className={`relative z-10 w-full min-h-full lg:h-full flex flex-col justify-between gap-6 px-4 sm:px-10 lg:px-14 py-5 sm:py-8 pointer-events-none transition-opacity duration-500 ${isZooming ? 'opacity-0' : 'opacity-100'
          }`}
      >
        {/* Top Navigation Bar */}
        <header className="flex items-center justify-between pointer-events-auto">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rotate-45 border border-[#e3c07d]/85 flex items-center justify-center">
              <div className="w-2 h-2 bg-[#e3c07d]" />
            </div>
            <div>
              <span className="text-[9px] tracking-[0.28em] uppercase text-[#e3c07d] block leading-none mb-0.5">
                Raamah Group × Imperial
              </span>
              <span className="text-sm sm:text-base tracking-[0.34em] font-medium text-white leading-none">
                ELLEMENTO
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-[11px] tracking-[0.18em] uppercase text-white/80">
            <button
              onClick={() => onOpenGallery('interiors')}
              className="hover:text-[#e8c787] transition-colors cursor-pointer"
            >
              Interiors
            </button>
            <button
              onClick={() => onOpenGallery('amenities')}
              className="hover:text-[#e8c787] transition-colors cursor-pointer"
            >
              Amenities
            </button>
            <button
              onClick={onOpenDossier}
              className="hover:text-[#e8c787] transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5 text-[#e3c07d]" />
              Floor Plans &amp; Specs
            </button>
            <button
              onClick={onOpenLocation}
              className="hover:text-[#e8c787] transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <MapPin className="w-3.5 h-3.5 text-[#e3c07d]" />
              Location
            </button>
            <button
              onClick={onOpenBooking}
              className="px-4 py-2 rounded-full border border-white/30 hover:border-[#e3c07d] hover:text-[#e8c787] transition-all cursor-pointer"
            >
              Private Viewing
            </button>
          </nav>
        </header>

        {/* Main Middle Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 my-auto">
          {/* Left Hero Typography */}
          <div className="lg:col-span-4 space-y-5 max-w-md pointer-events-auto">
            <div className="inline-flex items-center gap-2 text-[10px] tracking-[0.26em] uppercase text-[#e6c484]">
              <span className="w-5 h-px bg-[#e6c484]" />
              Sevasi, Vadodara · 20 Storeys High
            </div>

            <h1 className="font-serif-editorial text-5xl sm:text-6xl xl:text-[64px] leading-[0.94] font-light tracking-[0.02em] text-white">
              BE IN
              <br />
              YOUR
              <br />
              <span className="italic text-[#f0d9ad]">ELEMENT</span>
            </h1>

            <p className="text-xs sm:text-sm leading-relaxed text-white/80 font-light max-w-sm">
              Exclusive 4B2HK apartments, 5BE2HK + WFH double-height duplex penthouses, and
              palatial combined residences overlooking serene lake waters in Sevasi.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                onClick={() => onEnterFreeWalk(selectedFloor)}
                className="group inline-flex items-center gap-2 bg-[#e3c07d] text-[#141210] hover:bg-white px-5 py-3 rounded-full text-[11px] font-bold tracking-[0.14em] uppercase transition-all duration-300 shadow-xl cursor-pointer"
              >
                <Footprints className="w-3.5 h-3.5" />
                Free Walk · L{selectedFloor.levelLabel}
              </button>
              <button
                onClick={() => onEnterResidence(selectedFloor)}
                className="group inline-flex items-center gap-2 bg-white text-[#101116] hover:bg-[#ebd09c] px-5 py-3 rounded-full text-[11px] font-semibold tracking-[0.14em] uppercase transition-all duration-300 shadow-xl cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" />
                3D Floorplan
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
              <button
                onClick={onOpen3DTower}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-full text-[11px] font-medium tracking-[0.14em] uppercase text-white border border-white/30 hover:border-[#e3c07d] hover:text-[#f0d9ad] hover:bg-black/30 transition-all cursor-pointer"
              >
                <Building2 className="w-3.5 h-3.5" />
                3D Tower
              </button>
            </div>
          </div>

          {/* Center View Switcher (Tower Film | Interior Film | Live 3D | Elevation) */}
          <div className="flex lg:col-span-4 justify-center items-end self-end pb-1 lg:pb-2">
            <div className="glass-dark rounded-full p-1 inline-flex flex-wrap justify-center items-center gap-1 pointer-events-auto">
              <button
                onClick={() => setHeroView('tower-film')}
                className={`px-3 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.12em] uppercase inline-flex items-center gap-1.5 transition-all cursor-pointer ${heroView === 'tower-film'
                    ? 'bg-[#e3c07d] text-[#141210]'
                    : 'text-white/75 hover:text-white'
                  }`}
              >
                <Film className="w-3 h-3" />
                Tower Film
              </button>
              <button
                onClick={() => setHeroView('interior-film')}
                className={`px-3 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.12em] uppercase inline-flex items-center gap-1.5 transition-all cursor-pointer ${heroView === 'interior-film'
                    ? 'bg-[#e3c07d] text-[#141210]'
                    : 'text-white/75 hover:text-white'
                  }`}
              >
                <Sparkles className="w-3 h-3" />
                Interior Film
              </button>
              <button
                onClick={() => setHeroView('3d')}
                className={`px-3 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.12em] uppercase inline-flex items-center gap-1.5 transition-all cursor-pointer ${heroView === '3d'
                    ? 'bg-[#e3c07d] text-[#141210]'
                    : 'text-white/75 hover:text-white'
                  }`}
              >
                <Building2 className="w-3 h-3" />
                3D Tower
              </button>
              <button
                onClick={() => setHeroView('elevation')}
                className={`px-3 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.12em] uppercase transition-all cursor-pointer ${heroView === 'elevation'
                    ? 'bg-[#e3c07d] text-[#141210]'
                    : 'text-white/75 hover:text-white'
                  }`}
              >
                Elevation
              </button>
            </div>
          </div>

          {/* Right Interactive Floor Selector Card */}
          <div className="lg:col-span-4 flex lg:justify-end pointer-events-auto">
            <div className="glass-dark rounded-2xl p-5 sm:p-6 w-full max-w-[330px] text-white shadow-2xl">
              <div className="flex items-start justify-between pb-4 border-b border-white/10">
                <div>
                  <span className="text-[10px] tracking-[0.25em] uppercase text-[#e3c07d] block mb-1">
                    {selectedFloor.floorRange}
                  </span>
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-serif-editorial text-5xl font-light leading-none text-white">
                      {selectedFloor.levelLabel}
                    </span>
                    <span className="text-xs text-white/65 font-light">/ 20</span>
                  </div>
                  <p className="text-xs text-white/95 font-medium mt-1.5">{selectedFloor.name}</p>
                  <p className="text-[10px] text-[#e3c07d] tracking-[0.08em] uppercase mt-0.5">
                    {selectedFloor.configBadge}
                  </p>
                </div>

                <div className="flex flex-col gap-1.5">
                  <button
                    onClick={() => stepFloor(1)}
                    disabled={activeIndex === RESIDENCE_FLOORS.length - 1}
                    className="w-8 h-8 rounded-full border border-white/15 hover:border-[#e3c07d] hover:text-[#e3c07d] disabled:opacity-30 flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Higher floor"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => stepFloor(-1)}
                    disabled={activeIndex === 0}
                    className="w-8 h-8 rounded-full border border-white/15 hover:border-[#e3c07d] hover:text-[#e3c07d] disabled:opacity-30 flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Lower floor"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Quick Floor Selector Pills */}
              <div className="flex items-center justify-between gap-1 py-3 border-b border-white/10">
                {RESIDENCE_FLOORS.map((f) => {
                  const active = f.id === selectedFloor.id;
                  return (
                    <button
                      key={f.id}
                      onClick={() => {
                        onSelectFloor(f);
                      }}
                      className={`flex-1 py-1.5 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${active
                          ? 'bg-[#e3c07d] text-[#12110f] shadow-md'
                          : 'text-white/65 hover:text-white hover:bg-white/10'
                        }`}
                    >
                      {f.levelLabel}
                    </button>
                  );
                })}
              </div>

              {/* Interactive Unit Availability Selector (A & B Lake Side vs C & D 24m Road) */}
              <div className="py-3 border-b border-white/10">
                <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.16em] text-white/50 mb-1.5">
                  <span>Select Unit (A/B Lake · C/D Road)</span>
                  <span
                    className={
                      activeUnit.status === 'Available'
                        ? 'text-emerald-400 font-semibold'
                        : activeUnit.status === 'Reserved'
                          ? 'text-amber-300 font-semibold'
                          : 'text-rose-400 font-semibold'
                    }
                  >
                    ● {activeUnit.status}
                  </span>
                </div>
                <div className={`grid gap-1.5 ${units.length === 2 ? 'grid-cols-2' : 'grid-cols-4'}`}>
                  {units.map((u) => {
                    const isCurrent = u.code === activeUnit.code;
                    const dotColor =
                      u.status === 'Available'
                        ? 'bg-emerald-400'
                        : u.status === 'Reserved'
                          ? 'bg-amber-300'
                          : 'bg-rose-400';
                    return (
                      <button
                        key={u.code}
                        onClick={() => setSelectedUnitCode(u.code)}
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer border ${isCurrent
                            ? 'bg-white text-[#141210] border-white'
                            : 'bg-white/5 text-white/80 border-white/10 hover:bg-white/12'
                          }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
                        {u.code}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Residence Specs Grid (Live per selected Unit A/B/C/D) */}
              <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 py-3.5 text-xs">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.15em] text-white/45 block">
                    Unit {activeUnit.code} Total
                  </span>
                  <span className="text-[#ebd09c] font-semibold">{activeUnit.totalSqft}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-[0.15em] text-white/45 block">
                    RERA Carpet
                  </span>
                  <span className="text-white/95 font-medium">{activeUnit.reraCarpetSqft}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-[0.15em] text-white/45 block">
                    Facing Wing
                  </span>
                  <span className="text-white/95 font-medium">{activeUnit.wing}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-[0.15em] text-white/45 block">
                    Car Parking
                  </span>
                  <span className="text-white/95 font-medium">{activeUnit.parking}</span>
                </div>
              </div>

              <button
                onClick={() => onEnterResidence(selectedFloor)}
                className="w-full py-3 px-4 rounded-xl bg-white/10 hover:bg-[#e3c07d] hover:text-[#12110f] border border-white/15 hover:border-[#e3c07d] text-white text-[11px] font-semibold tracking-[0.18em] uppercase flex items-center justify-between transition-all duration-300 cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5" />
                  3D Floorplan & Walk
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Architectural Stats Bar */}
        <footer className="flex flex-wrap items-end justify-between gap-6 pt-4 border-t border-white/12">
          <div className="flex flex-wrap items-center gap-8 sm:gap-12">
            {[
              { value: '20', label: 'Storeys High' },
              { value: '4', label: 'Unique Floor Plans' },
              { value: '2,792–6,180', label: 'SQFT Range' },
              { value: '21st Fl.', label: 'Sky Yoga & Lounge' },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="font-serif-editorial text-2xl sm:text-3xl font-light text-white leading-none">
                  {stat.value}
                </div>
                <div className="text-[10px] tracking-[0.2em] uppercase text-white/60 mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          <div className="hidden sm:flex items-center gap-2 text-[10px] tracking-[0.18em] uppercase text-white/65">
            <Compass className="w-3.5 h-3.5 text-[#e3c07d]" />
            <span>Hover or click any Ellemento floor to step inside</span>
            <Sparkles className="w-3 h-3 text-[#e3c07d]/70" />
          </div>
        </footer>
      </div>
    </div>
  );
};
