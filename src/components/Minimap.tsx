import React from 'react';
import { getStopsForFloor, ResidenceFloor } from '../data/residences';

interface MinimapProps {
  floor: ResidenceFloor;
  activeStopIndex: number;
  onSelectStop: (index: number) => void;
  cameraState?: { x: number; z: number; angleDeg: number };
}

/** Exact 2D Architectural Minimap synced live to the selected Raamah Ellemento Floor & SQFT */
export const Minimap: React.FC<MinimapProps> = ({
  floor,
  activeStopIndex,
  onSelectStop,
  cameraState,
}) => {
  const stops = getStopsForFloor(floor);
  const activeStop = stops[activeStopIndex] ?? stops[0];

  // Map balanced 3D coords (x: -10.8..+10.8, z: -5.6..+8.05) -> SVG (x: 3..97, y: 3..81)
  const camSvgX = cameraState
    ? Math.min(95, Math.max(5, ((cameraState.x + 10.8) / 21.6) * 94 + 3))
    : activeStop.mapX;
  const camSvgY = cameraState
    ? Math.min(80, Math.max(4, ((cameraState.z + 5.6) / 13.65) * 78 + 3))
    : activeStop.mapY * 0.82 + 2;
  const camAngle = cameraState ? cameraState.angleDeg : activeStop.mapAngleDeg;

  return (
    <div className="glass-light rounded-2xl p-3 w-[216px] sm:w-[244px] select-none">
      <div className="flex items-center justify-between gap-2 mb-1.5 px-0.5">
        <span className="text-[9px] font-semibold tracking-[0.12em] uppercase text-[#5b5348] truncate">
          L{floor.levelLabel} · {floor.isDuplex ? '5BE2HK Duplex' : floor.planType === 'combined' ? 'Combined AB/CD' : '4B2HK Plan'}
        </span>
        <span className="text-[9px] font-semibold tracking-[0.08em] uppercase text-[#9a7337] shrink-0">
          {floor.totalSqft}
        </span>
      </div>

      <svg viewBox="0 0 100 84" className="w-full h-auto block">
        {/* Main Floorplate Perimeter (17.6m x 11.6m) */}
        <rect
          x="3"
          y="3"
          width="94"
          height="63"
          rx="1.5"
          fill="#f6f3ed"
          stroke="#2f2a24"
          strokeWidth="1.2"
        />

        {/* Cantilevered 5A Big Balcony projecting on Lake Side */}
        <rect
          x="38"
          y="66"
          width="32"
          height="14"
          rx="1.2"
          fill="#e9e4da"
          stroke="#6c6257"
          strokeWidth="0.9"
          strokeDasharray="2 1.2"
        />

        {/* Exact Brochure Page 24 Internal Partitions */}
        {/* Left Wing: 04 Parent's Bed / 03 Formal Living */}
        <line x1="29.7" y1="3" x2="29.7" y2="66" stroke="#6c6257" strokeWidth="0.85" />
        {/* Left Wing: 04 Parent's / 02 Foyer horizontal divider */}
        <line x1="3" y1="35.6" x2="29.7" y2="35.6" stroke="#6c6257" strokeWidth="0.85" />
        {/* 4A Dress/Toilet */}
        <line x1="11.5" y1="35.6" x2="11.5" y2="66" stroke="#6c6257" strokeWidth="0.7" />
        {/* 01 External / 02 Foyer */}
        <line x1="18" y1="3" x2="18" y2="35.6" stroke="#6c6257" strokeWidth="0.7" />

        {/* Center Core: 06 Kitchen & 09 Guest */}
        <line x1="29.7" y1="35.6" x2="45" y2="35.6" stroke="#6c6257" strokeWidth="0.85" />
        <line x1="29.7" y1="14" x2="53.7" y2="14" stroke="#6c6257" strokeWidth="0.7" />
        <line x1="53.7" y1="3" x2="53.7" y2="28" stroke="#6c6257" strokeWidth="0.85" />
        <line x1="53.7" y1="28" x2="65" y2="28" stroke="#6c6257" strokeWidth="0.85" />
        <line x1="72.4" y1="3" x2="72.4" y2="28" stroke="#6c6257" strokeWidth="0.85" />

        {/* Right Wing: 10A Master Bath, 10 Master Bed, 11 Kid's Bed */}
        <line x1="70.3" y1="41" x2="70.3" y2="66" stroke="#6c6257" strokeWidth="0.85" />
        <line x1="70.3" y1="41" x2="78.8" y2="41" stroke="#6c6257" strokeWidth="0.85" />
        <line x1="78.8" y1="41" x2="78.8" y2="66" stroke="#6c6257" strokeWidth="0.85" />
        <line x1="78.8" y1="3" x2="78.8" y2="29" stroke="#6c6257" strokeWidth="0.85" />
        <line x1="85" y1="36.5" x2="97" y2="36.5" stroke="#6c6257" strokeWidth="0.85" />
        <line x1="85" y1="30" x2="97" y2="30" stroke="#6c6257" strokeWidth="0.85" />

        {/* Brochure Room Labels */}
        <text x="24.2" y="21" fontSize="2.35" fill="#8b8071" textAnchor="middle">02 FOYER</text>
        <text x="20.5" y="52" fontSize="2.9" fill="#8b8071" textAnchor="middle">04 PARENT</text>
        <text x="41.5" y="21" fontSize="2.8" fill="#8b8071" textAnchor="middle">06 KITCHEN</text>
        <text x="63" y="17" fontSize="2.9" fill="#8b8071" textAnchor="middle">09 GUEST</text>
        <text x="41" y="52" fontSize="3.0" fill="#8b8071" textAnchor="middle">03 LIVING</text>
        <text x="60" y="52" fontSize="3.0" fill="#8b8071" textAnchor="middle">05 DINING</text>
        <text x="88" y="52" fontSize="2.9" fill="#8b8071" textAnchor="middle">10 MASTER</text>
        <text x="88" y="18" fontSize="2.9" fill="#8b8071" textAnchor="middle">11 KID&apos;S</text>
        <text x="54" y="75" fontSize="2.7" fill="#7c6e5d" textAnchor="middle" letterSpacing="0.3">
          5A BIG BALCONY
        </text>

        {/* Clickable Room Pins */}
        {stops.map((stop, idx) => {
          const isCurrent = !cameraState && idx === activeStopIndex;
          const cy = stop.mapY * 0.82 + 2;
          return (
            <g key={stop.id} className="cursor-pointer" onClick={() => onSelectStop(idx)}>
              <circle
                cx={stop.mapX}
                cy={cy}
                r={isCurrent ? 2.8 : 1.7}
                fill={isCurrent ? '#1d1a16' : 'rgba(40, 34, 28, 0.28)'}
                stroke="#ffffff"
                strokeWidth="0.6"
              />
            </g>
          );
        })}

        {/* Live Camera FOV Cone & Player Dot (always rendered on top!) */}
        <g transform={`translate(${camSvgX}, ${camSvgY}) rotate(${camAngle})`}>
          <path d="M 0 0 L 14 -6.5 A 15 15 0 0 1 14 6.5 Z" fill="rgba(198, 152, 82, 0.36)" />
          <circle r="2.4" fill="#b8843b" stroke="#ffffff" strokeWidth="0.85" />
        </g>
      </svg>
    </div>
  );
};
