import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Box,
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Film,
  Footprints,
  Images,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';
import { ResidenceFloor } from '../data/residences';
import { ViewerMode } from '../three/ApartmentScene';

export interface AiCinemaClip {
  id: string;
  houseType: '5bhk' | '4bhk' | 'terrace' | 'exterior';
  badge: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  videoSrc: string;
  posterSrc: string;
  specs: string[];
}

export const AI_CINEMA_CLIPS: AiCinemaClip[] = [
  {
    id: '5bhk-duplex',
    houseType: '5bhk',
    badge: '5BE2HK + WFH DOUBLE-HEIGHT DUPLEX · WAN 2.2 14B',
    shortLabel: '5BHK Duplex',
    title: 'Double-Height Living, Sculpted Teak & Mezzanine',
    subtitle:
      'Steadycam glide through the soaring 5.85m double-height living & dining salon with 6 sculpted cloud pendants, aqua velvet chairs, travertine coffee tables, and glass mezzanine.',
    videoSrc: '/videos/5bhk-duplex-walkthrough.mp4',
    posterSrc: '/ellemento/duplex-penthouse.jpg',
    specs: ['5,015–5,725 SQFT', '5.85m Double-Ht.', 'Photoreal AI Cinema'],
  },
  {
    id: '4bhk-salon',
    houseType: '4bhk',
    badge: '4B2HK TYPICAL APARTMENT · WAN 2.2 14B',
    shortLabel: '4BHK Grand Salon',
    title: '32\'-9" Panoramic Living, Dining & Sunset Vista',
    subtitle:
      'Smooth cinematic push-in uniting Formal Living, freestanding charcoal TV console, walnut dining table under 16 glowing glass globes, and chevron oak family lounge.',
    videoSrc: '/videos/4bhk-salon-walkthrough.mp4',
    posterSrc: '/ellemento/panoramic-salon.jpg',
    specs: ['2,834 / 2,792 SQFT', '32\'-9" × 18\'-0" Hall', 'Photoreal AI Cinema'],
  },
  {
    id: 'sunset-terrace',
    houseType: 'terrace',
    badge: '5A SKY BALCONY & DOUBLE-HEIGHT TERRACE · WAN 2.2 14B',
    shortLabel: 'Sunset Terrace',
    title: 'Cantilevered Teak Soffits & Golden-Hour Horizon',
    subtitle:
      'Aerial glide along the cantilevered glass sky terraces, warm recessed teak-plank ceiling soffits, sunset tree planters, and golden twilight views across Sevasi.',
    videoSrc: '/videos/sunset-terrace-walkthrough.mp4',
    posterSrc: '/ellemento/balcony-sunset.jpg',
    specs: ["32'-9\" × 8'-0\" Terrace", 'Teak Plank Soffit', 'Golden-Hour Vista'],
  },
  {
    id: 'lakefront-tower',
    houseType: 'exterior',
    badge: '20-STOREY LAKEFRONT ARCHITECTURE · WAN 2.2 14B',
    shortLabel: 'Lakefront Tower',
    title: 'Raamah ELLEMENTO Rising Over Sevasi Lake',
    subtitle:
      'Serene aerial approach skimming across Sevasi Lake toward the 20-storey H-plan butterfly tower, central double-height sky gardens, and 21st-floor illuminated crown.',
    videoSrc: '/videos/lakefront-tower-walkthrough.mp4',
    posterSrc: '/ellemento/tower-lake.jpg',
    specs: ['20 Storeys + 21st Crown', '54 Luxury Units', 'Sevasi Lakefront'],
  },
];

interface CinematicWalkthroughProps {
  floor: ResidenceFloor;
  onBackToHero: () => void;
  onSwitchTo3D: (mode: ViewerMode) => void;
  onOpen360: () => void;
  onOpenGallery: () => void;
  onOpenBooking: () => void;
}

export const CinematicWalkthrough: React.FC<CinematicWalkthroughProps> = ({
  floor,
  onBackToHero,
  onSwitchTo3D,
  onOpen360,
  onOpenGallery,
  onOpenBooking,
}) => {
  const initialIndex = floor.isDuplex ? 0 : 1;
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [isPlaying, setIsPlaying] = useState(true);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const activeClip = AI_CINEMA_CLIPS[activeIndex] ?? AI_CINEMA_CLIPS[0];

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.currentTime = 0;
    if (isPlaying) {
      vid.play().catch(() => {});
    }
  }, [activeIndex, isPlaying]);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const handleStep = (delta: number) => {
    setActiveIndex((prev) => (prev + delta + AI_CINEMA_CLIPS.length) % AI_CINEMA_CLIPS.length);
    setIsPlaying(true);
  };

  return (
    <div className="fixed inset-0 z-30 bg-[#08090d] text-white overflow-hidden select-none">
      {/* ===================== FULL-BLEED PHOTOREALISTIC AI WALKTHROUGH VIDEO ===================== */}
      <video
        ref={videoRef}
        key={activeClip.id}
        src={activeClip.videoSrc}
        poster={activeClip.posterSrc}
        autoPlay
        muted
        playsInline
        loop={!autoAdvance}
        onEnded={() => {
          if (autoAdvance) handleStep(1);
        }}
        className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500"
      />

      {/* Subtle cinematic vignette for razor-sharp UI readability */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(8,9,13,0.68) 0%, rgba(8,9,13,0.06) 28%, rgba(8,9,13,0.12) 64%, rgba(8,9,13,0.82) 100%)',
        }}
      />

      {/* ===================== LUXURY CINEMA HUD ===================== */}
      <div className="relative z-10 w-full h-full flex flex-col justify-between p-4 sm:p-6 lg:p-8">
        {/* Top Bar */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              onClick={onBackToHero}
              className="glass-dark hover:bg-white hover:text-[#101116] text-white px-3.5 py-2 rounded-full text-[11px] font-medium tracking-[0.14em] uppercase inline-flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tower</span>
            </button>
            <div className="glass-dark px-4 py-2 rounded-full text-[11px] font-semibold tracking-[0.15em] uppercase inline-flex items-center gap-2">
              <Film className="w-3.5 h-3.5 text-[#e3c07d]" />
              <span className="text-[#e3c07d]">AI Cinema Tour</span>
              <span className="text-white/30">·</span>
              <span className="hidden sm:inline text-white/85">Photorealistic Walkthrough</span>
            </div>
          </div>

          {/* Seamless Mode Switcher */}
          <div className="hidden lg:flex items-center glass-dark p-1 rounded-full">
            <button className="px-3 py-1.5 rounded-full text-[10px] font-bold tracking-[0.12em] uppercase inline-flex items-center gap-1.5 bg-[#e3c07d] text-[#141210] cursor-default">
              <Film className="w-3.5 h-3.5" />
              AI Cinema
            </button>
            <button
              onClick={onOpen360}
              className="px-3 py-1.5 rounded-full text-[10px] font-medium tracking-[0.12em] uppercase inline-flex items-center gap-1.5 text-white/75 hover:text-white cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#e3c07d]" />
              360° Ray-Traced
            </button>
            <button
              onClick={() => onSwitchTo3D('tower')}
              className="px-3 py-1.5 rounded-full text-[10px] font-medium tracking-[0.12em] uppercase inline-flex items-center gap-1.5 text-white/75 hover:text-white cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5" />
              3D Tower
            </button>
            <button
              onClick={() => onSwitchTo3D('dollhouse')}
              className="px-3 py-1.5 rounded-full text-[10px] font-medium tracking-[0.12em] uppercase inline-flex items-center gap-1.5 text-white/75 hover:text-white cursor-pointer"
            >
              <Box className="w-3.5 h-3.5" />
              3D Plan
            </button>
            <button
              onClick={() => onSwitchTo3D('fpv')}
              className="px-3 py-1.5 rounded-full text-[10px] font-medium tracking-[0.12em] uppercase inline-flex items-center gap-1.5 text-white/75 hover:text-white cursor-pointer"
            >
              <Footprints className="w-3.5 h-3.5" />
              Free Walk
            </button>
            <button
              onClick={onOpenGallery}
              className="px-3 py-1.5 rounded-full text-[10px] font-medium tracking-[0.12em] uppercase inline-flex items-center gap-1.5 text-white/75 hover:text-[#e3c07d] cursor-pointer"
            >
              <Images className="w-3.5 h-3.5" />
              4K Photos
            </button>
          </div>

          <button
            onClick={onOpenBooking}
            className="bg-[#e3c07d] hover:bg-white text-[#141210] px-4 py-2 rounded-full text-[11px] font-bold tracking-[0.14em] uppercase inline-flex items-center gap-1.5 transition-all shadow-lg cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5" />
            Inquire
          </button>
        </header>

        {/* Bottom Info Card + Photorealistic Scene Selector Strip */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          {/* Active Scene Editorial Card */}
          <div className="glass-dark rounded-2xl p-5 max-w-[400px] animate-fade-up">
            <span className="text-[9px] font-bold tracking-[0.22em] uppercase text-[#e3c07d] block mb-1.5">
              {activeClip.badge}
            </span>
            <h2 className="font-serif-editorial text-2xl sm:text-3xl font-light text-white leading-tight mb-2">
              {activeClip.title}
            </h2>
            <p className="text-xs leading-relaxed text-white/75 mb-3.5">{activeClip.subtitle}</p>
            <div className="flex flex-wrap items-center gap-1.5 mb-4">
              {activeClip.specs.map((s) => (
                <span
                  key={s}
                  className="px-2.5 py-1 rounded-full bg-white/10 text-[10px] font-medium text-white/85"
                >
                  {s}
                </span>
              ))}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-white/12">
              <div className="flex items-center gap-2">
                <button
                  onClick={togglePlay}
                  className="px-3.5 py-1.5 rounded-full bg-[#e3c07d] text-[#141210] text-[10px] font-bold tracking-[0.14em] uppercase inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  {isPlaying ? 'Pause' : 'Play'}
                </button>
                <button
                  onClick={() => setAutoAdvance((v) => !v)}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-medium tracking-[0.12em] uppercase border transition-all cursor-pointer ${
                    autoAdvance
                      ? 'border-[#e3c07d]/60 text-[#e3c07d] bg-[#e3c07d]/10'
                      : 'border-white/20 text-white/60 hover:text-white'
                  }`}
                >
                  {autoAdvance ? 'Auto Reel: ON' : 'Loop Clip'}
                </button>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleStep(-1)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                  aria-label="Previous clip"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleStep(1)}
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-[#e3c07d] hover:text-[#141210] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Next clip"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* 4-Scene Thumbnail Filmstrip */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {AI_CINEMA_CLIPS.map((clip, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <button
                  key={clip.id}
                  onClick={() => {
                    setActiveIndex(idx);
                    setIsPlaying(true);
                  }}
                  className={`group relative w-32 sm:w-36 h-20 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                    isCurrent
                      ? 'border-[#e3c07d] scale-[1.03] shadow-2xl'
                      : 'border-white/20 opacity-75 hover:opacity-100 hover:border-white/50'
                  }`}
                >
                  <img src={clip.posterSrc} alt={clip.shortLabel} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <span className="absolute bottom-1.5 left-2 right-2 text-left text-[10px] font-semibold tracking-[0.1em] uppercase text-white truncate">
                    {clip.shortLabel}
                  </span>
                  {isCurrent && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#e3c07d] animate-pulse" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

