import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  Calendar,
  Compass,
  Moon,
  Play,
  Radio,
  Sparkles,
  Sun,
  Sunset,
  Tv,
  Video,
} from 'lucide-react';
import { PresenterSyncChannel } from '../utils/presenterSync';
import { ALL_20_FLOORS } from './TowerElevatorRail';
import { FLOOR_SIGNATURE_NAMES } from './EllementoTowerShowcase';
import { luxurySound } from '../utils/luxurySound';

interface PresenterRemoteViewProps {
  sessionCode: string;
}

export const PresenterRemoteView: React.FC<PresenterRemoteViewProps> = ({ sessionCode }) => {
  const channelRef = useRef<PresenterSyncChannel | null>(null);
  const [selectedFloor, setSelectedFloor] = useState<number>(11);
  const [timeHour, setTimeHour] = useState<number>(18.0);
  const [kioskLoop, setKioskLoop] = useState<boolean>(false);
  const [lastAction, setLastAction] = useState<string>('Connected to Display');

  useEffect(() => {
    const ch = new PresenterSyncChannel(sessionCode);
    channelRef.current = ch;
    ch.send({ type: 'ping', sender: 'remote', ts: Date.now() });
    return () => {
      ch.close();
      channelRef.current = null;
    };
  }, [sessionCode]);

  const activeMood = timeHour < 16.2 ? 'day' : timeHour < 19.6 ? 'dusk' : 'night';

  const sendAction = (label: string, fn: (ch: PresenterSyncChannel) => void) => {
    luxurySound.playFloorTick(selectedFloor);
    if (channelRef.current) fn(channelRef.current);
    setLastAction(label);
  };

  const reversedFloors = useMemo(() => [...ALL_20_FLOORS].sort((a, b) => b.floorNumber - a.floorNumber), []);

  const formatTimeLabel = (h: number) => {
    const hrs = Math.floor(h);
    const mins = Math.round((h - hrs) * 60);
    const ampm = hrs >= 12 ? 'PM' : 'AM';
    const h12 = hrs % 12 === 0 ? 12 : hrs % 12;
    return `${h12}:${String(mins).padStart(2, '0')} ${ampm}`;
  };

  return (
    <div className="min-h-screen bg-[#080706] text-white flex flex-col select-none">
      {/* Header */}
      <header className="px-5 py-4 border-b border-white/10 bg-[#0d0c0a]/95 sticky top-0 z-20 backdrop-blur-xl flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-[9px] font-bold tracking-[0.26em] uppercase text-[#e6c47a]">
            <Radio className="w-3 h-3 animate-pulse text-emerald-400" />
            Live TV Remote · Session #{sessionCode}
          </div>
          <h1 className="font-serif-editorial text-xl font-light text-white tracking-wide mt-0.5">
            ELLEMENTO Presenter Deck
          </h1>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[9px] font-bold tracking-[0.14em] uppercase flex items-center gap-1">
          <Tv className="w-3 h-3" />
          Live
        </span>
      </header>

      <main className="flex-1 p-4 sm:p-6 max-w-2xl w-full mx-auto space-y-5 pb-12">
        {/* Status Toast */}
        <div className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between text-[11px]">
          <span className="text-white/60">Last Command Sent</span>
          <span className="text-[#f2d590] font-semibold">{lastAction}</span>
        </div>

        {/* 1. Primary Screen Switcher */}
        <section className="space-y-2.5">
          <div className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#e6c47a]">
            1 · Switch Big Screen View
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() =>
                sendAction('Tower Exterior', (ch) => ch.send({ type: 'set-stage', stage: 'tower-hub' }))
              }
              className="py-3.5 px-3 rounded-2xl bg-[#14120e] hover:bg-[#1f1a13] border border-white/12 hover:border-[#e6c47a]/60 flex flex-col items-center gap-1.5 cursor-pointer transition-all"
            >
              <Building2 className="w-5 h-5 text-[#e6c47a]" />
              <span className="text-[10px] font-semibold tracking-[0.12em] uppercase">20F Tower</span>
            </button>

            <button
              type="button"
              onClick={() =>
                sendAction('Aerial Connectivity Map', (ch) => ch.send({ type: 'set-stage', stage: 'map' }))
              }
              className="py-3.5 px-3 rounded-2xl bg-[#14120e] hover:bg-[#1f1a13] border border-white/12 hover:border-[#e6c47a]/60 flex flex-col items-center gap-1.5 cursor-pointer transition-all"
            >
              <Compass className="w-5 h-5 text-[#e6c47a]" />
              <span className="text-[10px] font-semibold tracking-[0.12em] uppercase">Aerial Map</span>
            </button>

            <button
              type="button"
              onClick={() =>
                sendAction('DJI Site Film', (ch) => ch.send({ type: 'set-stage', stage: 'site-video' }))
              }
              className="py-3.5 px-3 rounded-2xl bg-[#14120e] hover:bg-[#1f1a13] border border-white/12 hover:border-[#e6c47a]/60 flex flex-col items-center gap-1.5 cursor-pointer transition-all"
            >
              <Video className="w-5 h-5 text-[#e6c47a]" />
              <span className="text-[10px] font-semibold tracking-[0.12em] uppercase">Site Film</span>
            </button>

            <button
              type="button"
              onClick={() =>
                sendAction('Private Booking Card', (ch) => ch.send({ type: 'set-stage', stage: 'booking' }))
              }
              className="py-3.5 px-3 rounded-2xl bg-[#14120e] hover:bg-[#1f1a13] border border-white/12 hover:border-[#e6c47a]/60 flex flex-col items-center gap-1.5 cursor-pointer transition-all"
            >
              <Calendar className="w-5 h-5 text-[#e6c47a]" />
              <span className="text-[10px] font-semibold tracking-[0.12em] uppercase">VIP Inquiry</span>
            </button>
          </div>
        </section>

        {/* 2. Live Sun-Path Lighting Control */}
        <section className="p-4 rounded-2xl bg-[#12100d] border border-white/12 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#e6c47a]">
              2 · Live Tower Sun &amp; Lighting
            </span>
            <span className="text-xs font-semibold text-[#f2d590] tabular-nums">
              {formatTimeLabel(timeHour)}
            </span>
          </div>

          <input
            type="range"
            min={8}
            max={22.5}
            step={0.1}
            value={timeHour}
            onChange={(e) => {
              const h = parseFloat(e.target.value);
              setTimeHour(h);
              channelRef.current?.send({ type: 'set-time-hour', hour: h });
              setLastAction(`Sun Time · ${formatTimeLabel(h)}`);
            }}
            className="w-full accent-[#e6c47a] h-2 cursor-pointer"
          />

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'day', label: 'Daylight', hour: 12.0, icon: Sun },
                { id: 'dusk', label: 'Golden Dusk', hour: 18.0, icon: Sunset },
                { id: 'night', label: 'Night Glow', hour: 22.0, icon: Moon },
              ] as const
            ).map(({ id, label, hour, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setTimeHour(hour);
                  sendAction(label, (ch) => ch.send({ type: 'set-time-hour', hour }));
                }}
                className={`py-2.5 rounded-xl text-[10px] font-semibold tracking-[0.12em] uppercase flex items-center justify-center gap-1.5 cursor-pointer border transition-all ${
                  activeMood === id
                    ? 'bg-[#e6c47a] text-[#14110c] border-[#f2d590]'
                    : 'bg-white/[0.05] text-white/80 border-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              const next = !kioskLoop;
              setKioskLoop(next);
              sendAction(next ? 'Auto Cinema Loop ON' : 'Auto Cinema Loop OFF', (ch) =>
                ch.send({ type: 'toggle-kiosk-loop', enabled: next })
              );
            }}
            className={`w-full py-2.5 rounded-xl text-[10px] font-semibold tracking-[0.16em] uppercase flex items-center justify-center gap-1.5 cursor-pointer border transition-all ${
              kioskLoop
                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                : 'bg-white/[0.04] border-white/10 text-white/75'
            }`}
          >
            <Play className="w-3.5 h-3.5" />
            {kioskLoop ? 'Auto Cinema Loop: Running on TV' : 'Start Hands-Free TV Cinema Loop'}
          </button>
        </section>

        {/* 3. Instant 20-Floor Selector & Enter */}
        <section className="p-4 rounded-2xl bg-[#12100d] border border-white/12 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#e6c47a]">
                3 · Select &amp; Enter Any Floor on TV
              </div>
              <div className="text-xs text-white/80 mt-0.5">
                Floor {selectedFloor} — {FLOOR_SIGNATURE_NAMES[selectedFloor]?.name}
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                sendAction(`Enter Floor ${selectedFloor}`, (ch) =>
                  ch.send({ type: 'enter-floor', floorNumber: selectedFloor })
                )
              }
              className="px-4 py-2 rounded-full bg-gradient-to-r from-[#e6c47a] to-[#c8a45d] text-[#14110c] text-[10px] font-bold tracking-[0.16em] uppercase flex items-center gap-1 cursor-pointer shadow-lg shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Enter on TV
            </button>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {reversedFloors.map((f) => {
              const active = selectedFloor === f.floorNumber;
              return (
                <button
                  key={f.floorNumber}
                  type="button"
                  onClick={() => {
                    setSelectedFloor(f.floorNumber);
                    sendAction(`Highlight Floor ${f.floorNumber}`, (ch) =>
                      ch.send({ type: 'highlight-floor', floorNumber: f.floorNumber })
                    );
                  }}
                  onDoubleClick={() => {
                    setSelectedFloor(f.floorNumber);
                    sendAction(`Enter Floor ${f.floorNumber}`, (ch) =>
                      ch.send({ type: 'enter-floor', floorNumber: f.floorNumber })
                    );
                  }}
                  className={`py-2.5 rounded-xl text-xs font-bold tabular-nums cursor-pointer border transition-all ${
                    active
                      ? 'bg-[#e6c47a] text-[#14110c] border-[#fff2cf] shadow-[0_0_16px_rgba(230,196,122,0.4)]'
                      : 'bg-white/[0.04] hover:bg-white/10 text-white/85 border-white/10'
                  }`}
                >
                  F{f.floorNumber}
                </button>
              );
            })}
          </div>
          <p className="text-[10px] text-white/50 text-center">
            Tap any floor to highlight it on the 85&quot; TV · Tap &ldquo;Enter on TV&rdquo; (or double-tap) to step inside.
          </p>
        </section>
      </main>
    </div>
  );
};
