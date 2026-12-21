import React from 'react';
import { getStopsForFloor, ResidenceFloor } from '../data/residences';

interface MinimapProps {
  floor: ResidenceFloor;
  activeStopIndex: number;
  duplexLevel?: 'lower' | 'upper';
  onSelectStop: (index: number) => void;
  cameraState?: { x: number; z: number; angleDeg: number };
}

/**
 * Distinct 2D Architectural CAD Minimap:
 *  - Typical Floors (1–7, 18–20): Brochure Page 24 4B2HK Plan
 *  - Duplex Floors (8–17): Brochure Pages 25–26 5BE2HK + WFH Lower Plan OR Upper Mezzanine Plan
 */
export const Minimap: React.FC<MinimapProps> = ({
  floor,
  activeStopIndex,
  duplexLevel = 'lower',
  onSelectStop,
  cameraState,
}) => {
  const stops = getStopsForFloor(floor);
  const activeStop = stops[activeStopIndex] ?? stops[0];
  const isDuplex = floor.isDuplex;
  const isInverted = floor.planType === 'inverted-duplex';
  const showUpperPlan = isDuplex && duplexLevel === 'upper';

  const camSvgX = cameraState
    ? Math.min(95, Math.max(5, ((cameraState.x + 10.8) / 21.6) * 94 + 3))
    : activeStop.mapX;
  const camSvgY = cameraState
    ? Math.min(80, Math.max(4, ((cameraState.z + 5.6) / 13.65) * 78 + 3))
    : activeStop.mapY * 0.82 + 2;
  const camAngle = cameraState ? cameraState.angleDeg : activeStop.mapAngleDeg;

  return (
    <div className="glass-light rounded-2xl p-3 w-[224px] sm:w-[252px] select-none">
      <div className="flex items-center justify-between gap-2 mb-1.5 px-0.5">
        <span className="text-[9px] font-semibold tracking-[0.12em] uppercase text-[#5b5348] truncate">
          L{floor.levelLabel} ·{' '}
          {isDuplex
            ? showUpperPlan
              ? '5BE2HK Upper'
              : '5BE2HK Lower'
            : floor.planType === 'combined'
              ? 'Combined AB/CD'
              : '4B2HK Plan'}
        </span>
        <span className="text-[9px] font-semibold tracking-[0.08em] uppercase text-[#9a7337] shrink-0">
          {floor.totalSqft}
        </span>
      </div>

      <svg viewBox="0 0 100 84" className="w-full h-auto block">
        {/* Main Floorplate Perimeter */}
        <rect x="3" y="3" width="94" height="63" rx="1.5" fill="#f6f3ed" stroke="#2f2a24" strokeWidth="1.2" />

        {/* Cantilevered 5A Balcony / Double-Height Sky Terrace */}
        <rect
          x={isDuplex ? 30 : 38}
          y="66"
          width={isDuplex ? 40 : 32}
          height="14"
          rx="1.2"
          fill={showUpperPlan ? '#ece8e0' : '#e5dfd3'}
          stroke="#6c6257"
          strokeWidth="0.9"
          strokeDasharray="2 1.2"
        />

        {showUpperPlan ? (
          /* ===================== 5BE2HK DUPLEX UPPER MEZZANINE PLAN (Brochure Page 25 Upper) ===================== */
          <>
            {/* Double-Height Open Salon Void below */}
            <rect x="29.7" y="37" width="40.6" height="29" fill="#e9e3d7" stroke="#9e8f7b" strokeWidth="0.7" strokeDasharray="2 1.5" />
            <text x="50" y="53" fontSize="2.7" fill="#8b7d6c" textAnchor="middle">
              5.85m DOUBLE-HT. VOID
            </text>

            {/* Left Wing: 03 Upper Kid's Suite */}
            <line x1="24" y1="3" x2="24" y2="37" stroke="#6c6257" strokeWidth="0.85" />
            <text x="13.5" y="21" fontSize="2.6" fill="#7c7163" textAnchor="middle">03 UPPER KID&apos;S</text>

            {/* Center: 01 Entertainment Room */}
            <text x="44" y="21" fontSize="2.7" fill="#7c7163" textAnchor="middle">01 ENTERTAINMENT</text>

            {/* Rear Core Stairwell Shaft */}
            <rect x="64" y="9" width="7" height="22" fill="#ded7c8" stroke="#6c6257" strokeWidth="0.8" />
            <text x="67.5" y="21" fontSize="2.2" fill="#5e5447" textAnchor="middle">STAIRS</text>

            {/* Right Wing: 05 Upper Master Suite */}
            <line x1="76" y1="3" x2="76" y2="37" stroke="#6c6257" strokeWidth="0.85" />
            <text x="86.5" y="21" fontSize="2.6" fill="#7c7163" textAnchor="middle">05 MASTER</text>
            <text x="50" y="75" fontSize="2.6" fill="#8c7f6f" textAnchor="middle">
              5A DOUBLE-HT. SKY TERRACE
            </text>
          </>
        ) : isDuplex ? (
          /* ===================== 5BE2HK DUPLEX LOWER LEVEL PLAN (Brochure Pages 25–26 Lower) ===================== */
          <>
            {/* Inverted Duplex Sky Garden highlight on Left Wing */}
            {isInverted && <rect x="3.5" y="36" width="26" height="29.5" fill="#d9e5ce" />}
            <line x1="29.7" y1="3" x2="29.7" y2="66" stroke="#6c6257" strokeWidth="0.85" />
            <line x1="3" y1="35.6" x2="29.7" y2="35.6" stroke="#6c6257" strokeWidth="0.85" />
            <line x1="18" y1="3" x2="18" y2="35.6" stroke="#6c6257" strokeWidth="0.7" />

            {/* 03 WFH Office + 07 Open Kitchen + Rear Core Stairwell Shaft */}
            <line x1="40" y1="3" x2="40" y2="31" stroke="#6c6257" strokeWidth="0.75" />
            <line x1="29.7" y1="31" x2="40" y2="31" stroke="#6c6257" strokeWidth="0.75" />
            <rect x="64" y="9" width="7" height="22" fill="#ded7c8" stroke="#6c6257" strokeWidth="0.8" />

            {/* Right Wing Baths & Suites */}
            <line x1="70.3" y1="41" x2="70.3" y2="66" stroke="#6c6257" strokeWidth="0.85" />
            <line x1="78.8" y1="41" x2="78.8" y2="66" stroke="#6c6257" strokeWidth="0.85" />
            <line x1="78.8" y1="3" x2="78.8" y2="29" stroke="#6c6257" strokeWidth="0.85" />

            <text x="24" y="20" fontSize="2.4" fill="#8b8071" textAnchor="middle">02 FOYER</text>
            <text x="16.5" y="52" fontSize="2.6" fill={isInverted ? '#3f632d' : '#8b8071'} textAnchor="middle">
              {isInverted ? 'SKY GARDEN' : "06 PARENT'S"}
            </text>
            <text x="35" y="19" fontSize="2.4" fill="#7c6544" textAnchor="middle">03 WFH</text>
            <text x="52" y="19" fontSize="2.6" fill="#8b8071" textAnchor="middle">07 KITCHEN</text>
            <text x="67.5" y="21" fontSize="2.1" fill="#5e5447" textAnchor="middle">STAIRS</text>
            <text x="50" y="51" fontSize="2.8" fill="#8b8071" textAnchor="middle">2-HT. LIVING &amp; DINING</text>
            <text x="88" y="52" fontSize="2.6" fill="#8b8071" textAnchor="middle">10 GUEST</text>
            <text x="88" y="18" fontSize="2.6" fill="#8b8071" textAnchor="middle">11 GUEST</text>
            <text x="50" y="75" fontSize="2.6" fill="#7c6e5d" textAnchor="middle">
              5A DOUBLE-HT. TERRACE
            </text>
          </>
        ) : (
          /* ===================== 4B2HK TYPICAL APARTMENT PLAN (Brochure Page 24) ===================== */
          <>
            <line x1="29.7" y1="3" x2="29.7" y2="66" stroke="#6c6257" strokeWidth="0.85" />
            <line x1="3" y1="35.6" x2="29.7" y2="35.6" stroke="#6c6257" strokeWidth="0.85" />
            <line x1="11.5" y1="35.6" x2="11.5" y2="66" stroke="#6c6257" strokeWidth="0.7" />
            <line x1="18" y1="3" x2="18" y2="35.6" stroke="#6c6257" strokeWidth="0.7" />

            <line x1="29.7" y1="35.6" x2="45" y2="35.6" stroke="#6c6257" strokeWidth="0.85" />
            <line x1="29.7" y1="14" x2="53.7" y2="14" stroke="#6c6257" strokeWidth="0.7" />
            <line x1="53.7" y1="3" x2="53.7" y2="28" stroke="#6c6257" strokeWidth="0.85" />
            <line x1="60" y1="28" x2="67" y2="28" stroke="#6c6257" strokeWidth="0.85" />
            <line x1="72.4" y1="3" x2="72.4" y2="28" stroke="#6c6257" strokeWidth="0.85" />

            <line x1="70.3" y1="41" x2="70.3" y2="66" stroke="#6c6257" strokeWidth="0.85" />
            <line x1="70.3" y1="41" x2="78.8" y2="41" stroke="#6c6257" strokeWidth="0.85" />
            <line x1="78.8" y1="41" x2="78.8" y2="66" stroke="#6c6257" strokeWidth="0.85" />
            <line x1="78.8" y1="3" x2="78.8" y2="29" stroke="#6c6257" strokeWidth="0.85" />

            <text x="24" y="21" fontSize="2.35" fill="#8b8071" textAnchor="middle">02 FOYER</text>
            <text x="20.5" y="52" fontSize="2.7" fill="#8b8071" textAnchor="middle">04 PARENT</text>
            <text x="41.5" y="22" fontSize="2.6" fill="#8b8071" textAnchor="middle">06 KITCHEN</text>
            <text x="63" y="17" fontSize="2.6" fill="#8b8071" textAnchor="middle">09 GUEST</text>
            <text x="40" y="52" fontSize="2.7" fill="#8b8071" textAnchor="middle">03 LIVING</text>
            <text x="60" y="52" fontSize="2.7" fill="#8b8071" textAnchor="middle">05 DINING</text>
            <text x="88" y="52" fontSize="2.7" fill="#8b8071" textAnchor="middle">10 MASTER</text>
            <text x="88" y="18" fontSize="2.7" fill="#8b8071" textAnchor="middle">11 KID&apos;S</text>
            <text x="54" y="75" fontSize="2.6" fill="#7c6e5d" textAnchor="middle">
              5A BIG BALCONY
            </text>
          </>
        )}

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

        {/* Live Camera FOV Cone & Player Dot */}
        <g transform={`translate(${camSvgX}, ${camSvgY}) rotate(${camAngle})`}>
          <path d="M 0 0 L 14 -6.5 A 15 15 0 0 1 14 6.5 Z" fill="rgba(198, 152, 82, 0.36)" />
          <circle r="2.4" fill="#b8843b" stroke="#ffffff" strokeWidth="0.85" />
        </g>
      </svg>
    </div>
  );
};
