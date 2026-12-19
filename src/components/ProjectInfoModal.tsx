import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Compass,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { RESIDENCE_FLOORS } from '../data/residences';

interface ProjectInfoModalProps {
  open: boolean;
  onClose: () => void;
  onOpenBooking: () => void;
}

type TabId = 'plans' | 'amenities' | 'specs' | 'rera';

const GROUND_AMENITIES = [
  { name: 'Grand Entrance Foyer', size: "37'-9\" × 17'-3\"" },
  { name: 'Swimming Pool', size: "18'-0\" × 30'-0\"" },
  { name: "Kid's Pool", size: "18'-0\" × 8'-0\"" },
  { name: 'Café Deck', size: "12' Wide" },
  { name: 'Landscaped Garden', size: "73'-7.5\" × 45'-5.5\"" },
  { name: 'Multi-Purpose Court', size: "35'-0\" × 57'-8.5\"" },
  { name: 'Kids Play Area', size: "20'-0\" × 45'-5.5\"" },
  { name: 'Gymnasium', size: "37'-1.5\" × 32'-4.5\"" },
  { name: 'Multi-Purpose Hall', size: "57'-0\" × 32'-4.5\"" },
  { name: 'T.T. / Air Hockey / Snooker', size: "21'-3\" × 35'-6\"" },
  { name: 'Indoor Games Lounge', size: "21'-3\" × 35'-6\"" },
  { name: 'Wellness Spa', size: "10'-6\" × 6'-4.5\"" },
];

const TERRACE_AMENITIES = [
  { name: 'Sky Yoga Pavilion (21st Fl.)', size: "35'-4.5\" × 16'-0\"" },
  { name: 'Zumba Studio (21st Fl.)', size: "35'-4.5\" × 16'-0\"" },
  { name: 'Dual Sky Lounges (21st Fl.)', size: "35'-4.5\" × 16'-0\"" },
  { name: 'Panoramic Sitting Decks', size: "36'-1.5\" × 15'-3\"" },
];

const SPECIFICATIONS = [
  {
    title: 'Structure',
    detail: 'Earthquake-resistant RCC frame structure with high-quality AAC block masonry & plaster.',
  },
  {
    title: 'Floors',
    detail: 'GVT / Double-Charged Vitrified Tiles in all apartments & penthouses; anti-skid tiles in balconies & wash areas.',
  },
  {
    title: 'Sanitary & Fixtures',
    detail: 'Grohe / Hansgrohe / Duravit / Vitra / Toto or equivalent luxury CP fittings & sanitaryware.',
  },
  {
    title: 'Kitchen',
    detail: 'Natural / artificial premium stone platform with quartz / S.S. sink and designer ceramic dado up to 4 ft.',
  },
  {
    title: 'Doors & Windows',
    detail: 'Veneer-finished main door, stone-frame laminated internal doors, powder-coated aluminium or uPVC sections.',
  },
  {
    title: 'Value-Added Features',
    detail: 'Minimum 3 allotted car parks, 8 KW solar for common areas, water softening plant, rainwater harvesting, servant quarter for each residence, 24/7 CCTV & fire hydrants.',
  },
];

const PAYMENT_SCHEDULE = [
  { stage: 'Booking', pct: '10%' },
  { stage: 'Work Starts', pct: '10%' },
  { stage: 'Plinth', pct: '15%' },
  { stage: 'G.F. Slab', pct: '10%' },
  { stage: 'Every 3 Floor Slab', pct: '5% – 5%' },
  { stage: 'Masonry Work', pct: '05%' },
  { stage: 'Plaster', pct: '05%' },
  { stage: 'Flooring & Finishing', pct: '05%' },
  { stage: 'Before Possession', pct: '05%' },
];

export const ProjectInfoModal: React.FC<ProjectInfoModalProps> = ({
  open,
  onClose,
  onOpenBooking,
}) => {
  const [tab, setTab] = useState<TabId>('plans');

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
      <div className="relative w-full max-w-4xl max-h-[88vh] flex flex-col rounded-3xl bg-[#111319] border border-white/15 text-white shadow-2xl overflow-hidden animate-fade-up">
        {/* Header */}
        <div className="flex items-start justify-between px-6 sm:px-8 pt-6 pb-4 border-b border-white/10">
          <div>
            <span className="text-[10px] tracking-[0.26em] uppercase text-[#e3c07d] block mb-1">
              Raamah Group × Imperial Luxury Real Estate
            </span>
            <h3 className="font-serif-editorial text-3xl sm:text-4xl font-light leading-none">
              Raamah ELLEMENTO · Official Dossier
            </h3>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full border border-white/15 hover:border-[#e3c07d] hover:text-[#e3c07d] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close brochure dossier"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1.5 px-6 sm:px-8 py-3 border-b border-white/10 overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'plans', label: '4 Floor Plans', Icon: Building2 },
              { id: 'amenities', label: 'Club & 21st Terrace', Icon: Sparkles },
              { id: 'specs', label: 'Specifications', Icon: Wrench },
              { id: 'rera', label: 'Location & RERA', Icon: ShieldCheck },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`px-4 py-2 rounded-full text-[11px] font-medium tracking-[0.12em] uppercase inline-flex items-center gap-1.5 transition-all shrink-0 cursor-pointer ${
                tab === id
                  ? 'bg-[#e3c07d] text-[#12110f]'
                  : 'bg-white/5 text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-5 space-y-5">
          {tab === 'plans' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {RESIDENCE_FLOORS.filter((f) =>
                ['level-05', 'level-08', 'level-14', 'level-20'].includes(f.id)
              ).map((plan) => (
                <div
                  key={plan.id}
                  className="rounded-2xl bg-white/[0.04] border border-white/10 p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[10px] tracking-[0.2em] uppercase text-[#e3c07d]">
                        {plan.floorRange}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-[10px] text-white/85">
                        {plan.configBadge}
                      </span>
                    </div>
                    <h4 className="font-serif-editorial text-2xl font-light text-white mb-2">
                      {plan.name}
                    </h4>

                    <div className="grid grid-cols-3 gap-2 py-2.5 mb-3 border-y border-white/10 text-xs">
                      <div>
                        <span className="text-[9px] uppercase tracking-[0.14em] text-white/45 block">
                          Total Area
                        </span>
                        <span className="text-[#ebd09c] font-semibold">{plan.totalSqft}</span>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase tracking-[0.14em] text-white/45 block">
                          RERA Carpet
                        </span>
                        <span className="text-white/90 font-medium">{plan.reraCarpetSqft}</span>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase tracking-[0.14em] text-white/45 block">
                          Balcony / Wash
                        </span>
                        <span className="text-white/90 font-medium">{plan.balconySqft}</span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      {plan.keyRooms.map((r) => (
                        <div key={r.name} className="flex items-center justify-between text-xs">
                          <span className="text-white/65">{r.name}</span>
                          <span className="text-white/90 font-mono text-[11px]">{r.dims}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'amenities' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-[11px] tracking-[0.22em] uppercase text-[#e3c07d] mb-3">
                  Ground Floor Podium & Club Amenities
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                  {GROUND_AMENITIES.map((item) => (
                    <div
                      key={item.name}
                      className="rounded-xl bg-white/[0.04] border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-2"
                    >
                      <span className="text-xs text-white/90">{item.name}</span>
                      <span className="text-[10px] font-mono text-[#e3c07d] shrink-0">
                        {item.size}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-[11px] tracking-[0.22em] uppercase text-[#e3c07d] mb-3">
                  21st Floor Sky Terrace Amenities
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {TERRACE_AMENITIES.map((item) => (
                    <div
                      key={item.name}
                      className="rounded-xl bg-[#e3c07d]/10 border border-[#e3c07d]/30 px-4 py-3 flex items-center justify-between gap-2"
                    >
                      <span className="text-xs font-medium text-white">{item.name}</span>
                      <span className="text-[11px] font-mono text-[#f0d39a]">{item.size}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'specs' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SPECIFICATIONS.map((spec) => (
                <div
                  key={spec.title}
                  className="rounded-2xl bg-white/[0.04] border border-white/10 p-4"
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#e3c07d]" />
                    <h4 className="text-xs font-semibold tracking-[0.16em] uppercase text-white">
                      {spec.title}
                    </h4>
                  </div>
                  <p className="text-xs leading-relaxed text-white/70">{spec.detail}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'rera' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-4">
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5 space-y-3">
                  <span className="text-[10px] tracking-[0.22em] uppercase text-[#e3c07d] block">
                    Site Address & Developer
                  </span>
                  <div className="flex items-start gap-2.5 text-xs text-white/85">
                    <MapPin className="w-4 h-4 text-[#e3c07d] shrink-0 mt-0.5" />
                    <span>
                      <strong>RAAMAH LIFESPACE</strong> — &apos;Raamah Ellemento&apos;, Near
                      Greenwood Avalons, Opp. Hanuman Temple, Sevasi, Vadodara 391101
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-white/85">
                    <Phone className="w-4 h-4 text-[#e3c07d] shrink-0" />
                    <span>+91 7698 333 666 · raamahellemento@gmail.com</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-white/75">
                    <Compass className="w-4 h-4 text-[#e3c07d] shrink-0" />
                    <span>
                      Architect: <strong>UNEVEN</strong> · Structural: <strong>A.A. Desai</strong> ·
                      MEPT: <strong>Jhaveri Associates</strong>
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#e3c07d]/10 border border-[#e3c07d]/30 p-4">
                  <span className="text-[10px] tracking-[0.2em] uppercase text-[#e3c07d] block mb-1">
                    RERA Registration (GujRERA)
                  </span>
                  <p className="text-[11px] font-mono text-white/90 break-all">
                    PR/GJ/VADODARA/VADODARA/Vadodara Municipal Corporation/RAA13306/120424/311228
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5">
                <span className="text-[10px] tracking-[0.22em] uppercase text-[#e3c07d] block mb-3">
                  Official Payment Schedule
                </span>
                <div className="space-y-2">
                  {PAYMENT_SCHEDULE.map((row) => (
                    <div
                      key={row.stage}
                      className="flex items-center justify-between text-xs pb-1.5 border-b border-white/8 last:border-0"
                    >
                      <span className="text-white/75">{row.stage}</span>
                      <span className="font-semibold text-[#ebd09c]">{row.pct}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer CTA */}
        <div className="px-6 sm:px-8 py-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 bg-white/[0.02]">
          <span className="text-[11px] text-white/55">
            Prime Residential Location @ Sevasi, Vadodara · www.raamah.in
          </span>
          <button
            onClick={() => {
              onClose();
              onOpenBooking();
            }}
            className="bg-[#e3c07d] hover:bg-[#f0d39a] text-[#141210] px-5 py-2.5 rounded-full text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer"
          >
            Schedule Site Visit
          </button>
        </div>
      </div>
    </div>
  );
};

