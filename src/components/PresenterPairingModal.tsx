import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Radio, Smartphone, Tv, X } from 'lucide-react';

interface PresenterPairingModalProps {
  open: boolean;
  sessionCode: string;
  remoteConnected: boolean;
  onClose: () => void;
}

export const PresenterPairingModal: React.FC<PresenterPairingModalProps> = ({
  open,
  sessionCode,
  remoteConnected,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const remoteUrl = `${window.location.origin}${window.location.pathname}?remote=${sessionCode}`;
  const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=10&color=14110c&bgcolor=f7f3ea&data=${encodeURIComponent(
    remoteUrl
  )}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(remoteUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/75 backdrop-blur-xl">
      <div className="relative w-full max-w-md rounded-3xl bg-[#0e0d0b] border border-white/15 text-white p-6 shadow-[0_32px_90px_rgba(0,0,0,0.85)]">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
          aria-label="Close TV Sync"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 text-[9.5px] font-bold tracking-[0.26em] uppercase text-[#e6c47a]">
          <Tv className="w-3.5 h-3.5" />
          App-Controlled Sales Gallery Tour
        </div>
        <h3 className="font-serif-editorial text-2xl sm:text-3xl font-light mt-1">
          Control This Screen Live
        </h3>
        <p className="text-xs text-white/65 leading-relaxed mt-1.5">
          Scan this QR code with your <span className="text-white font-medium">iPhone or iPad</span> to drive
          this 85&quot; TV / Projector wirelessly — switch floors, scrub Day-to-Night, and open the Aerial Map live.
        </p>

        {/* Live Connection Pill */}
        <div className="mt-4 flex items-center justify-between px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10">
          <span className="text-[10px] tracking-[0.18em] uppercase text-white/60">
            Session Code: <strong className="text-[#f2d590] ml-1">#{sessionCode}</strong>
          </span>
          <span
            className={`flex items-center gap-1.5 text-[9.5px] font-bold tracking-[0.14em] uppercase ${
              remoteConnected ? 'text-emerald-400' : 'text-[#e6c47a]'
            }`}
          >
            <Radio className={`w-3 h-3 ${remoteConnected ? 'animate-pulse' : ''}`} />
            {remoteConnected ? 'iPad / Phone Paired' : 'Ready to Pair'}
          </span>
        </div>

        {/* Scannable QR Card */}
        <div className="mt-5 flex flex-col items-center">
          <div className="p-3 rounded-2xl bg-[#f7f3ea] shadow-2xl border-2 border-[#e6c47a]/60">
            <img
              src={qrImgUrl}
              alt="Scan to open ELLEMENTO iPad Remote"
              className="w-44 h-44 rounded-lg block"
            />
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-white/60 mt-2.5">
            <Smartphone className="w-3.5 h-3.5 text-[#e6c47a]" />
            Point iPhone / iPad camera here to connect wirelessly
          </div>
        </div>

        {/* Actions: Copy Link + Open Local Dual-Screen Controller */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="py-2.5 px-3 rounded-xl bg-white/[0.06] hover:bg-white/14 border border-white/14 text-white text-[10px] font-semibold tracking-[0.14em] uppercase flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#e6c47a]" />}
            {copied ? 'Copied Link' : 'Copy Remote URL'}
          </button>

          <a
            href={remoteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#e2c27e] to-[#c8a45d] hover:from-[#ecd299] hover:to-[#d8b46d] text-[#14110c] text-[10px] font-bold tracking-[0.14em] uppercase flex items-center justify-center gap-1.5 transition-all"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Dual-Screen Deck
          </a>
        </div>
      </div>
    </div>
  );
};
