import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Cloud,
  CloudRain,
  Eye,
  Footprints,
  Images,
  Moon,
  MousePointerClick,
  Palette,
  Pause,
  Play,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';
import { getStopsForFloor, RESIDENCE_FLOORS, ResidenceFloor } from '../data/residences';
import { TimeOfDay, WeatherMode } from '../data/atmosphere';
import {
  FLOORING_OPTIONS,
  FlooringFinish,
  WOOD_OPTIONS,
  WoodFinish,
} from '../data/finishesAndUnits';
import { ViewerMode } from '../three/ApartmentScene';
import { Minimap } from './Minimap';

interface TourHUDProps {
  floor: ResidenceFloor;
  onSelectFloor: (floor: ResidenceFloor) => void;
  mode: ViewerMode;
  onChangeMode: (mode: ViewerMode) => void;
  timeOfDay: TimeOfDay;
  onChangeTimeOfDay: (t: TimeOfDay) => void;
  weather: WeatherMode;
  onChangeWeather: (w: WeatherMode) => void;
  flooringFinish: FlooringFinish;
  onChangeFlooringFinish: (f: FlooringFinish) => void;
  woodFinish: WoodFinish;
  onChangeWoodFinish: (w: WoodFinish) => void;
  activeStopIndex: number;
  duplexLevel?: 'lower' | 'upper';
  onChangeDuplexLevel?: (lvl: 'lower' | 'upper') => void;
  onSelectStop: (index: number) => void;
  isAutoPlaying: boolean;
  onToggleAutoPlay: () => void;
  onBackToHero: () => void;
  onOpenBooking: () => void;
  onInspectRealRender?: (src: string, title: string, subtitle?: string) => void;
  cameraState?: { x: number; z: number; angleDeg: number };
  isPointerLocked?: boolean;
  mobileMoveRef?: React.MutableRefObject<{ forward: number; right: number }>;
  onMinimapTeleport?: (index: number) => void;
}

function detectRoomName(cam: { x: number; z: number } | undefined, floor: ResidenceFloor): string {
  if (!cam) return floor.isDuplex ? '04 & 05 · Double-Height Salon' : '03 · Formal Living';
  const { x, z } = cam;
  if (z > 5.5) return floor.isDuplex ? '5A · Double-Height Sky Terrace' : '5A · Big Balcony (Lake Side)';
  if (floor.isDuplex) {
    if (x < -4.8) {
      if (z >= 0.4) {
        return floor.planType === 'inverted-duplex'
          ? '04 · Carved Double-Height Sky Garden'
          : x < -8.8
            ? "6A · Parent's Dress & Bath"
            : "06 · Parent's Bedroom";
      }
      return x < -7.4 ? '01 · External Foyer' : '02 · Foyer & Private Lift';
    }
    if (x > 4.8) {
      if (z >= 0.6) return x < 6.8 ? '10A · Dress & Bath' : '10 · Lower Guest Suite';
      return x < 6.8 ? '11A · Dress & Bath' : '11 · Lower Guest Suite';
    }
    if (z >= 0.4) return '04 & 05 · Double-Height Living & Dining';
    if (x < -2.4) return '03 · Office (WFH)';
    if (x > 3.1) return 'Rear Core · Floating Walnut Staircase';
    return '07 · Duplex Open Kitchen';
  }
  if (x < -4.8) {
    if (z >= 0.4) return x < -8.8 ? "4A · Parent's Dress & Bath" : "04 · Parent's Bedroom";
    return x < -7.4 ? '01 · External Foyer' : '02 · Foyer & Mandir';
  }
  if (x > 4.8) {
    if (z >= 0.6) return x < 6.8 ? '10A · Master Dress & Bath' : '10 · Master Bedroom';
    return x < 6.8 ? "11A · Kid's Bath" : "11 · Kid's Bedroom";
  }
  if (z >= 0.4) {
    return x < 0.0 ? '03 · Formal Living' : '05 · Family Sitting & Dining';
  }
  return x < 0.8 ? '06 · Kitchen & Utility' : '09 · Guest Bedroom';
}

export const TourHUD: React.FC<TourHUDProps> = ({
  floor,
  onSelectFloor,
  mode,
  onChangeMode,
  timeOfDay,
  onChangeTimeOfDay,
  weather,
  onChangeWeather,
  flooringFinish,
  onChangeFlooringFinish,
  woodFinish,
  onChangeWoodFinish,
  activeStopIndex,
  duplexLevel = 'lower',
  onChangeDuplexLevel,
  onSelectStop,
  isAutoPlaying,
  onToggleAutoPlay,
  onBackToHero,
  onOpenBooking,
  onInspectRealRender,
  cameraState,
  isPointerLocked,
  mobileMoveRef,
  onMinimapTeleport,
}) => {
  const [floorMenuOpen, setFloorMenuOpen] = useState(false);
  const [atmosphereOpen, setAtmosphereOpen] = useState(false);
  const [finishesOpen, setFinishesOpen] = useState(false);
  const floorStops = getStopsForFloor(floor);
  const activeStop = floorStops[activeStopIndex] ?? floorStops[0];
  const liveRoomName =
    duplexLevel === 'upper' && floor.isDuplex
      ? 'Upper Mezzanine · Entertainment & Master'
      : detectRoomName(cameraState, floor);
  const ActiveTimeIcon =
    timeOfDay === 'morning'
      ? Sunrise
      : timeOfDay === 'noon'
        ? Sun
        : timeOfDay === 'sunset'
          ? Sunset
          : Moon;

  const handlePrev = () => {
    if (mode === 'dollhouse') {
      onChangeMode('walkthrough');
      onSelectStop(floorStops.length - 1);
      return;
    }
    onSelectStop((activeStopIndex - 1 + floorStops.length) % floorStops.length);
  };

  const handleNext = () => {
    if (mode === 'dollhouse') {
      onChangeMode('walkthrough');
      onSelectStop(0);
      return;
    }
    onSelectStop((activeStopIndex + 1) % floorStops.length);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-6 lg:p-8">
      {/* ===================== TOP NAVIGATION + ATMOSPHERE ===================== */}
      <div>
        <div className="flex items-center justify-between gap-3">
          {/* Left: Back to Tower + Level Switcher */}
          <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
            <button
              onClick={onBackToHero}
              className="glass-pill-light text-[#1d1915] hover:bg-[#1d1915] hover:text-white px-3.5 py-2 rounded-full text-[11px] font-medium tracking-[0.14em] uppercase inline-flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tower</span>
            </button>

            {/* Level Selector Dropdown */}
            <div className="relative">
              <button
                onClick={() => setFloorMenuOpen((v) => !v)}
                className="glass-pill-light text-[#1d1915] px-4 py-2 rounded-full text-[11px] font-semibold tracking-[0.16em] uppercase inline-flex items-center gap-2 cursor-pointer"
              >
                <span className="text-[#a47c3e]">ELLEMENTO</span>
                <span className="text-[#1d1915]/30">·</span>
                <span>Level {floor.levelLabel}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#1d1915]/60" />
              </button>

              {floorMenuOpen && (
                <div className="absolute left-0 mt-2 w-72 glass-light rounded-2xl p-2 text-[#1d1915] z-30">
                  {RESIDENCE_FLOORS.map((f) => (
                    <button
                      key={f.id}
                      onClick={() => {
                        onSelectFloor(f);
                        setFloorMenuOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${f.id === floor.id
                        ? 'bg-[#1d1915] text-white'
                        : 'hover:bg-[#1d1915]/8 text-[#1d1915]'
                        }`}
                    >
                      <span className="truncate">
                        <strong className="font-semibold">L{f.levelLabel}</strong> · {f.name}
                      </span>
                      <span className={`shrink-0 ${f.id === floor.id ? 'text-[#e3c07d]' : 'text-[#847868]'}`}>
                        {f.totalSqft}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Center: Mode Switcher Pill (3D Tower | 3D Floorplan | Walkthrough | Free Walk | Real Renders) */}
          <div className="pointer-events-auto hidden md:flex items-center glass-pill-light p-1 rounded-full">
            <button
              onClick={() => onChangeMode('tower')}
              className={`px-3 py-1.5 rounded-full text-[11px] font-medium tracking-[0.11em] uppercase inline-flex items-center gap-1.5 transition-all cursor-pointer ${mode === 'tower'
                ? 'bg-[#1d1915] text-[#ebd09c] shadow-sm'
                : 'text-[#5b5246] hover:text-[#1d1915]'
                }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              3D Tower
            </button>
            <button
              onClick={() => onChangeMode('dollhouse')}
              className={`px-3 py-1.5 rounded-full text-[11px] font-medium tracking-[0.11em] uppercase inline-flex items-center gap-1.5 transition-all cursor-pointer ${mode === 'dollhouse'
                ? 'bg-[#1d1915] text-white shadow-sm'
                : 'text-[#5b5246] hover:text-[#1d1915]'
                }`}
            >
              <Box className="w-3.5 h-3.5" />
              3D Floorplan
            </button>
            <button
              onClick={() => onChangeMode('walkthrough')}
              className={`px-3 py-1.5 rounded-full text-[11px] font-medium tracking-[0.11em] uppercase inline-flex items-center gap-1.5 transition-all cursor-pointer ${mode === 'walkthrough'
                ? 'bg-[#1d1915] text-white shadow-sm'
                : 'text-[#5b5246] hover:text-[#1d1915]'
                }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Walkthrough
            </button>
            <button
              onClick={() => onChangeMode('fpv')}
              className={`px-3.5 py-1.5 rounded-full text-[11px] font-medium tracking-[0.11em] uppercase inline-flex items-center gap-1.5 transition-all cursor-pointer ${mode === 'fpv'
                ? 'bg-[#1d1915] text-[#ebd09c] shadow-sm'
                : 'text-[#5b5246] hover:text-[#1d1915]'
                }`}
            >
              <Footprints className="w-3.5 h-3.5" />
              Free Walk
            </button>
          </div>

          {/* Right: Auto Tour + Book Viewing */}
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              onClick={onToggleAutoPlay}
              className={`px-3.5 py-2 rounded-full text-[11px] font-medium tracking-[0.12em] uppercase inline-flex items-center gap-1.5 transition-all cursor-pointer ${isAutoPlaying
                ? 'bg-[#1d1915] text-[#ebd09c] border border-[#e3c07d]/50 shadow-md'
                : 'glass-pill-light text-[#1d1915] hover:bg-[#1d1915] hover:text-white'
                }`}
            >
              {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isAutoPlaying ? 'Pause Tour' : 'Auto Tour'}</span>
            </button>

            <button
              onClick={onOpenBooking}
              className="bg-[#1d1915] hover:bg-[#b58a48] text-white px-4 py-2 rounded-full text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors shadow-lg cursor-pointer"
            >
              Inquire
            </button>
          </div>
        </div>

        {/* Mobile Compact Mode Switcher Bar (< md screens) */}
        <div className="pointer-events-auto flex md:hidden items-center justify-center mt-2">
          <div className="glass-pill-light p-1 rounded-full inline-flex items-center gap-0.5 shadow-md">
            {(
              [
                { id: 'tower', label: 'Tower', Icon: Building2 },
                { id: 'dollhouse', label: '3D Plan', Icon: Box },
                { id: 'walkthrough', label: 'Tour', Icon: Eye },
                { id: 'fpv', label: 'Walk', Icon: Footprints },
              ] as const
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                onClick={() => onChangeMode(id)}
                className={`px-2.5 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.08em] uppercase inline-flex items-center gap-1 transition-all cursor-pointer ${mode === id
                    ? 'bg-[#1d1915] text-[#ebd09c] shadow-sm'
                    : 'text-[#5b5246]'
                  }`}
              >
                <Icon className="w-3 h-3" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* ===================== COLLAPSIBLE FINISHES + ATMOSPHERE PILLS ===================== */}
        <div className="flex justify-end gap-2 mt-2.5 relative">
          {/* Live 3D Interior Finish Customizer Pill (hidden in exterior 3D Tower mode) */}
          {mode !== 'tower' && (
            <div className="pointer-events-auto flex flex-col items-end">
              <button
                onClick={() => {
                  setFinishesOpen((v) => !v);
                  setAtmosphereOpen(false);
                }}
                className="glass-pill-light rounded-full px-3.5 py-1.5 inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#1d1915] hover:bg-[#1d1915] hover:text-[#ebd09c] transition-all cursor-pointer"
              >
                <Palette className="w-3.5 h-3.5 text-[#a47c3e]" />
                <span>Finishes</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform ${finishesOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {finishesOpen && (
                <div className="mt-2 glass-light rounded-2xl p-3.5 w-64 space-y-3 text-[#1d1915] animate-fade-up">
                  <div>
                    <span className="text-[9px] font-semibold tracking-[0.2em] uppercase text-[#8a7d6d] block mb-2">
                      Flooring Material
                    </span>
                    <div className="space-y-1.5">
                      {FLOORING_OPTIONS.map((opt) => {
                        const active = flooringFinish === opt.id;
                        return (
                          <button
                            key={opt.id}
                            onClick={() => onChangeFlooringFinish(opt.id)}
                            className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-left transition-all cursor-pointer ${active ? 'bg-[#1d1915] text-white' : 'hover:bg-black/5 text-[#1d1915]'
                              }`}
                          >
                            <span
                              className="w-5 h-5 rounded-full border border-black/20 shrink-0"
                              style={{ background: opt.swatch }}
                            />
                            <div className="min-w-0">
                              <div className="text-[11px] font-medium leading-tight">{opt.label}</div>
                              <div className={`text-[9px] truncate ${active ? 'text-white/65' : 'text-[#7c7061]'}`}>
                                {opt.subtitle}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#1d1915]/10">
                    <span className="text-[9px] font-semibold tracking-[0.2em] uppercase text-[#8a7d6d] block mb-2">
                      Woodwork &amp; Cabinetry
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {WOOD_OPTIONS.map((opt) => {
                        const active = woodFinish === opt.id;
                        return (
                          <button
                            key={opt.id}
                            onClick={() => onChangeWoodFinish(opt.id)}
                            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-left transition-all cursor-pointer ${active ? 'bg-[#1d1915] text-[#ebd09c]' : 'hover:bg-black/5 text-[#1d1915]'
                              }`}
                          >
                            <span
                              className="w-4 h-4 rounded-full border border-black/20 shrink-0"
                              style={{ background: opt.swatch }}
                            />
                            <span className="text-[10px] font-medium leading-tight">{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="pointer-events-auto flex flex-col items-end">
            <button
              onClick={() => {
                setAtmosphereOpen((v) => !v);
                setFinishesOpen(false);
              }}
              className="glass-pill-light rounded-full px-3.5 py-1.5 inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#1d1915] hover:bg-[#1d1915] hover:text-[#ebd09c] transition-all cursor-pointer"
            >
              <ActiveTimeIcon className="w-3.5 h-3.5 text-[#a47c3e]" />
              <span>
                {timeOfDay} · {weather}
              </span>
              <ChevronDown
                className={`w-3 h-3 transition-transform ${atmosphereOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {atmosphereOpen && (
              <div className="mt-2 glass-light rounded-2xl p-2.5 flex flex-col gap-2 text-[#1d1915] animate-fade-up">
                <div className="flex items-center gap-1">
                  {(
                    [
                      { id: 'morning', label: 'Morning', Icon: Sunrise },
                      { id: 'noon', label: 'Noon', Icon: Sun },
                      { id: 'sunset', label: 'Sunset', Icon: Sunset },
                      { id: 'night', label: 'Night', Icon: Moon },
                    ] as const
                  ).map(({ id, label, Icon }) => {
                    const active = timeOfDay === id;
                    return (
                      <button
                        key={id}
                        onClick={() => onChangeTimeOfDay(id)}
                        className={`px-2.5 py-1.5 rounded-full text-[10px] font-medium tracking-[0.1em] uppercase inline-flex items-center gap-1 transition-all cursor-pointer ${active
                          ? 'bg-[#1d1915] text-[#ebd09c] shadow-sm'
                          : 'text-[#5b5246] hover:text-[#1d1915] hover:bg-black/5'
                          }`}
                      >
                        <Icon className="w-3 h-3" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1 pt-1.5 border-t border-[#1d1915]/10">
                  {(
                    [
                      { id: 'clear', label: 'Clear', Icon: Sun },
                      { id: 'overcast', label: 'Cloudy', Icon: Cloud },
                      { id: 'rain', label: 'Rain', Icon: CloudRain },
                    ] as const
                  ).map(({ id, label, Icon }) => {
                    const active = weather === id;
                    return (
                      <button
                        key={id}
                        onClick={() => onChangeWeather(id)}
                        className={`flex-1 justify-center px-2.5 py-1.5 rounded-full text-[10px] font-medium tracking-[0.1em] uppercase inline-flex items-center gap-1 transition-all cursor-pointer ${active
                          ? 'bg-[#1d1915] text-white shadow-sm'
                          : 'text-[#5b5246] hover:text-[#1d1915] hover:bg-black/5'
                          }`}
                      >
                        <Icon className="w-3 h-3" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Subtle center crosshair dot when in locked FPV mouse look */}
      {mode === 'fpv' && isPointerLocked && (
        <div className="fixed inset-0 pointer-events-none flex items-center justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-white/80 shadow-[0_0_8px_rgba(0,0,0,0.6)]" />
        </div>
      )}

      {/* ===================== BOTTOM OVERLAY ===================== */}
      {mode === 'tower' ? (
        /* Interactive 3D Exterior Tower Footer */
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-1">
          <div className="pointer-events-auto glass-light rounded-2xl p-5 max-w-md text-[#1d1915] animate-fade-up">
            <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#9a7337] block mb-1">
              20 Storeys + 21st Sky Lounge · Sevasi Lakefront
            </span>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl font-light text-[#1d1915] tracking-tight leading-none">
              Interactive 3D Tower
            </h2>
            <p className="text-xs leading-relaxed text-[#5e554a] mt-2 mb-4">
              Orbit 360° around the full building, podium pool, sports court &amp; Sevasi Lake. Click any glowing tier on the tower—or pick a residence type below:
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  onSelectFloor(RESIDENCE_FLOORS[0]);
                  onChangeMode('dollhouse');
                }}
                className="bg-[#1d1915] hover:bg-[#b58a48] text-white px-4 py-2 rounded-full text-[10px] font-semibold tracking-[0.13em] uppercase transition-all cursor-pointer"
              >
                4B2HK Apartment
              </button>
              <button
                onClick={() => {
                  onSelectFloor(RESIDENCE_FLOORS[2]);
                  onChangeMode('dollhouse');
                }}
                className="border border-[#1d1915]/25 text-[#1d1915] hover:bg-[#1d1915] hover:text-[#ebd09c] px-4 py-2 rounded-full text-[10px] font-semibold tracking-[0.13em] uppercase transition-all cursor-pointer"
              >
                5BE2HK Duplex
              </button>
              <button
                onClick={() => {
                  onSelectFloor(RESIDENCE_FLOORS[3]);
                  onChangeMode('dollhouse');
                }}
                className="border border-[#1d1915]/25 text-[#1d1915] hover:bg-[#1d1915] hover:text-[#ebd09c] px-4 py-2 rounded-full text-[10px] font-semibold tracking-[0.13em] uppercase transition-all cursor-pointer"
              >
                Inverted Sky Garden
              </button>
            </div>
          </div>

          <span className="glass-pill-light px-3.5 py-1.5 rounded-full text-[10px] tracking-[0.14em] uppercase text-[#5c5347] self-start sm:self-end">
            Drag to orbit 360° · Scroll to zoom · Click any floor tier
          </span>
        </div>
      ) : mode === 'dollhouse' ? (
        /* Dollhouse Mode Footer: Anchored bottom-left so it never overlaps the 3D floorplan */
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-1">
          <div className="pointer-events-auto glass-light rounded-2xl p-5 max-w-sm text-[#1d1915] animate-fade-up">
            <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#9a7337] block mb-1">
              {floor.configBadge} · {floor.floorRange}
            </span>
            <h2 className="font-serif-editorial text-4xl font-light text-[#1d1915] tracking-tight leading-none">
              Level {floor.levelLabel}
            </h2>
            <p className="text-[11px] tracking-[0.12em] uppercase text-[#6e6355] mt-1.5 mb-4">
              {floor.totalSqft} Total · {floor.reraCarpetSqft} RERA Carpet
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  onChangeMode('walkthrough');
                  onSelectStop(0);
                }}
                className="group bg-[#1d1915] hover:bg-[#b58a48] text-white px-5 py-2.5 rounded-full text-[11px] font-semibold tracking-[0.14em] uppercase inline-flex items-center gap-2 shadow-lg transition-all cursor-pointer"
              >
                Guided Tour
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
              <button
                onClick={() => onChangeMode('fpv')}
                className="border border-[#1d1915]/20 text-[#1d1915] hover:bg-[#1d1915] hover:text-[#ebd09c] px-4 py-2.5 rounded-full text-[11px] font-semibold tracking-[0.14em] uppercase inline-flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Footprints className="w-3.5 h-3.5" />
                Free Walk
              </button>
            </div>
          </div>

          <span className="glass-pill-light px-3.5 py-1.5 rounded-full text-[10px] tracking-[0.14em] uppercase text-[#5c5347] self-start sm:self-end">
            Drag to orbit · Scroll to zoom · Click any room pin
          </span>
        </div>
      ) : mode === 'fpv' ? (
        /* First-Person (FPV) Walking Footer: Live Room Card + Controls + Live Minimap */
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="pointer-events-auto glass-light rounded-2xl p-4 sm:p-5 max-w-[360px] text-[#1d1915] animate-fade-up">
            <div className="flex items-center justify-between gap-4 mb-1.5">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.2em] uppercase text-[#9a7337]">
                <Footprints className="w-3.5 h-3.5" />
                First-Person Walk
              </span>
              <span className="text-[10px] tracking-[0.14em] uppercase text-[#7c7061]">
                {isPointerLocked ? 'Mouse Locked (Esc)' : 'Drag to Look'}
              </span>
            </div>

            <h3 className="font-serif-editorial text-2xl sm:text-[26px] leading-tight text-[#181512] mb-2.5">
              {liveRoomName}
            </h3>

            {/* Duplex Penthouse Floor Switcher (Walk Lower Level <-> Upper Mezzanine!) */}
            {floor.isDuplex && onChangeDuplexLevel && (
              <div className="flex items-center gap-1.5 mb-3">
                <button
                  onClick={() => onChangeDuplexLevel('lower')}
                  className={`flex-1 py-1.5 rounded-lg text-[10px] font-semibold tracking-[0.12em] uppercase transition-all cursor-pointer ${duplexLevel === 'lower'
                      ? 'bg-[#1d1915] text-[#ebd09c]'
                      : 'bg-[#1d1915]/8 text-[#4a4238] hover:bg-[#1d1915]/15'
                    }`}
                >
                  Lower Level (WFH &amp; Salon)
                </button>
                <button
                  onClick={() => onChangeDuplexLevel('upper')}
                  className={`flex-1 py-1.5 rounded-lg text-[10px] font-semibold tracking-[0.12em] uppercase transition-all cursor-pointer ${duplexLevel === 'upper'
                      ? 'bg-[#1d1915] text-[#ebd09c]'
                      : 'bg-[#1d1915]/8 text-[#4a4238] hover:bg-[#1d1915]/15'
                    }`}
                >
                  Upper Mezzanine
                </button>
              </div>
            )}

            <div className="hidden sm:flex flex-wrap items-center gap-1.5 text-[10px] text-[#4a4238]">
              <span className="px-2 py-0.5 rounded-md bg-[#1d1915]/8 font-semibold">WASD / Arrows</span>
              <span>Walk</span>
              <span className="text-[#1d1915]/25">·</span>
              <span className="px-2 py-0.5 rounded-md bg-[#1d1915]/8 font-semibold">Shift</span>
              <span>Fast</span>
              <span className="text-[#1d1915]/25">·</span>
              <span className="inline-flex items-center gap-1">
                <MousePointerClick className="w-3 h-3" />
                Double-click for 360° lock
              </span>
            </div>
            <p className="sm:hidden text-[10px] text-[#5c5347]">
              Drag screen to look around · Hold arrows to walk
            </p>
          </div>

          {/* Mobile Touch Walk D-Pad (shown on < sm screens in Free Walk!) */}
          {mobileMoveRef && (
            <div className="pointer-events-auto sm:hidden self-end select-none touch-none">
              <div className="grid grid-cols-3 gap-1.5 p-2 rounded-2xl glass-light shadow-xl">
                <div />
                <button
                  type="button"
                  aria-label="Walk forward"
                  onPointerDown={() => { mobileMoveRef.current.forward = 1; }}
                  onPointerUp={() => { mobileMoveRef.current.forward = 0; }}
                  onPointerLeave={() => { mobileMoveRef.current.forward = 0; }}
                  onPointerCancel={() => { mobileMoveRef.current.forward = 0; }}
                  className="w-11 h-11 rounded-xl bg-[#1d1915] active:bg-[#b58a48] text-[#ebd09c] flex items-center justify-center shadow"
                >
                  <ChevronUp className="w-5 h-5" />
                </button>
                <div />
                <button
                  type="button"
                  aria-label="Walk left"
                  onPointerDown={() => { mobileMoveRef.current.right = -1; }}
                  onPointerUp={() => { mobileMoveRef.current.right = 0; }}
                  onPointerLeave={() => { mobileMoveRef.current.right = 0; }}
                  onPointerCancel={() => { mobileMoveRef.current.right = 0; }}
                  className="w-11 h-11 rounded-xl bg-[#1d1915]/90 active:bg-[#b58a48] text-white flex items-center justify-center shadow"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  aria-label="Walk backward"
                  onPointerDown={() => { mobileMoveRef.current.forward = -1; }}
                  onPointerUp={() => { mobileMoveRef.current.forward = 0; }}
                  onPointerLeave={() => { mobileMoveRef.current.forward = 0; }}
                  onPointerCancel={() => { mobileMoveRef.current.forward = 0; }}
                  className="w-11 h-11 rounded-xl bg-[#1d1915]/90 active:bg-[#b58a48] text-white flex items-center justify-center shadow"
                >
                  <ChevronDown className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  aria-label="Walk right"
                  onPointerDown={() => { mobileMoveRef.current.right = 1; }}
                  onPointerUp={() => { mobileMoveRef.current.right = 0; }}
                  onPointerLeave={() => { mobileMoveRef.current.right = 0; }}
                  onPointerCancel={() => { mobileMoveRef.current.right = 0; }}
                  className="w-11 h-11 rounded-xl bg-[#1d1915]/90 active:bg-[#b58a48] text-white flex items-center justify-center shadow"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* Bottom-Right: Live Minimap (click any room pin to teleport there in FPV) */}
          <div className="pointer-events-auto hidden sm:block self-end">
            <Minimap
              floor={floor}
              activeStopIndex={activeStopIndex}
              duplexLevel={duplexLevel}
              onSelectStop={(idx) => onMinimapTeleport?.(idx)}
              cameraState={cameraState}
            />
          </div>
        </div>
      ) : (
        /* Walkthrough Mode Footer: Frosted Info Card (Left) + Room Rail (Center) + Minimap (Right) */
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          {/* Bottom-Left: Editorial Frosted Glass Room Info Card */}
          <div
            key={activeStop.id}
            className="pointer-events-auto glass-light rounded-2xl p-5 sm:p-6 w-full max-w-[370px] text-[#1d1915] animate-fade-up"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#9a7337]">
                {activeStop.category}
              </span>
              <span className="text-[10px] font-medium tracking-[0.16em] text-[#7c7061]">
                {String(activeStop.index).padStart(2, '0')} / {String(floorStops.length).padStart(2, '0')}
              </span>
            </div>

            <h3 className="font-serif-editorial text-2xl sm:text-[28px] leading-[1.12] font-normal text-[#181512] mb-2">
              {activeStop.title}
            </h3>

            <p className="text-xs leading-relaxed text-[#574f45] mb-4">
              {activeStop.description}
            </p>

            {/* Material / Spec Pills */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {activeStop.specs.map((spec) => (
                <span
                  key={spec}
                  className="px-2.5 py-1 rounded-full bg-[#1d1915]/6 text-[10px] font-medium tracking-[0.06em] text-[#413a31]"
                >
                  {spec}
                </span>
              ))}
            </div>

            {/* 1-Click Real 4K V-Ray Render Cross-Fade Preview Button */}
            {onInspectRealRender && (activeStop.realRenderSrc || floor.signatureRenderSrc) && (
              <button
                onClick={() => {
                  const src =
                    floor.isDuplex && activeStop.duplexRenderSrc
                      ? activeStop.duplexRenderSrc
                      : activeStop.realRenderSrc || floor.signatureRenderSrc;
                  const title =
                    activeStop.realRenderLabel || floor.signatureRenderTitle;
                  onInspectRealRender(src, title, activeStop.description);
                }}
                className="w-full mb-3.5 p-1.5 pr-3 rounded-xl bg-[#1d1915]/6 hover:bg-[#1d1915] hover:text-white border border-[#1d1915]/12 flex items-center justify-between gap-2.5 transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={
                      floor.isDuplex && activeStop.duplexRenderSrc
                        ? activeStop.duplexRenderSrc
                        : activeStop.realRenderSrc || floor.signatureRenderSrc
                    }
                    alt="Real 4K V-Ray Render"
                    className="w-12 h-9 rounded-lg object-cover shrink-0"
                  />
                  <div className="text-left min-w-0">
                    <span className="text-[9px] font-semibold tracking-[0.16em] uppercase text-[#9a7337] group-hover:text-[#e3c07d] block leading-none mb-0.5">
                      Official V-Ray 4K Photo
                    </span>
                    <span className="text-[11px] font-medium truncate block">
                      View Real Render
                    </span>
                  </div>
                </div>
                <Images className="w-4 h-4 shrink-0 text-[#9a7337] group-hover:text-[#e3c07d]" />
              </button>
            )}

            {/* Prev / Next Controls */}
            <div className="flex items-center justify-between pt-3 border-t border-[#1d1915]/10">
              <button
                onClick={() => onChangeMode('dollhouse')}
                className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#6e6355] hover:text-[#1d1915] transition-colors cursor-pointer"
              >
                Overview
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={handlePrev}
                  className="w-8 h-8 rounded-full border border-[#1d1915]/15 hover:bg-[#1d1915] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Previous room"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNext}
                  className="w-8 h-8 rounded-full bg-[#1d1915] hover:bg-[#b58a48] text-white flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Next room"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Bottom-Center: Room Navigation Rail (includes WFH Office & Upper Duplex on Penthouse floors!) */}
          <div className="pointer-events-auto hidden xl:flex items-center gap-1 glass-pill-light px-2 py-1.5 rounded-full">
            {floorStops.map((stop, idx) => {
              const isCurrent = idx === activeStopIndex;
              return (
                <button
                  key={stop.id}
                  onClick={() => onSelectStop(idx)}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-medium tracking-[0.12em] uppercase transition-all cursor-pointer ${isCurrent
                    ? 'bg-[#1d1915] text-white shadow-sm'
                    : 'text-[#5b5246] hover:text-[#1d1915] hover:bg-black/5'
                    }`}
                >
                  {stop.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Bottom-Right: Interactive 2D Architectural Minimap */}
          <div className="pointer-events-auto hidden sm:block self-end">
            <Minimap
              floor={floor}
              activeStopIndex={activeStopIndex}
              duplexLevel={activeStop.cameraPos[1] > 3.0 ? 'upper' : 'lower'}
              onSelectStop={onSelectStop}
              cameraState={cameraState}
            />
          </div>
        </div>
      )}
    </div>
  );
};

