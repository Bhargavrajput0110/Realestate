import React, { useMemo, useState } from 'react';
import {
  Building2,
  Car,
  Compass,
  GraduationCap,
  HeartPulse,
  MapPin,
  Navigation,
  Plane,
  ShoppingBag,
  Sparkles,
  Trees,
  X,
} from 'lucide-react';
import { luxurySound } from '../utils/luxurySound';

type LandmarkCategory = 'all' | 'nature' | 'education' | 'healthcare' | 'lifestyle' | 'transit';

interface ConnectivityLandmark {
  id: string;
  name: string;
  category: Exclude<LandmarkCategory, 'all'>;
  driveTime: string;
  distanceKm: string;
  description: string;
  /** Percentage position on the radial aerial map (ELLEMENTO is at 50, 50) */
  x: number;
  y: number;
  highlight?: boolean;
}

const SEVASI_LANDMARKS: ConnectivityLandmark[] = [
  {
    id: 'sevasi-lake',
    name: 'Sevasi Lakefront',
    category: 'nature',
    driveTime: '1 min',
    distanceKm: '0.2 km',
    description: 'Unobstructed permanent lakefront promenade & green sanctuary directly facing ELLEMENTO.',
    x: 41,
    y: 37,
    highlight: true,
  },
  {
    id: 'gotri-arterial',
    name: 'Gotri–Sevasi 40m Arterial',
    category: 'transit',
    driveTime: '2 min',
    distanceKm: '0.6 km',
    description: 'Direct 40-metre boulevard connecting West Vadodara to Ring Road & Expressway.',
    x: 61,
    y: 44,
  },
  {
    id: 'navrachana',
    name: 'Navrachana International',
    category: 'education',
    driveTime: '4 min',
    distanceKm: '1.9 km',
    description: 'Premier IB & Cambridge international campus right off Sevasi–Bhayli road.',
    x: 34,
    y: 62,
    highlight: true,
  },
  {
    id: 'bright-day',
    name: 'Bright Day & DPS West',
    category: 'education',
    driveTime: '6 min',
    distanceKm: '2.8 km',
    description: 'Leading CBSE schooling cluster serving Vadodara’s West residential belt.',
    x: 24,
    y: 48,
  },
  {
    id: 'bhailal-amin',
    name: 'Bhailal Amin Hospital',
    category: 'healthcare',
    driveTime: '8 min',
    distanceKm: '4.1 km',
    description: 'Multi-specialty tertiary care hospital & 24×7 cardiac/trauma center.',
    x: 72,
    y: 33,
    highlight: true,
  },
  {
    id: 'sterling',
    name: 'Sterling Hospital Gotri',
    category: 'healthcare',
    driveTime: '9 min',
    distanceKm: '4.6 km',
    description: 'Super-specialty healthcare hub along Race Course–Gotri corridor.',
    x: 77,
    y: 49,
  },
  {
    id: 'inorbit-mall',
    name: 'Inorbit Mall & Fine Dining',
    category: 'lifestyle',
    driveTime: '11 min',
    distanceKm: '5.4 km',
    description: 'Luxury retail, multiplex cinema, and gourmet cafes on Gorwa–Subhanpura belt.',
    x: 68,
    y: 22,
    highlight: true,
  },
  {
    id: 'alkapuri-club',
    name: 'Alkapuri & Race Course',
    category: 'lifestyle',
    driveTime: '12 min',
    distanceKm: '6.2 km',
    description: 'Vadodara’s iconic social clubs, boutiques, and luxury hospitality district.',
    x: 80,
    y: 64,
  },
  {
    id: 'priya-lakes',
    name: 'Bhayli Golf & Greens',
    category: 'nature',
    driveTime: '7 min',
    distanceKm: '3.4 km',
    description: 'Lush western green belt, wellness trails, and private sports clubs.',
    x: 28,
    y: 74,
  },
  {
    id: 'vadodara-rail',
    name: 'Vadodara Junction',
    category: 'transit',
    driveTime: '15 min',
    distanceKm: '7.8 km',
    description: 'Major Western Railway & upcoming Mumbai–Ahmedabad Bullet Train hub.',
    x: 83,
    y: 78,
  },
  {
    id: 'vadodara-airport',
    name: 'Vadodara Airport (BDQ)',
    category: 'transit',
    driveTime: '22 min',
    distanceKm: '12.4 km',
    description: 'Direct daily flights to Mumbai, Delhi, Bengaluru & Hyderabad.',
    x: 86,
    y: 26,
    highlight: true,
  },
  {
    id: 'laxmi-vilas',
    name: 'Laxmi Vilas Palace',
    category: 'lifestyle',
    driveTime: '16 min',
    distanceKm: '8.5 km',
    description: 'Heritage royal estate, golf course & cultural landmark of Vadodara.',
    x: 60,
    y: 82,
  },
];

const CATEGORIES: { id: LandmarkCategory; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'all', label: 'All Landmarks', icon: Compass },
  { id: 'nature', label: 'Lake & Nature', icon: Trees },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'healthcare', label: 'Healthcare', icon: HeartPulse },
  { id: 'lifestyle', label: 'Lifestyle', icon: ShoppingBag },
  { id: 'transit', label: 'Transit & Air', icon: Plane },
];

interface SevasiConnectivityMapModalProps {
  open: boolean;
  onClose: () => void;
  onOpenBooking?: () => void;
}

export const SevasiConnectivityMapModal: React.FC<SevasiConnectivityMapModalProps> = ({
  open,
  onClose,
  onOpenBooking,
}) => {
  const [category, setCategory] = useState<LandmarkCategory>('all');
  const [selectedId, setSelectedId] = useState<string>('sevasi-lake');
  const [mapMode, setMapMode] = useState<'aerial' | 'satellite'>('aerial');

  const visibleLandmarks = useMemo(
    () => (category === 'all' ? SEVASI_LANDMARKS : SEVASI_LANDMARKS.filter((l) => l.category === category)),
    [category]
  );

  const selected = useMemo(
    () => visibleLandmarks.find((l) => l.id === selectedId) ?? visibleLandmarks[0] ?? SEVASI_LANDMARKS[0],
    [visibleLandmarks, selectedId]
  );

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[75] bg-[#080706]/95 backdrop-blur-2xl flex flex-col text-white select-none animate-fade-in">
      {/* Top Header Bar */}
      <div className="px-5 sm:px-7 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-[#0c0b09]/80">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-full bg-[#e6c47a]/15 border border-[#e6c47a]/50 flex items-center justify-center shrink-0">
            <Navigation className="w-4 h-4 text-[#e6c47a]" />
          </div>
          <div className="min-w-0">
            <div className="text-[9px] font-semibold tracking-[0.26em] uppercase text-[#e6c47a]">
              Aerial Connectivity · Sevasi Lakefront, Vadodara
            </div>
            <h2 className="font-serif-editorial text-xl sm:text-2xl font-light text-white leading-tight truncate">
              Raamah ELLEMENTO Neighbourhood Radar
            </h2>
          </div>
        </div>

        {/* Aerial Radar vs Live Google Satellite Toggle */}
        <div className="flex items-center gap-2">
          <div className="flex items-center p-0.5 rounded-full bg-white/[0.06] border border-white/12">
            <button
              type="button"
              onClick={() => setMapMode('aerial')}
              className={`px-3 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.12em] uppercase cursor-pointer transition-all ${
                mapMode === 'aerial' ? 'bg-[#e6c47a] text-[#14110c]' : 'text-white/75 hover:text-white'
              }`}
            >
              Aerial Radar
            </button>
            <button
              type="button"
              onClick={() => setMapMode('satellite')}
              className={`px-3 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.12em] uppercase cursor-pointer transition-all ${
                mapMode === 'satellite' ? 'bg-[#e6c47a] text-[#14110c]' : 'text-white/75 hover:text-white'
              }`}
            >
              Live Satellite
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center cursor-pointer transition-colors"
            aria-label="Close Connectivity Map"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Category Filter Strip */}
      <div className="px-5 sm:px-7 py-2.5 border-b border-white/10 bg-[#0b0a08]/90 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {CATEGORIES.map(({ id, label, icon: Icon }) => {
          const active = category === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                luxurySound.playFloorTick(12);
                setCategory(id);
                setMapMode('aerial');
              }}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.12em] uppercase whitespace-nowrap cursor-pointer border transition-all ${
                active
                  ? 'bg-[#e6c47a] text-[#14110c] border-[#f2d590]'
                  : 'bg-white/[0.04] hover:bg-white/10 text-white/80 border-white/10'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          );
        })}
      </div>

      {/* Main Split View: Interactive Aerial Radar + Right Landmark Directory */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1fr_340px]">
        {/* Left: Interactive Map Stage */}
        <div className="relative overflow-hidden bg-[#0a0c10]">
          {mapMode === 'satellite' ? (
            <iframe
              title="Raamah ELLEMENTO Sevasi Satellite Map"
              src="https://maps.google.com/maps?q=Sevasi,+Vadodara,+Gujarat&t=k&z=14&ie=UTF8&iwloc=&output=embed"
              className="w-full h-full border-0 brightness-90 contrast-105"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : (
            <>
              {/* Stylized Aerial Sevasi Backdrop */}
              <img
                src="/ellemento-drone/drone_completed_dusk.jpg"
                alt="Sevasi Aerial Map Backdrop"
                className="absolute inset-0 w-full h-full object-cover opacity-28 scale-110 blur-[2px] saturate-75 pointer-events-none"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle at 50% 50%, rgba(230,196,122,0.12) 0%, rgba(10,12,16,0.75) 55%, rgba(8,8,10,0.94) 100%)',
                }}
              />

              {/* Concentric Travel-Time Radar Rings + Laser Vectors */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                {[14, 27, 40].map((r, i) => (
                  <circle
                    key={r}
                    cx="50"
                    cy="50"
                    r={r}
                    fill="none"
                    stroke="rgba(230,196,122,0.22)"
                    strokeWidth="0.18"
                    strokeDasharray={i === 0 ? undefined : '0.8 0.8'}
                  />
                ))}

                {/* Connecting Laser Arcs from ELLEMENTO (50,50) to visible landmarks */}
                {visibleLandmarks.map((lm) => {
                  const isSel = lm.id === selected.id;
                  return (
                    <line
                      key={lm.id}
                      x1="50"
                      y1="50"
                      x2={lm.x}
                      y2={lm.y}
                      stroke={isSel ? 'rgba(242,213,144,0.92)' : 'rgba(255,255,255,0.16)'}
                      strokeWidth={isSel ? '0.35' : '0.15'}
                      strokeDasharray={isSel ? undefined : '0.6 0.6'}
                    />
                  );
                })}
              </svg>

              {/* Ring Distance Labels */}
              <div className="absolute left-1/2 top-[36%] -translate-x-1/2 text-[9px] tracking-[0.22em] uppercase text-[#e6c47a]/65 pointer-events-none">
                5 Min Radius
              </div>
              <div className="absolute left-1/2 top-[23%] -translate-x-1/2 text-[9px] tracking-[0.22em] uppercase text-[#e6c47a]/50 pointer-events-none">
                10 Min Radius
              </div>
              <div className="absolute left-1/2 top-[10%] -translate-x-1/2 text-[9px] tracking-[0.22em] uppercase text-[#e6c47a]/40 pointer-events-none">
                15–20 Min Radius
              </div>

              {/* Center Pulsing RAAMAH ELLEMENTO Hub */}
              <div
                style={{ left: '50%', top: '50%' }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center pointer-events-none"
              >
                <span className="absolute w-20 h-20 rounded-full bg-[#e6c47a]/20 animate-ping" />
                <div className="relative px-4 py-2 rounded-full bg-gradient-to-r from-[#e6c47a] to-[#c8a45d] text-[#14110c] shadow-[0_0_36px_rgba(230,196,122,0.75)] flex items-center gap-1.5 border border-[#fff2cf]">
                  <Building2 className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-bold tracking-[0.2em] uppercase whitespace-nowrap">
                    ELLEMENTO
                  </span>
                </div>
                <span className="mt-1 px-2 py-0.5 rounded-full bg-[#0b0a08]/85 text-[8.5px] tracking-[0.18em] uppercase text-[#f2d590] border border-[#e6c47a]/35">
                  Sevasi Lakefront
                </span>
              </div>

              {/* Interactive Glowing Landmark Pins */}
              {visibleLandmarks.map((lm) => {
                const isSel = lm.id === selected.id;
                return (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={() => {
                      luxurySound.playFloorTick(15);
                      setSelectedId(lm.id);
                    }}
                    style={{ left: `${lm.x}%`, top: `${lm.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 group flex flex-col items-center gap-1 cursor-pointer transition-transform duration-200 ${
                      isSel ? 'scale-110 z-30' : 'hover:scale-105'
                    }`}
                  >
                    <div
                      className={`px-2.5 py-1 rounded-full backdrop-blur-xl border shadow-xl whitespace-nowrap flex items-center gap-1.5 transition-all ${
                        isSel
                          ? 'bg-[#e6c47a] text-[#14110c] border-[#fff2cf] shadow-[0_0_24px_rgba(230,196,122,0.6)]'
                          : 'bg-[#0d0c0a]/82 text-white/95 border-white/18 hover:border-[#e6c47a]/70'
                      }`}
                    >
                      <span className="text-[9.5px] font-semibold tracking-[0.06em]">{lm.name}</span>
                      <span
                        className={`text-[8.5px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full ${
                          isSel ? 'bg-[#14110c]/15 text-[#14110c]' : 'bg-[#e6c47a]/15 text-[#f2d590]'
                        }`}
                      >
                        {lm.driveTime}
                      </span>
                    </div>
                    <span
                      className={`w-2.5 h-2.5 rounded-full border ${
                        isSel
                          ? 'bg-[#fff2cf] border-[#e6c47a] ring-4 ring-[#e6c47a]/40'
                          : 'bg-[#e6c47a] border-white/70 ring-2 ring-[#e6c47a]/25'
                      }`}
                    />
                  </button>
                );
              })}

              {/* Bottom-Left Active Landmark Spotlight Card */}
              <div className="absolute bottom-5 left-5 right-5 sm:right-auto sm:w-[340px] z-30 rounded-2xl bg-[#0d0c0a]/85 border border-[#e6c47a]/40 backdrop-blur-2xl p-4 shadow-2xl">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[9px] font-bold tracking-[0.22em] uppercase text-[#e6c47a] flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    Selected Destination
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#e6c47a]/15 border border-[#e6c47a]/35 text-[10px] font-bold text-[#f2d590] flex items-center gap-1">
                    <Car className="w-3 h-3" />
                    {selected.driveTime} · {selected.distanceKm}
                  </span>
                </div>
                <h3 className="font-serif-editorial text-xl font-light text-white mt-1.5">
                  {selected.name}
                </h3>
                <p className="text-xs text-white/75 leading-relaxed mt-1">{selected.description}</p>
              </div>
            </>
          )}
        </div>

        {/* Right: Touch-Friendly Landmark Directory */}
        <aside className="hidden lg:flex flex-col border-l border-white/10 bg-[#0b0a08]/95 min-h-0">
          <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#e6c47a]">
              {visibleLandmarks.length} Key Destinations
            </span>
            <span className="text-[9px] tracking-[0.16em] uppercase text-white/50">Tap to Locate</span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-white/[0.07]">
            {visibleLandmarks.map((lm) => {
              const isSel = lm.id === selected.id;
              return (
                <button
                  key={lm.id}
                  type="button"
                  onClick={() => {
                    luxurySound.playFloorTick(14);
                    setSelectedId(lm.id);
                    setMapMode('aerial');
                  }}
                  className={`w-full text-left px-5 py-3.5 transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                    isSel ? 'bg-[#e6c47a]/12' : 'hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <MapPin className={`w-3.5 h-3.5 shrink-0 ${isSel ? 'text-[#e6c47a]' : 'text-white/45'}`} />
                      <span className={`text-xs font-semibold truncate ${isSel ? 'text-[#f7e1b0]' : 'text-white'}`}>
                        {lm.name}
                      </span>
                    </div>
                    <p className="text-[10.5px] text-white/60 leading-snug mt-1 line-clamp-2">
                      {lm.description}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-bold text-[#e6c47a] whitespace-nowrap">{lm.driveTime}</div>
                    <div className="text-[9.5px] text-white/50 whitespace-nowrap">{lm.distanceKm}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {onOpenBooking && (
            <div className="p-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenBooking();
                }}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#e2c27e] to-[#c8a45d] hover:from-[#ecd299] hover:to-[#d8b46d] text-[#14110c] text-[10px] font-bold tracking-[0.18em] uppercase cursor-pointer shadow-lg transition-all"
              >
                Book Site Visit to Sevasi
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
