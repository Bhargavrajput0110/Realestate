import React, { useState } from 'react';
import {
  Clock,
  ExternalLink,
  GraduationCap,
  HeartPulse,
  MapPin,
  Navigation,
  Sparkles,
  X,
} from 'lucide-react';
import { LandmarkCategory, SEVASI_LANDMARKS } from '../data/finishesAndUnits';

interface LocationMapModalProps {
  open: boolean;
  onClose: () => void;
  onOpenBooking: () => void;
}

const ELLEMENTO_POS = { x: 26, y: 36 };

export const LocationMapModal: React.FC<LocationMapModalProps> = ({
  open,
  onClose,
  onOpenBooking,
}) => {
  const [category, setCategory] = useState<LandmarkCategory>('all');
  const [selectedId, setSelectedId] = useState<string>(SEVASI_LANDMARKS[0].id);

  if (!open) return null;

  const visible =
    category === 'all'
      ? SEVASI_LANDMARKS
      : SEVASI_LANDMARKS.filter((l) => l.category === category);

  const activeLandmark =
    visible.find((l) => l.id === selectedId) ?? visible[0] ?? SEVASI_LANDMARKS[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="relative w-full max-w-5xl max-h-[90vh] flex flex-col rounded-3xl bg-[#0f1117] border border-white/15 text-white shadow-2xl overflow-hidden animate-fade-up">
        {/* Header */}
        <div className="flex items-start justify-between px-6 sm:px-8 pt-6 pb-4 border-b border-white/10">
          <div>
            <span className="text-[10px] tracking-[0.26em] uppercase text-[#e3c07d] block mb-1">
              Prime Residential Location · Sevasi, Vadodara
            </span>
            <h3 className="font-serif-editorial text-3xl sm:text-4xl font-light leading-none">
              Connectivity &amp; Neighbourhood Map
            </h3>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full border border-white/15 hover:border-[#e3c07d] hover:text-[#e3c07d] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close location map"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Filters */}
        <div className="flex items-center justify-between gap-3 px-6 sm:px-8 py-3 border-b border-white/10 flex-wrap">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'all', label: 'All Landmarks', Icon: Sparkles },
                { id: 'education', label: 'Schools & Uni', Icon: GraduationCap },
                { id: 'healthcare', label: 'Healthcare', Icon: HeartPulse },
                { id: 'lifestyle', label: 'Lifestyle & Sports', Icon: MapPin },
                { id: 'transit', label: 'City Circles', Icon: Navigation },
              ] as const
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                onClick={() => setCategory(id)}
                className={`px-3.5 py-1.5 rounded-full text-[10px] font-medium tracking-[0.12em] uppercase inline-flex items-center gap-1.5 transition-all shrink-0 cursor-pointer ${
                  category === id
                    ? 'bg-[#e3c07d] text-[#141210]'
                    : 'bg-white/5 text-white/70 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-3 h-3" />
                {label}
              </button>
            ))}
          </div>

          <a
            href="https://www.google.com/maps/search/?api=1&query=Raamah+Ellemento+Sevasi+Vadodara"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#e3c07d] hover:text-[#f5dca8] inline-flex items-center gap-1.5"
          >
            Open in Google Maps
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {/* Main Split: Stylized Architectural Sevasi Map + Landmark Directory */}
        <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 overflow-y-auto">
          {/* Left: Interactive Luxury Architectural SVG Map (Brochure Page 30 Key Plan) */}
          <div className="lg:col-span-7 p-5 sm:p-6 bg-[#13161e] relative flex flex-col justify-between">
            <svg viewBox="0 0 100 62" className="w-full h-auto rounded-2xl bg-[#0d1016] border border-white/10">
              {/* Subtle Sevasi Lake water body */}
              <ellipse cx="26" cy="31" rx="7.5" ry="3.2" fill="rgba(76, 136, 181, 0.22)" stroke="rgba(125, 186, 232, 0.35)" strokeWidth="0.3" />
              <text x="26" y="31.5" fontSize="1.9" fill="#89b8dc" textAnchor="middle" letterSpacing="0.4">
                SEVASI LAKE
              </text>

              {/* Major Arterial Roads (75m Ring Road, Gotri Road, Vasna Road) */}
              <path d="M 32 2 L 32 60" stroke="rgba(255,255,255,0.16)" strokeWidth="1.2" fill="none" />
              <path d="M 5 30 Q 45 26 95 22" stroke="rgba(255,255,255,0.18)" strokeWidth="1.1" fill="none" />
              <path d="M 10 46 Q 55 44 95 40" stroke="rgba(255,255,255,0.12)" strokeWidth="0.9" fill="none" />
              <path d="M 48 4 L 62 58" stroke="rgba(255,255,255,0.1)" strokeWidth="0.8" fill="none" />

              {/* Road Labels */}
              <text x="33.5" y="56" fontSize="1.7" fill="rgba(255,255,255,0.35)" letterSpacing="0.3">
                75 MT. RING ROAD
              </text>
              <text x="64" y="23.5" fontSize="1.7" fill="rgba(255,255,255,0.35)" letterSpacing="0.3">
                GOTRI ROAD
              </text>
              <text x="62" y="42.5" fontSize="1.7" fill="rgba(255,255,255,0.35)" letterSpacing="0.3">
                VASNA ROAD
              </text>

              {/* Animated dashed route line from Raamah Ellemento to Selected Landmark */}
              {activeLandmark && (
                <line
                  x1={ELLEMENTO_POS.x}
                  y1={ELLEMENTO_POS.y}
                  x2={activeLandmark.x}
                  y2={activeLandmark.y}
                  stroke="#e3c07d"
                  strokeWidth="0.6"
                  strokeDasharray="1.6 1.2"
                />
              )}

              {/* Landmark Pins */}
              {visible.map((lm) => {
                const isSelected = lm.id === activeLandmark?.id;
                return (
                  <g
                    key={lm.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedId(lm.id)}
                  >
                    <circle
                      cx={lm.x}
                      cy={lm.y}
                      r={isSelected ? 2.4 : 1.5}
                      fill={isSelected ? '#e3c07d' : '#ffffff'}
                      fillOpacity={isSelected ? 1 : 0.7}
                      stroke="#0d1016"
                      strokeWidth="0.5"
                    />
                    <text
                      x={lm.x}
                      y={lm.y - 2.8}
                      fontSize={isSelected ? '2.2' : '1.8'}
                      fill={isSelected ? '#f4d99e' : 'rgba(255,255,255,0.68)'}
                      textAnchor="middle"
                      fontWeight={isSelected ? '600' : '400'}
                    >
                      {lm.name.split(' ').slice(0, 2).join(' ')}
                    </text>
                  </g>
                );
              })}

              {/* RAAMAH ELLEMENTO Hero Pin */}
              <g transform={`translate(${ELLEMENTO_POS.x}, ${ELLEMENTO_POS.y})`}>
                <circle r="4.5" fill="rgba(227, 192, 125, 0.2)" />
                <circle r="2.2" fill="#e3c07d" stroke="#ffffff" strokeWidth="0.6" />
                <text y="6.2" fontSize="2.3" fill="#e3c07d" textAnchor="middle" fontWeight="700" letterSpacing="0.5">
                  RAAMAH ELLEMENTO
                </text>
              </g>
            </svg>

            {/* Selected Landmark Highlight Footer */}
            {activeLandmark && (
              <div className="mt-4 rounded-2xl bg-white/[0.04] border border-white/10 p-4 flex items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] tracking-[0.2em] uppercase text-[#e3c07d] block">
                    Selected Destination
                  </span>
                  <h4 className="font-serif-editorial text-xl text-white">
                    {activeLandmark.name}
                  </h4>
                  <p className="text-xs text-white/65 mt-0.5">{activeLandmark.note}</p>
                </div>
                <div className="text-right shrink-0">
                  <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#ebd09c]">
                    <Clock className="w-3.5 h-3.5" />
                    {activeLandmark.driveTime}
                  </div>
                  <div className="text-[11px] text-white/50">{activeLandmark.distance}</div>
                </div>
              </div>
            )}
          </div>

          {/* Right: Clickable Landmarks List */}
          <div className="lg:col-span-5 p-5 sm:p-6 border-t lg:border-t-0 lg:border-l border-white/10 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <span className="text-[10px] tracking-[0.22em] uppercase text-white/45 block mb-2">
                Click any landmark to trace route
              </span>
              {visible.map((lm) => {
                const active = lm.id === activeLandmark?.id;
                return (
                  <button
                    key={lm.id}
                    onClick={() => setSelectedId(lm.id)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                      active
                        ? 'bg-[#e3c07d]/15 border-[#e3c07d]/60 text-white'
                        : 'bg-white/[0.03] border-white/8 text-white/75 hover:bg-white/[0.07]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium truncate">{lm.name}</div>
                      <div className="text-[10px] text-white/45 uppercase tracking-[0.12em]">
                        {lm.distance}
                      </div>
                    </div>
                    <span
                      className={`text-xs font-semibold shrink-0 ${
                        active ? 'text-[#ebd09c]' : 'text-white/65'
                      }`}
                    >
                      {lm.driveTime}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
              <div className="text-[11px] text-white/55">
                Near Greenwood Avalons, Sevasi, Vadodara
              </div>
              <button
                onClick={() => {
                  onClose();
                  onOpenBooking();
                }}
                className="bg-[#e3c07d] hover:bg-[#f0d39a] text-[#141210] px-4 py-2 rounded-full text-[10px] font-semibold tracking-[0.15em] uppercase shrink-0 cursor-pointer"
              >
                Book Visit
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

