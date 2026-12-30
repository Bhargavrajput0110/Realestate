import React, { useState } from 'react';
import { Calendar, CheckCircle2, Download, Mail, MessageCircle, Phone, User, X } from 'lucide-react';
import { ResidenceFloor } from '../data/residences';
import { getFloorInfo } from './TowerElevatorRail';
import { FLOOR_SIGNATURE_NAMES } from './EllementoTowerShowcase';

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
    const content = [
      'RAAMAH ELLEMENTO — PRIVATE FLOOR DOSSIER',
      'Sevasi Lakefront, Vadodara · 20 Storeys + 21st Sky Lounge',
      '========================================================',
      `Residence:   ${displayLevel} — ${displayName}`,
      `Typology:    ${activeFloorInfo?.unitLabel ?? floor.name}`,
      `Carpet/Area: ${displaySqft}`,
      `Elevation:   ${displayElevation}`,
      `View:        ${sig?.view ?? 'Sevasi Lakefront · Vadodara West'}`,
      '========================================================',
      'Direct Sales Concierge: +91 7698 333 666',
      'Email: raamahellemento@gmail.com',
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Raamah_ELLEMENTO_${displayLevel.replace(/\s+/g, '_')}_Dossier.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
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
                  Floor Dossier
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

