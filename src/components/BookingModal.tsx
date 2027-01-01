import React, { useState } from 'react';
import { Calendar, CheckCircle2, Download, Mail, MessageCircle, Phone, User, X } from 'lucide-react';
import { ResidenceFloor } from '../data/residences';
import { getFloorInfo } from './TowerElevatorRail';
import { FLOOR_SIGNATURE_NAMES } from './EllementoTowerShowcase';
import { CAD_UNIT_SCHEDULES } from '../data/cadDimensions';

interface BookingModalProps {
  open: boolean;
  floor: ResidenceFloor;
  floorNumber?: number;
  onClose: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({ open, floor, floorNumber, onClose }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [visitType, setVisitType] = useState<'private' | 'virtual'>('private');
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const activeFloorInfo = floorNumber ? getFloorInfo(floorNumber) : null;
  const sig = floorNumber ? FLOOR_SIGNATURE_NAMES[floorNumber] : null;
  const displayLevel = activeFloorInfo ? `Floor ${activeFloorInfo.floorNumber}` : `Level ${floor.levelLabel}`;
  const displayName = sig?.name ?? activeFloorInfo?.unitLabel ?? floor.name;
  const displaySqft = activeFloorInfo?.sqft ?? floor.totalSqft;
  const displayElevation = activeFloorInfo ? `${activeFloorInfo.elevationMeters}m Elevation` : floor.configBadge;

  const handleDownloadDossier = () => {
    const unitId = activeFloorInfo?.unitId ?? 'regular-penthouse';
    const cad = CAD_UNIT_SCHEDULES[unitId];
    const buyerDisplay = name.trim() || 'Valued Guest';
    const floorUrl = `${window.location.origin}${window.location.pathname}?floor=${activeFloorInfo?.floorNumber ?? 11}`;
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=6&color=14110c&bgcolor=ffffff&data=${encodeURIComponent(
      floorUrl
    )}`;
    const planImg =
      unitId === 'regular-penthouse'
        ? '/ue5-panos/floorplan_3d_5bhk_lower.jpg'
        : unitId === 'inverted-penthouse'
        ? '/ellemento-layouts/pro_layout_inverted_lower.jpg'
        : unitId === 'combined-mansion'
        ? '/ellemento-layouts/pro_layout_combined_6180.jpg'
        : '/ellemento-layouts/pro_layout_typical_4bhk.jpg';
    const rowsHtml = cad.rooms
      .map(
        (r) =>
          `<tr><td style="padding:7px 10px;border-bottom:1px solid #e7dfd1;color:#1e1a15;">${r.room}${
            r.level ? ` <span style="color:#8b6c3a;font-size:10px;">(${r.level})</span>` : ''
          }</td><td style="padding:7px 10px;border-bottom:1px solid #e7dfd1;text-align:right;font-weight:600;color:#14110c;">${
            r.size
          }</td></tr>`
      )
      .join('');

    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Raamah ELLEMENTO — ${displayLevel} VIP Dossier</title>
<style>
  @page { size: A4; margin: 14mm; }
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Georgia, serif; color: #1a1612; margin: 0; background: #faf8f4; }
  .sheet { max-width: 780px; margin: 0 auto; background: #fff; padding: 28px 32px; border: 1px solid #e5dccb; }
  .top { display:flex; justify-content:space-between; align-items:flex-end; border-bottom:2px solid #c8a45d; padding-bottom:14px; }
  .brand { font-size:24px; letter-spacing:0.24em; font-weight:300; text-transform:uppercase; }
  .sub { font-size:10px; letter-spacing:0.22em; text-transform:uppercase; color:#8b6c3a; margin-top:4px; }
  .vip { text-align:right; font-size:11px; color:#5d5347; }
  .hero { display:grid; grid-template-columns:1fr 140px; gap:18px; align-items:center; margin-top:18px; background:#141210; color:#fff; padding:18px 20px; border-radius:12px; }
  .grid { display:grid; grid-template-columns:1.1fr 0.9fr; gap:20px; margin-top:18px; }
  table { width:100%; border-collapse:collapse; font-size:12px; }
  .btn { margin-top:14px; padding:10px 18px; background:#141210; color:#fff; border:none; border-radius:999px; cursor:pointer; font-size:11px; letter-spacing:0.15em; text-transform:uppercase; }
  @media print { .no-print { display:none; } body { background:#fff; } .sheet { border:none; padding:0; } }
</style></head><body>
<div class="sheet">
  <div class="top">
    <div><div class="brand">RAAMAH ELLEMENTO</div><div class="sub">Sevasi Lakefront · Vadodara · 20 Storeys + 21F Sky Lounge</div></div>
    <div class="vip">Prepared Exclusively For<br><strong style="font-size:14px;color:#141210;">${buyerDisplay}</strong></div>
  </div>
  <div class="hero">
    <div>
      <div style="font-size:10px;letter-spacing:0.22em;text-transform:uppercase;color:#e6c47a;">Private Residence Dossier</div>
      <div style="font-size:26px;font-weight:300;margin-top:4px;">${displayLevel} — ${displayName}</div>
      <div style="font-size:12px;color:#dfd5c5;margin-top:6px;">${displaySqft} · ${displayElevation} · ${sig?.view ?? 'Sevasi Lakefront'}</div>
      <div style="font-size:11px;color:#c8a45d;margin-top:6px;">${cad.reraCarpet} · ${cad.ceilingHeight}</div>
    </div>
    <div style="text-align:center;background:#fff;padding:8px;border-radius:10px;">
      <img src="${qrUrl}" style="width:108px;height:108px;display:block;margin:0 auto;" />
      <div style="font-size:8.5px;color:#141210;letter-spacing:0.12em;text-transform:uppercase;margin-top:4px;font-weight:700;">Scan for Live 6K Tour</div>
    </div>
  </div>
  <div class="grid">
    <div>
      <div style="font-size:10px;letter-spacing:0.2em;text-transform:uppercase;color:#8b6c3a;font-weight:700;margin-bottom:8px;">3D Cutaway Floorplan</div>
      <img src="${window.location.origin}${planImg}" style="width:100%;border-radius:10px;border:1px solid #e5dccb;" />
      <div style="margin-top:14px;padding:12px 14px;border-radius:10px;background:#faf6ee;border:1px solid #e7dcc7;font-size:11px;line-height:1.6;">
        <strong style="letter-spacing:0.14em;text-transform:uppercase;font-size:9.5px;color:#8b6c3a;">Construction-Linked Payment Milestones</strong><br>
        10% Booking · 20% Plinth · 40% Floor Slabs · 20% Finishing · 10% Possession<br>
        <span style="color:#5d5347;">Direct Sales Concierge: +91 7698 333 666 · raamahellemento@gmail.com</span>
      </div>
    </div>
    <div>
      <div style="font-size:10px;letter-spacing:0.2em;text-transform:uppercase;color:#8b6c3a;font-weight:700;margin-bottom:8px;">AutoCAD Room Dimensions (${cad.cadRef.split('·')[0].trim()})</div>
      <table>${rowsHtml}</table>
    </div>
  </div>
  <div class="no-print" style="text-align:center;">
    <button class="btn" onclick="window.print()">Save as VIP PDF / Print</button>
  </div>
</div></body></html>`;

    const w = window.open('', '_blank', 'width=900,height=1050');
    if (w) {
      w.document.open();
      w.document.write(html);
      w.document.close();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-md">
      <div className="relative w-full max-w-lg rounded-3xl bg-[#13141a] border border-white/15 text-white p-6 sm:p-8 shadow-2xl animate-fade-up">
        <button
          onClick={resetAndClose}
          className="absolute top-5 right-5 w-9 h-9 rounded-full border border-white/15 hover:border-[#e3c07d] hover:text-[#e3c07d] flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        {submitted ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#e3c07d]/15 border border-[#e3c07d]/50 flex items-center justify-center mx-auto text-[#e3c07d]">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="font-serif-editorial text-3xl font-light">
              Private Viewing Requested
            </h3>
            <p className="text-xs sm:text-sm text-white/65 max-w-sm mx-auto leading-relaxed">
              Thank you, <span className="text-white">{name || 'Guest'}</span>. Our senior
              residence advisor will reach out within 2 hours to confirm your{' '}
              {visitType === 'private' ? 'on-site gallery' : 'live virtual'} appointment for{' '}
              <span className="text-[#ebd09c]">
                {displayLevel} — {displayName}
              </span>
              .
            </p>
            <button
              onClick={resetAndClose}
              className="mt-4 px-6 py-2.5 rounded-full bg-[#e3c07d] text-[#141210] text-xs font-semibold tracking-[0.16em] uppercase cursor-pointer"
            >
              Return to Residence
            </button>
          </div>
        ) : (
          <>
            <span className="text-[10px] tracking-[0.26em] uppercase text-[#e3c07d] block mb-1.5">
              Raamah Lifespace · Sevasi, Vadodara
            </span>
            <h3 className="font-serif-editorial text-3xl sm:text-4xl font-light mb-1">
              Book a Private Viewing
            </h3>
            <p className="text-xs text-white/65 mb-2">
              Inquiring about{' '}
              <span className="text-white font-medium">
                {displayLevel} · {displayName}
              </span>{' '}
              ({displaySqft} · {displayElevation})
            </p>
            <p className="text-[11px] text-[#e3c07d]/90 mb-5">
              Direct Sales: +91 7698 333 666 · raamahellemento@gmail.com
            </p>

            {/* Visit Mode Toggle */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-white/5 border border-white/10 mb-5">
              <button
                type="button"
                onClick={() => setVisitType('private')}
                className={`py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  visitType === 'private'
                    ? 'bg-[#e3c07d] text-[#141210]'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                On-Site Gallery Visit
              </button>
              <button
                type="button"
                onClick={() => setVisitType('virtual')}
                className={`py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  visitType === 'virtual'
                    ? 'bg-[#e3c07d] text-[#141210]'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                Guided Virtual Tour
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="relative">
                <User className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/12 focus:border-[#e3c07d] outline-none text-xs text-white placeholder:text-white/35"
                />
              </div>

              <div className="relative">
                <Mail className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/12 focus:border-[#e3c07d] outline-none text-xs text-white placeholder:text-white/35"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="relative">
                  <Phone className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone (Optional)"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/12 focus:border-[#e3c07d] outline-none text-xs text-white placeholder:text-white/35"
                  />
                </div>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="date"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/12 focus:border-[#e3c07d] outline-none text-xs text-white/80"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-2 py-3.5 rounded-xl bg-[#e3c07d] hover:bg-[#f0d192] text-[#141210] text-xs font-semibold tracking-[0.18em] uppercase transition-colors cursor-pointer"
              >
                Request Private Appointment
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={`https://wa.me/917698333666?text=${encodeURIComponent(
                    `Hello Raamah Lifespace, I would like private pricing & floorplan details for ${displayLevel} — ${displayName} (${displaySqft}, ${displayElevation}) at Raamah ELLEMENTO, Sevasi.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3 px-3 rounded-xl bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/40 text-[#86efac] text-[11px] font-semibold tracking-[0.12em] uppercase flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  WhatsApp Concierge
                </a>

                <button
                  type="button"
                  onClick={handleDownloadDossier}
                  className="py-3 px-3 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-[#f0dec0] text-[11px] font-semibold tracking-[0.12em] uppercase flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4 shrink-0 text-[#e3c07d]" />
                  VIP PDF Dossier
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

