import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Layers, X } from 'lucide-react';
import type { EllementoUnitId } from './EllementoTowerShowcase';
import { luxurySound } from '../utils/luxurySound';

export interface StackedFloorInfo {
  id: EllementoUnitId;
  order: number; // 0 = lowest (F1-7), 3 = highest (F18-20)
  short: string;
  label: string;
  elevation: string;
  sqft: string;
  floors: number[];
}

export interface IndividualFloorInfo {
  floorNumber: number; // 1..20
  unitId: EllementoUnitId;
  unitLabel: string;
  shortLabel: string;
  sqft: string;
  elevationMeters: number;
  status: 'available' | 'limited' | 'reserved';
}

/** Ordered top-to-bottom visually like a real 20-storey tower cross-section */
export const TOWER_STACK_TOP_DOWN: StackedFloorInfo[] = [
  {
    id: 'combined-mansion',
    order: 3,
    short: 'F18–20',
    label: 'Sky Mansion',
    elevation: '68m',
    sqft: '6,180 SQFT',
    floors: [20, 19, 18],
  },
  {
    id: 'inverted-penthouse',
    order: 2,
    short: 'F14–17',
    label: 'Inverted Duplex',
    elevation: '52m',
    sqft: '5,725 SQFT',
    floors: [17, 16, 15, 14],
  },
  {
    id: 'regular-penthouse',
    order: 1,
    short: 'F8–13',
    label: 'Regular Duplex',
    elevation: '36m',
    sqft: '5,015 SQFT',
    floors: [13, 12, 11, 10, 9, 8],
  },
  {
    id: 'typical-4bhk',
    order: 0,
    short: 'F1–7',
    label: 'Typical 4BHK',
    elevation: '18m',
    sqft: '2,834 SQFT',
    floors: [7, 6, 5, 4, 3, 2, 1],
  },
];

const RESERVED_FLOORS = new Set([2, 6, 9, 13, 18]);
const LIMITED_FLOORS = new Set([4, 11, 14, 17, 20]);

/** All 20 individual selectable floors (Floor 20 at top down to Floor 1 at bottom) */
export const ALL_20_FLOORS: IndividualFloorInfo[] = Array.from({ length: 20 }, (_, i) => {
  const floorNumber = 20 - i;
  const tier =
    floorNumber >= 18
      ? TOWER_STACK_TOP_DOWN[0]
      : floorNumber >= 14
      ? TOWER_STACK_TOP_DOWN[1]
      : floorNumber >= 8
      ? TOWER_STACK_TOP_DOWN[2]
      : TOWER_STACK_TOP_DOWN[3];
  const status: 'available' | 'limited' | 'reserved' = RESERVED_FLOORS.has(floorNumber)
    ? 'reserved'
    : LIMITED_FLOORS.has(floorNumber)
    ? 'limited'
    : 'available';
  return {
    floorNumber,
    unitId: tier.id,
    unitLabel: tier.label,
    shortLabel: `F${floorNumber}`,
    sqft: tier.sqft,
    elevationMeters: Math.round(floorNumber * 3.4),
    status,
  };
});

export function getFloorInfo(floorNumber: number): IndividualFloorInfo {
  const clamped = Math.max(1, Math.min(20, Math.round(floorNumber)));
  return ALL_20_FLOORS.find((f) => f.floorNumber === clamped) ?? ALL_20_FLOORS[8];
}

export function getDefaultFloorForUnit(unitId: EllementoUnitId): number {
  switch (unitId) {
    case 'combined-mansion':
      return 19;
    case 'inverted-penthouse':
      return 15;
    case 'regular-penthouse':
      return 11;
    case 'typical-4bhk':
    default:
      return 4;
  }
}

export function getStackedFloorInfo(unitId: EllementoUnitId): StackedFloorInfo {
  return TOWER_STACK_TOP_DOWN.find((f) => f.id === unitId) ?? TOWER_STACK_TOP_DOWN[2];
}

interface TowerElevatorRailProps {
  currentUnitId: EllementoUnitId;
  currentFloorNumber?: number;
  onSwitchUnit: (unitId: EllementoUnitId, floorNumber?: number) => void;
}

/**
 * Compact, zero-overlap Elevator Pill on the middle-left:
 * - Collapsed by default (~128px tall) so the bottom-left Editorial Material Card is 100% unobstructed!
 * - Quick ▲ / ▼ 1-floor buttons + click "F02 / All" to pop out all 20 individual floors cleanly to the right.
 */
export const TowerElevatorRail: React.FC<TowerElevatorRailProps> = ({
  currentUnitId,
  currentFloorNumber,
  onSwitchUnit,
}) => {
  const [expanded, setExpanded] = useState(false);
  const activeFloorNum = currentFloorNumber ?? getDefaultFloorForUnit(currentUnitId);
  const activeInfo = getFloorInfo(activeFloorNum);
  const canGoUp = activeFloorNum < 20;
  const canGoDown = activeFloorNum > 1;

  const selectFloor = (num: number) => {
    const info = getFloorInfo(num);
    luxurySound.playFloorTick(info.floorNumber);
    setExpanded(false);
    onSwitchUnit(info.unitId, info.floorNumber);
  };

  return (
    <div className="flex fixed left-3 sm:left-4 top-[38%] -translate-y-1/2 z-30 items-center gap-2.5">
      {/* Compact Vertical Elevator Control Pill */}
      <aside
        aria-label="Tower Floor Elevator"
        className="flex flex-col items-center w-[64px] rounded-2xl bg-[#0b0a08]/90 border border-[#e6c47a]/35 backdrop-blur-xl shadow-[0_14px_40px_rgba(0,0,0,0.65)] overflow-hidden"
      >
        <button
          type="button"
          disabled={!canGoUp}
          onClick={() => canGoUp && selectFloor(activeFloorNum + 1)}
          className={`w-full py-2 flex items-center justify-center border-b border-white/10 transition-colors ${
            canGoUp
              ? 'text-[#e6c47a] hover:bg-[#e6c47a]/20 cursor-pointer'
              : 'text-white/20 cursor-not-allowed'
          }`}
          title={canGoUp ? `Go Up to Floor ${activeFloorNum + 1}` : 'Top Floor (20)'}
        >
          <ChevronUp className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className={`w-full py-2.5 px-1 flex flex-col items-center justify-center cursor-pointer transition-colors ${
            expanded ? 'bg-[#e6c47a]/20' : 'hover:bg-white/10'
          }`}
          title="Pick any floor (1–20)"
        >
          <span className="text-[8px] font-bold tracking-[0.2em] uppercase text-[#e6c47a]">
            Floor
          </span>
          <span className="font-serif-editorial text-2xl font-light text-white leading-none my-0.5 tabular-nums">
            {String(activeInfo.floorNumber).padStart(2, '0')}
          </span>
          <span className="flex items-center gap-0.5 text-[8px] text-[#cfc3ae]/80 uppercase tracking-wider">
            <Layers className="w-2.5 h-2.5 text-[#e6c47a]" />
            20F
          </span>
        </button>

        <button
          type="button"
          disabled={!canGoDown}
          onClick={() => canGoDown && selectFloor(activeFloorNum - 1)}
          className={`w-full py-2 flex items-center justify-center border-t border-white/10 transition-colors ${
            canGoDown
              ? 'text-[#e6c47a] hover:bg-[#e6c47a]/20 cursor-pointer'
              : 'text-white/20 cursor-not-allowed'
          }`}
          title={canGoDown ? `Go Down to Floor ${activeFloorNum - 1}` : 'Floor 1'}
        >
          <ChevronDown className="w-4 h-4" />
        </button>
      </aside>

      {/* Expandable 20-Floor Selector Popover (opens cleanly to the right, auto-closes on pick) */}
      {expanded && (
        <div className="w-[215px] rounded-2xl bg-[#0b0a08]/95 border border-[#e6c47a]/40 backdrop-blur-2xl shadow-[0_20px_60px_rgba(0,0,0,0.8)] overflow-hidden">
          <div className="px-3.5 py-2.5 border-b border-white/10 flex items-center justify-between">
            <div>
              <div className="text-[9px] font-bold tracking-[0.2em] uppercase text-[#e6c47a]">
                Select Any Floor
              </div>
              <div className="text-[9px] text-[#cfc3ae]/80">
                Currently Floor {activeInfo.floorNumber} · {activeInfo.elevationMeters}m
              </div>
            </div>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="p-1 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              aria-label="Close floor picker"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div
            className="p-2.5 flex flex-col gap-2 max-h-[340px] overflow-y-auto"
            onScroll={() => luxurySound.playScrollTick(activeFloorNum)}
          >
            {TOWER_STACK_TOP_DOWN.map((tier) => {
              const isTierActive = tier.id === activeInfo.unitId;
              return (
                <div
                  key={tier.id}
                  className={`rounded-xl p-2 border ${
                    isTierActive
                      ? 'bg-[#e6c47a]/10 border-[#e6c47a]/45'
                      : 'bg-white/[0.02] border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between px-0.5 mb-1.5">
                    <span
                      className={`text-[9px] font-bold tracking-[0.12em] uppercase ${
                        isTierActive ? 'text-[#e6c47a]' : 'text-[#e4dac8]/85'
                      }`}
                    >
                      {tier.label}
                    </span>
                    <span className="text-[8px] text-[#a79c89] tabular-nums">{tier.short}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {tier.floors.map((fNum) => {
                      const isSelected = fNum === activeFloorNum;
                      const fMeta = getFloorInfo(fNum);
                      const dotColor =
                        fMeta.status === 'reserved'
                          ? 'bg-white/30'
                          : fMeta.status === 'limited'
                          ? 'bg-amber-400'
                          : 'bg-emerald-400';
                      return (
                        <button
                          key={fNum}
                          type="button"
                          onClick={() => selectFloor(fNum)}
                          className={`relative py-1 rounded-md text-[10px] font-bold tabular-nums transition-all cursor-pointer flex items-center justify-center gap-1 ${
                            isSelected
                              ? 'bg-[#c8a45d] text-[#14110c] shadow-[0_0_10px_rgba(200,164,93,0.55)]'
                              : 'bg-white/5 hover:bg-white/15 text-[#e4dac8]'
                          }`}
                          title={`Floor ${fNum} · ${fMeta.status === 'reserved' ? 'Reserved' : fMeta.status === 'limited' ? 'On Hold / Limited' : 'Available'}`}
                        >
                          <span
                            className={`w-1 h-1 rounded-full ${isSelected ? 'bg-[#14110c]' : dotColor}`}
                          />
                          {fNum}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
