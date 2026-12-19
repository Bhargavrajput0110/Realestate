import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Box,
  ChevronLeft,
  ChevronRight,
  Footprints,
  Images,
  Sparkles,
} from 'lucide-react';
import { ELLEMENTO_RENDERS, RenderCategory } from '../data/ellementoGallery';
import { ResidenceFloor } from '../data/residences';

interface RealRendersShowcaseProps {
  floor: ResidenceFloor;
  initialCategory?: RenderCategory;
  onBackToHero: () => void;
  onSwitchTo3D: (mode: 'dollhouse' | 'walkthrough' | 'fpv') => void;
  onOpenBooking: () => void;
}

export const RealRendersShowcase: React.FC<RealRendersShowcaseProps> = ({
  floor,
  initialCategory = 'all',
  onBackToHero,
  onSwitchTo3D,
  onOpenBooking,
}) => {
  const [category, setCategory] = useState<RenderCategory>(initialCategory);
  const [activeIndex, setActiveIndex] = useState(0);

  const filtered =
    category === 'all'
      ? ELLEMENTO_RENDERS
      : ELLEMENTO_RENDERS.filter((item) => item.category === category);

  const current = filtered[activeIndex] ?? filtered[0];

  useEffect(() => {
    setActiveIndex(0);
  }, [category]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % filtered.length);
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      } else if (e.key === 'Escape') {
        onBackToHero();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [filtered.length, onBackToHero]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0c0d11] select-none">
      {/* Full-Bleed 4K Client Render Background */}
      <img
        key={current.id}
        src={current.src}
        alt={current.title}
        className="w-full h-full object-cover transition-all duration-700 animate-fade-up"
      />

      {/* Subtle architectural vignette so HUD & cards stay ultra-crisp */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#090a0e]/85 via-transparent to-[#090a0e]/50 pointer-events-none" />

      {/* ===================== TOP NAVIGATION BAR ===================== */}
      <div className="fixed top-0 inset-x-0 z-20 flex items-center justify-between gap-3 p-4 sm:p-6 lg:p-8 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
          <button
            onClick={onBackToHero}
            className="glass-dark text-white hover:bg-[#e3c07d] hover:text-[#141210] px-3.5 py-2 rounded-full text-[11px] font-medium tracking-[0.14em] uppercase inline-flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Tower</span>
          </button>

          <div className="glass-dark px-4 py-2 rounded-full text-[11px] font-semibold tracking-[0.16em] uppercase inline-flex items-center gap-2 text-white">
            <span className="text-[#e3c07d]">ELLEMENTO</span>
            <span className="text-white/30">·</span>
            <span>Real Renders</span>
          </div>
        </div>

        {/* Center: Category Filter Pills */}
        <div className="pointer-events-auto hidden md:flex items-center glass-dark p-1 rounded-full">
          {(
            [
              { id: 'all', label: `All (${ELLEMENTO_RENDERS.length})` },
              { id: 'interiors', label: 'Interiors & Duplex' },
              { id: 'architecture', label: 'Architecture' },
              { id: 'amenities', label: 'Club & Amenities' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setCategory(tab.id)}
              className={`px-3.5 py-1.5 rounded-full text-[10px] font-medium tracking-[0.12em] uppercase transition-all cursor-pointer ${
                category === tab.id
                  ? 'bg-[#e3c07d] text-[#141210] shadow-sm'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Right: Jump to 3D Interactive Mode + Inquire */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            onClick={() => onSwitchTo3D('dollhouse')}
            className="glass-dark text-white hover:bg-white hover:text-[#141210] px-3.5 py-2 rounded-full text-[10px] font-semibold tracking-[0.14em] uppercase inline-flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Box className="w-3.5 h-3.5 text-[#e3c07d]" />
            <span className="hidden sm:inline">3D Floorplan</span>
          </button>
          <button
            onClick={() => onSwitchTo3D('fpv')}
            className="glass-dark text-white hover:bg-[#e3c07d] hover:text-[#141210] px-3.5 py-2 rounded-full text-[10px] font-semibold tracking-[0.14em] uppercase inline-flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Footprints className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Free Walk</span>
          </button>
          <button
            onClick={onOpenBooking}
            className="bg-[#e3c07d] hover:bg-[#f0d39a] text-[#141210] px-4 py-2 rounded-full text-[10px] font-semibold tracking-[0.14em] uppercase transition-colors shadow-lg cursor-pointer"
          >
            Inquire
          </button>
        </div>
      </div>

      {/* ===================== BOTTOM OVERLAY: EDITORIAL CARD + FILMSTRIP ===================== */}
      <div className="fixed bottom-0 inset-x-0 z-20 p-4 sm:p-6 lg:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-4 pointer-events-none">
        {/* Bottom-Left Editorial Info Card */}
        <div
          key={current.id}
          className="pointer-events-auto glass-dark rounded-2xl p-5 sm:p-6 w-full max-w-[390px] text-white animate-fade-up"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.22em] uppercase text-[#e3c07d]">
              <Sparkles className="w-3 h-3" />
              {current.eyebrow}
            </span>
            <span className="text-[10px] font-medium tracking-[0.16em] text-white/55">
              {String(activeIndex + 1).padStart(2, '0')} / {String(filtered.length).padStart(2, '0')}
            </span>
          </div>

          <h2 className="font-serif-editorial text-2xl sm:text-[30px] leading-[1.1] font-light text-white mb-2">
            {current.title}
          </h2>

          <p className="text-xs leading-relaxed text-white/75 mb-4">{current.description}</p>

          <div className="flex flex-wrap gap-1.5 mb-4">
            {current.specs.map((spec) => (
              <span
                key={spec}
                className="px-2.5 py-1 rounded-full bg-white/10 text-[10px] font-medium tracking-[0.06em] text-white/90"
              >
                {spec}
              </span>
            ))}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-white/12">
            <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.14em] uppercase text-white/55">
              <Images className="w-3.5 h-3.5 text-[#e3c07d]" />
              Level {floor.levelLabel} · {floor.name}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() =>
                  setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length)
                }
                className="w-8 h-8 rounded-full border border-white/20 hover:bg-white hover:text-[#141210] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Previous render"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setActiveIndex((prev) => (prev + 1) % filtered.length)}
                className="w-8 h-8 rounded-full bg-[#e3c07d] hover:bg-[#f0d39a] text-[#141210] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Next render"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom-Right Thumbnail Filmstrip */}
        <div className="pointer-events-auto glass-dark rounded-2xl p-2 flex items-center gap-2 overflow-x-auto no-scrollbar max-w-full lg:max-w-[54vw]">
          {filtered.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={item.id}
                onClick={() => setActiveIndex(idx)}
                className={`relative shrink-0 w-20 h-14 sm:w-24 sm:h-16 rounded-xl overflow-hidden transition-all cursor-pointer ${
                  active
                    ? 'ring-2 ring-[#e3c07d] scale-[1.03] opacity-100'
                    : 'opacity-55 hover:opacity-90'
                }`}
                title={item.title}
              >
                <img
                  src={item.src}
                  alt={item.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

