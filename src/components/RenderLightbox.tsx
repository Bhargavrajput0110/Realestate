import React, { useEffect } from 'react';
import { ArrowLeft, Box, Sparkles } from 'lucide-react';
import { ResidenceFloor } from '../data/residences';

interface RenderLightboxProps {
  render: { src: string; title: string; subtitle?: string } | null;
  floor: ResidenceFloor;
  onClose: () => void;
  onOpenBooking: () => void;
}

export const RenderLightbox: React.FC<RenderLightboxProps> = ({
  render,
  floor,
  onClose,
  onOpenBooking,
}) => {
  useEffect(() => {
    if (!render) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [render, onClose]);

  if (!render) return null;

  return (
    <div className="fixed inset-0 z-40 bg-[#090a0f] select-none animate-fade-up">
      <img
        src={render.src}
        alt={render.title}
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#090a0f]/80 via-transparent to-[#090a0f]/55 pointer-events-none" />

      {/* Top Bar */}
      <div className="fixed top-0 inset-x-0 p-5 sm:p-8 flex items-center justify-between gap-3">
        <button
          onClick={onClose}
          className="bg-white hover:bg-[#e3c07d] text-[#141210] px-5 py-2.5 rounded-full text-[11px] font-semibold tracking-[0.16em] uppercase inline-flex items-center gap-2 shadow-2xl transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to 3D Residence
        </button>

        <div className="hidden sm:flex items-center gap-2 glass-dark px-4 py-2 rounded-full text-[10px] tracking-[0.2em] uppercase text-white/90">
          <Sparkles className="w-3.5 h-3.5 text-[#e3c07d]" />
          <span>Official V-Ray 4K Render · Level {floor.levelLabel}</span>
        </div>

        <button
          onClick={onOpenBooking}
          className="bg-[#e3c07d] hover:bg-[#f0d39a] text-[#141210] px-4 py-2.5 rounded-full text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer"
        >
          Inquire
        </button>
      </div>

      {/* Bottom Caption */}
      <div className="fixed bottom-0 inset-x-0 p-5 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="glass-dark rounded-2xl p-5 max-w-md text-white">
          <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#e3c07d] block mb-1">
            {floor.configBadge} · {floor.totalSqft}
          </span>
          <h3 className="font-serif-editorial text-2xl sm:text-3xl font-light leading-tight">
            {render.title}
          </h3>
          {render.subtitle && (
            <p className="text-xs text-white/75 mt-1.5 leading-relaxed">{render.subtitle}</p>
          )}
        </div>

        <button
          onClick={onClose}
          className="glass-dark text-white hover:bg-white hover:text-[#141210] px-5 py-3 rounded-full text-[11px] font-semibold tracking-[0.16em] uppercase inline-flex items-center gap-2 self-start sm:self-end transition-all cursor-pointer"
        >
          <Box className="w-4 h-4 text-[#e3c07d]" />
          Return to 3D Walk (Esc)
        </button>
      </div>
    </div>
  );
};

