import React, { Suspense } from 'react';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';
import { ProceduralTextureSet } from './textures';
import { REAL_MODELS, RealModel } from './RealModel';
import { FlooringFinish, WoodFinish } from '../data/finishesAndUnits';
import { TimeOfDay } from '../data/atmosphere';
import { ResidenceFloor } from '../data/residences';

export interface ResidencePhotoMaps {
  oakDiff: THREE.Texture;
  oakNor: THREE.Texture;
  oakRough: THREE.Texture;
  plasterDiff: THREE.Texture;
  plasterNor: THREE.Texture;
  plasterRough: THREE.Texture;
}

interface Residence4BHKProps {
  floor: ResidenceFloor;
  textures: ProceduralTextureSet;
  photoMaps: ResidencePhotoMaps;
  flooringFinish: FlooringFinish;
  woodFinish: WoodFinish;
  timeOfDay: TimeOfDay;
  isInterior: boolean;
}

/** Architectural beveled wall with plaster or travertine finish + recessed baseboard */
function WallSegment({
  position,
  size,
  textures,
  photoMaps,
  travertine = false,
}: {
  position: [number, number, number];
  size: [number, number, number];
  textures: ProceduralTextureSet;
  photoMaps: ResidencePhotoMaps;
  travertine?: boolean;
}) {
  const [w, h, d] = size;
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={size} />
        {travertine ? (
          <meshStandardMaterial
            map={textures.travertineAlbedo}
            bumpMap={textures.travertineBump}
            bumpScale={0.01}
            roughness={0.58}
          />
        ) : (
          <meshStandardMaterial
            color="#f5f1ea"
            map={photoMaps.plasterDiff}
            normalMap={photoMaps.plasterNor}
            normalScale={new THREE.Vector2(0.16, 0.16)}
            roughnessMap={photoMaps.plasterRough}
            roughness={0.86}
          />
        )}
      </mesh>
      <mesh position={[0, -h / 2 + 0.04, 0]}>
        <boxGeometry args={[w + 0.01, 0.08, d + 0.01]} />
        <meshStandardMaterial color="#dfd8cc" roughness={0.62} />
      </mesh>
    </group>
  );
}

/** Floor-to-ceiling multi-track sliding glass wall with champagne-bronze aluminum mullions */
function GlassFacade({
  start,
  end,
  height,
  mullions,
  showGlass,
}: {
  start: [number, number];
  end: [number, number];
  height: number;
  mullions: number;
  showGlass: boolean;
}) {
  const dx = end[0] - start[0];
  const dz = end[1] - start[1];
  const len = Math.hypot(dx, dz);
  const angle = Math.atan2(dx, dz);
  const cx = (start[0] + end[0]) / 2;
  const cz = (start[1] + end[1]) / 2;

  return (
    <group position={[cx, 0, cz]} rotation={[0, angle, 0]}>
      <mesh position={[0, 0.03, 0]}>
        <boxGeometry args={[0.06, 0.06, len]} />
        <meshStandardMaterial color="#3c3a36" metalness={0.65} roughness={0.32} />
      </mesh>
      <mesh position={[0, height - 0.03, 0]}>
        <boxGeometry args={[0.06, 0.06, len]} />
        <meshStandardMaterial color="#3c3a36" metalness={0.65} roughness={0.32} />
      </mesh>
      {Array.from({ length: mullions + 1 }).map((_, i) => (
        <mesh key={i} position={[0, height / 2, -len / 2 + (len / mullions) * i]}>
          <boxGeometry args={[0.055, height, 0.045]} />
          <meshStandardMaterial color="#3c3a36" metalness={0.65} roughness={0.32} />
        </mesh>
      ))}
      {showGlass && (
        <mesh position={[0, height / 2, 0]}>
          <boxGeometry args={[0.018, height - 0.08, len - 0.04]} />
          <meshStandardMaterial color="#d8e7f0" transparent opacity={0.14} roughness={0.08} metalness={0.18} />
        </mesh>
      )}
    </group>
  );
}

/** Terracotta / Burnt-Peach Curved Velvet Dining Chair (Video 1:37–1:47 & living-dining.jpg) */
function TerracottaDiningChair({
  position,
  rotation,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  return (
    <group position={position} rotation={rotation}>
      {[
        [-0.19, 0.22, -0.18],
        [0.19, 0.22, -0.18],
        [-0.19, 0.22, 0.18],
        [0.19, 0.22, 0.18],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <cylinderGeometry args={[0.016, 0.011, 0.44, 8]} />
          <meshStandardMaterial color="#3b2619" roughness={0.44} />
        </mesh>
      ))}
      <RoundedBox args={[0.48, 0.08, 0.46]} radius={0.036} smoothness={3} position={[0, 0.46, 0]} castShadow>
        <meshStandardMaterial color="#c07046" roughness={0.82} />
      </RoundedBox>
      <mesh position={[0, 0.68, -0.04]} castShadow>
        <cylinderGeometry args={[0.25, 0.24, 0.36, 18, 1, true, Math.PI * 0.68, Math.PI * 0.64]} />
        <meshStandardMaterial color="#c07046" roughness={0.82} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/** 16-Orb Linear Brass & Frosted Milk-Glass Globe Chandelier (Video 1:37–1:47 & living-dining.jpg) */
function LinearGlobeChandelier({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.56, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 1.08, 10]} />
        <meshStandardMaterial color="#c8a35b" metalness={0.88} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[1.95, 0.025, 0.025]} />
        <meshStandardMaterial color="#c8a35b" metalness={0.88} roughness={0.22} />
      </mesh>
      {[-0.82, -0.58, -0.35, -0.12, 0.12, 0.35, 0.58, 0.82].map((gx, i) => (
        <React.Fragment key={i}>
          <mesh position={[gx, 0.08, i % 2 === 0 ? 0.13 : -0.13]}>
            <sphereGeometry args={[0.072, 14, 12]} />
            <meshStandardMaterial color="#fff9ee" emissive="#ffe0a6" emissiveIntensity={1.6} roughness={0.28} />
          </mesh>
          <mesh position={[gx, -0.04, i % 2 === 0 ? -0.13 : 0.13]}>
            <sphereGeometry args={[0.072, 14, 12]} />
            <meshStandardMaterial color="#fff9ee" emissive="#ffe0a6" emissiveIntensity={1.6} roughness={0.28} />
          </mesh>
        </React.Fragment>
      ))}
    </group>
  );
}

/** Sleek Matte-White 3-Blade Designer Ceiling Fan (Video 1:45 & panoramic-salon.jpg) */
function WhiteDesignerFan({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, -0.14, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.28, 10]} />
        <meshStandardMaterial color="#e8e4dc" roughness={0.42} />
      </mesh>
      <mesh position={[0, -0.28, 0]}>
        <cylinderGeometry args={[0.1, 0.09, 0.07, 16]} />
        <meshStandardMaterial color="#f2efe9" roughness={0.35} />
      </mesh>
      {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((ang, i) => (
        <group key={i} position={[0, -0.28, 0]} rotation={[0, ang, 0]}>
          <mesh position={[0.38, 0, 0]} rotation={[0.08, 0, 0]}>
            <boxGeometry args={[0.68, 0.016, 0.12]} />
            <meshStandardMaterial color="#f4f1ea" roughness={0.36} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Luxury Bedroom Suite Bed with Headboard, Duvet, Throw & Twin Travertine Nightstands */
function BedroomSuiteBed({
  position,
  rotationY = 0,
  width = 1.8,
  throwColor = '#8d8255',
  textures,
}: {
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  throwColor?: string;
  textures: ProceduralTextureSet;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <RoundedBox args={[width + 0.16, 0.2, 2.16]} radius={0.03} smoothness={2} position={[0, 0.11, 0]} castShadow receiveShadow>
        <meshStandardMaterial map={textures.walnutSmoothAlbedo} roughness={0.42} />
      </RoundedBox>
      <RoundedBox args={[width + 0.44, 1.15, 0.14]} radius={0.05} smoothness={3} position={[0, 0.72, -1.04]} castShadow>
        <meshStandardMaterial map={textures.boucleAlbedo} color="#ebe5da" roughness={0.88} />
      </RoundedBox>
      <RoundedBox args={[width, 0.34, 2.0]} radius={0.1} smoothness={3} position={[0, 0.36, 0.04]} castShadow receiveShadow>
        <meshStandardMaterial color="#f6f2eb" roughness={0.9} />
      </RoundedBox>
      <RoundedBox args={[width + 0.04, 0.28, 0.66]} radius={0.07} smoothness={3} position={[0, 0.4, 0.64]} castShadow>
        <meshStandardMaterial color={throwColor} roughness={0.9} />
      </RoundedBox>
      <RoundedBox args={[width * 0.36, 0.3, 0.18]} radius={0.07} smoothness={3} position={[-width * 0.23, 0.6, -0.72]} rotation={[0.25, 0, 0]} castShadow>
        <meshStandardMaterial color="#f8f5ef" roughness={0.88} />
      </RoundedBox>
      <RoundedBox args={[width * 0.36, 0.3, 0.18]} radius={0.07} smoothness={3} position={[width * 0.23, 0.6, -0.72]} rotation={[0.25, 0, 0]} castShadow>
        <meshStandardMaterial color="#f8f5ef" roughness={0.88} />
      </RoundedBox>
      {[-width / 2 - 0.36, width / 2 + 0.36].map((nx, idx) => (
        <group key={idx} position={[nx, 0, -0.72]}>
          <RoundedBox args={[0.46, 0.48, 0.46]} radius={0.02} smoothness={2} position={[0, 0.24, 0]} castShadow>
            <meshStandardMaterial map={textures.travertineAlbedo} roughness={0.5} />
          </RoundedBox>
          <mesh position={[0, 0.56, 0]}>
            <cylinderGeometry args={[0.045, 0.06, 0.14, 12]} />
            <meshStandardMaterial color="#c8a76b" metalness={0.86} roughness={0.24} />
          </mesh>
          <mesh position={[0, 0.68, 0]}>
            <sphereGeometry args={[0.085, 14, 12]} />
            <meshStandardMaterial color="#fff4dc" emissive="#ffd180" emissiveIntensity={1.25} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Dedicated 3D Architecture & Video-Matched Interior for RAAMAH ELLEMENTO 4B2HK Typical Flat
 * Strictly matches Brochure Page 24 CAD (2,834 / 2,792 SQFT) + Official Video (1:37–1:55) & panoramic-salon.jpg
 */
export const Residence4BHK: React.FC<Residence4BHKProps> = ({
  floor,
  textures,
  photoMaps,
  flooringFinish,
  woodFinish,
  timeOfDay,
  isInterior,
}) => {
  const H = floor.ceilingMeters; // 3.25m typical height (3.35m on Combined)
  const wallH = H + 0.04;
  const isDarkWalnut = woodFinish === 'dark-walnut';
  const woodPanelMap = isDarkWalnut ? textures.walnutFlutedAlbedo : textures.ellementoOakPanelAlbedo;
  const woodPanelBump = isDarkWalnut ? textures.walnutFlutedBump : textures.ellementoOakPanelBump;
  const balconyWidth = floor.planType === 'combined' ? 8.8 : 6.8;
  const balconyCenterX = floor.planType === 'combined' ? 0.2 : 1.0;

  return (
    <group>
      {/* ===================== BASE SLAB & LIVE CUSTOMIZABLE FLOORING (21.6m × 11.2m + 5A Big Balcony) ===================== */}
      <mesh position={[0, -0.14, 0]} receiveShadow castShadow>
        <boxGeometry args={[21.8, 0.28, 11.4]} />
        <meshStandardMaterial color="#e7e3dc" roughness={0.85} />
      </mesh>
      <mesh position={[balconyCenterX, -0.14, 6.85]} receiveShadow castShadow>
        <boxGeometry args={[balconyWidth + 0.2, 0.28, 2.55]} />
        <meshStandardMaterial color="#e7e3dc" roughness={0.85} />
      </mesh>

      {/* Main Interior Flooring */}
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[21.6, 11.2]} />
        {flooringFinish === 'herringbone' ? (
          <meshStandardMaterial
            map={photoMaps.oakDiff}
            normalMap={photoMaps.oakNor}
            normalScale={new THREE.Vector2(0.42, 0.42)}
            roughnessMap={photoMaps.oakRough}
            roughness={0.62}
            envMapIntensity={0.85}
          />
        ) : flooringFinish === 'sand-marble' ? (
          <meshStandardMaterial
            color="#e7dac7"
            map={textures.ivoryMarbleAlbedo}
            roughnessMap={textures.ivoryMarbleRoughness}
            roughness={0.28}
            metalness={0.07}
            envMapIntensity={1.25}
          />
        ) : (
          <meshStandardMaterial
            color="#f0eae0"
            map={textures.ivoryMarbleAlbedo}
            roughnessMap={textures.ivoryMarbleRoughness}
            roughness={0.38}
            metalness={0.04}
            envMapIntensity={1.08}
          />
        )}
      </mesh>

      {/* 5A Big Balcony Matte Slate-Grey Porcelain Tiles & Frameless Glass Balustrade (Video 1:52–1:55) */}
      <mesh position={[balconyCenterX, -0.01, 6.85]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[balconyWidth, 2.45]} />
        <meshStandardMaterial color="#8f8c86" roughness={0.78} />
      </mesh>
      <mesh position={[balconyCenterX, 0.56, 8.05]}>
        <boxGeometry args={[balconyWidth, 1.08, 0.03]} />
        <meshStandardMaterial color="#d8e6ef" transparent opacity={0.24} roughness={0.08} />
      </mesh>
      <mesh position={[balconyCenterX, 1.11, 8.05]}>
        <boxGeometry args={[balconyWidth + 0.04, 0.04, 0.06]} />
        <meshStandardMaterial color="#303134" metalness={0.72} roughness={0.3} />
      </mesh>
      <mesh position={[balconyCenterX - balconyWidth / 2, 0.56, 6.85]}>
        <boxGeometry args={[0.03, 1.08, 2.42]} />
        <meshStandardMaterial color="#d8e6ef" transparent opacity={0.24} roughness={0.08} />
      </mesh>
      <mesh position={[balconyCenterX + balconyWidth / 2, 0.56, 6.85]}>
        <boxGeometry args={[0.03, 1.08, 2.42]} />
        <meshStandardMaterial color="#d8e6ef" transparent opacity={0.24} roughness={0.08} />
      </mesh>

      {/* ===================== INTERIOR COVE-LIT GYPSUM CEILING + TEAK BALCONY SOFFIT (Hidden in Dollhouse) ===================== */}
      {isInterior && (
        <group>
          <mesh position={[0, H + 0.05, 0]} receiveShadow>
            <boxGeometry args={[21.8, 0.1, 11.4]} />
            <meshStandardMaterial color="#f5f1ea" map={photoMaps.plasterDiff} roughness={0.88} />
          </mesh>
          {/* Warm Teak-Wood Plank Balcony Soffit (Video 1:52–1:55 & balcony-sunset.jpg!) */}
          <mesh position={[balconyCenterX, H + 0.06, 6.85]} receiveShadow>
            <boxGeometry args={[balconyWidth + 0.2, 0.14, 2.55]} />
            <meshStandardMaterial
              map={textures.walnutFlutedAlbedo}
              bumpMap={textures.walnutFlutedBump}
              bumpScale={0.02}
              roughness={0.52}
            />
          </mesh>
          {/* Continuous Warm Perimeter LED Cove Strips */}
          <mesh position={[-4.64, H - 0.02, 3.0]}>
            <boxGeometry args={[0.05, 0.025, 4.9]} />
            <meshStandardMaterial color="#fff4dd" emissive="#ffd28a" emissiveIntensity={timeOfDay === 'night' ? 2.4 : 1.15} />
          </mesh>
          <mesh position={[4.64, H - 0.02, 3.0]}>
            <boxGeometry args={[0.05, 0.025, 4.9]} />
            <meshStandardMaterial color="#fff4dd" emissive="#ffd28a" emissiveIntensity={timeOfDay === 'night' ? 2.4 : 1.15} />
          </mesh>
          <mesh position={[0, H - 0.02, 5.44]}>
            <boxGeometry args={[9.2, 0.025, 0.05]} />
            <meshStandardMaterial color="#fff4dd" emissive="#ffd28a" emissiveIntensity={timeOfDay === 'night' ? 2.2 : 1.0} />
          </mesh>
          {/* Two Sleek Matte-White 3-Blade Designer Ceiling Fans (Video 1:45 & panoramic-salon.jpg!) */}
          <WhiteDesignerFan position={[-2.65, H, 3.45]} />
          <WhiteDesignerFan position={[2.85, H, 3.45]} />
        </group>
      )}

      {/* ===================== EXACT BROCHURE PAGE 24 WALLS (4B2HK Typical Flat) ===================== */}
      <group>
        <WallSegment position={[0, wallH / 2, -5.6]} size={[21.8, wallH, 0.2]} textures={textures} photoMaps={photoMaps} />
        <WallSegment position={[-10.8, wallH / 2, 0]} size={[0.2, wallH, 11.2]} textures={textures} photoMaps={photoMaps} />

        {/* Left Wing: 04 Parent's Bed (12'x18'), 4A Dress/Toilet, 01 External Foyer, 02 Foyer/Mandir */}
        <WallSegment position={[-4.8, wallH / 2, 3.67]} size={[0.18, wallH, 3.85]} textures={textures} photoMaps={photoMaps} />
        <WallSegment position={[-7.8, wallH / 2, 0.4]} size={[6.0, wallH, 0.18]} textures={textures} photoMaps={photoMaps} />
        <WallSegment position={[-8.8, wallH / 2, 3.8]} size={[0.16, wallH, 3.6]} travertine textures={textures} photoMaps={photoMaps} />
        <WallSegment position={[-7.4, wallH / 2, -4.05]} size={[0.16, wallH, 3.1]} textures={textures} photoMaps={photoMaps} />
        <WallSegment position={[-7.4, wallH / 2, -0.3]} size={[0.16, wallH, 1.4]} textures={textures} photoMaps={photoMaps} />
        <WallSegment position={[-4.8, wallH / 2, -3.55]} size={[0.18, wallH, 4.1]} textures={textures} photoMaps={photoMaps} />

        {/* Center Core: 06 Kitchen, 07 Domestic Help, 09 Guest Bed (wide open doorway x: 0.9..2.1!) */}
        <WallSegment position={[-3.0, wallH / 2, 0.4]} size={[3.6, wallH, 0.18]} textures={textures} photoMaps={photoMaps} />
        <WallSegment position={[-3.35, wallH / 2, -3.8]} size={[2.9, wallH, 0.16]} textures={textures} photoMaps={photoMaps} />
        <WallSegment position={[0.1, wallH / 2, -3.8]} size={[1.4, wallH, 0.16]} textures={textures} photoMaps={photoMaps} />
        <WallSegment position={[0.8, wallH / 2, -3.3]} size={[0.18, wallH, 4.6]} textures={textures} photoMaps={photoMaps} />
        <WallSegment position={[2.85, wallH / 2, -1.0]} size={[1.5, wallH, 0.18]} textures={textures} photoMaps={photoMaps} />
        <WallSegment position={[4.8, wallH / 2, -3.3]} size={[0.18, wallH, 4.6]} travertine textures={textures} photoMaps={photoMaps} />

        {/* Right Wing: 08 Powder, 10A Master Bath (cleanly partitioned behind bed!), 10 Master Bed, 11 Kid's Bed */}
        <WallSegment position={[4.8, wallH / 2, 3.42]} size={[0.18, wallH, 4.35]} travertine textures={textures} photoMaps={photoMaps} />
        <WallSegment position={[6.8, wallH / 2, 3.85]} size={[0.18, wallH, 3.5]} travertine textures={textures} photoMaps={photoMaps} />
        <WallSegment position={[5.8, wallH / 2, 1.2]} size={[2.0, wallH, 0.18]} travertine textures={textures} photoMaps={photoMaps} />
        <WallSegment position={[9.5, wallH / 2, 0.6]} size={[2.6, wallH, 0.18]} textures={textures} photoMaps={photoMaps} />
        <WallSegment position={[9.5, wallH / 2, -0.6]} size={[2.6, wallH, 0.18]} textures={textures} photoMaps={photoMaps} />
        <WallSegment position={[6.8, wallH / 2, -3.9]} size={[0.16, wallH, 3.4]} travertine textures={textures} photoMaps={photoMaps} />
      </group>

      {/* Floor-to-Ceiling Multi-Track Sliding Glass Facades */}
      <group>
        <GlassFacade start={[-8.8, 5.6]} end={[-4.8, 5.6]} height={H} mullions={2} showGlass={isInterior} />
        <GlassFacade start={[-4.8, 5.6]} end={[-2.2, 5.6]} height={H} mullions={2} showGlass={isInterior} />
        <GlassFacade start={[4.8, 5.6]} end={[10.8, 5.6]} height={H} mullions={3} showGlass={isInterior} />
        <GlassFacade start={[10.8, -5.6]} end={[10.8, 5.6]} height={H} mullions={6} showGlass={isInterior} />
      </group>

      {/* ===================== 03 FORMAL LIVING + 05 FAMILY DINING & SITTING (Video 1:37–1:47 & panoramic-salon.jpg!) ===================== */}
      <group>
        {/* Left Geometric Chevron Oak Feature Wall (x = -4.68) & Right Chevron Oak Wall (x = +4.68) */}
        <mesh position={[-4.68, H / 2, 3.67]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.78, H, 0.05]} />
          <meshStandardMaterial map={woodPanelMap} bumpMap={woodPanelBump} bumpScale={0.025} roughness={0.48} />
        </mesh>
        <mesh position={[4.68, H / 2, 3.42]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.25, H, 0.05]} />
          <meshStandardMaterial map={woodPanelMap} bumpMap={woodPanelBump} bumpScale={0.025} roughness={0.48} />
        </mesh>
        {/* Framed Abstract Diptych Canvas on Right Feature Wall */}
        <RoundedBox args={[0.04, 1.32, 1.65]} radius={0.01} position={[4.63, 1.68, 3.45]} castShadow>
          <meshStandardMaterial map={textures.foyerArtwork} roughness={0.7} />
        </RoundedBox>

        {/* --- LEFT ZONE: 03 FORMAL LIVING (Cream L-Sectional, Olive Cushions, Twin Travertine Pedestal Tables & Freestanding TV Divider) --- */}
        <RoundedBox args={[3.0, 0.02, 3.6]} radius={0.008} position={[-3.15, 0.01, 3.7]} receiveShadow>
          <meshStandardMaterial map={textures.rugAlbedo} roughness={0.96} />
        </RoundedBox>
        {/* Cream Channel-Tufted L-Sectional along left oak wall */}
        <RoundedBox args={[0.96, 0.36, 2.75]} radius={0.08} smoothness={3} position={[-3.75, 0.22, 3.75]} castShadow receiveShadow>
          <meshStandardMaterial map={textures.boucleAlbedo} color="#ebe5da" roughness={0.92} />
        </RoundedBox>
        <RoundedBox args={[0.24, 0.42, 2.75]} radius={0.07} smoothness={3} position={[-4.16, 0.52, 3.75]} castShadow>
          <meshStandardMaterial map={textures.boucleAlbedo} color="#ebe5da" roughness={0.92} />
        </RoundedBox>
        <RoundedBox args={[1.3, 0.36, 0.92]} radius={0.08} smoothness={3} position={[-3.25, 0.22, 4.78]} castShadow receiveShadow>
          <meshStandardMaterial map={textures.boucleAlbedo} color="#ebe5da" roughness={0.92} />
        </RoundedBox>
        {/* Olive-Mustard Accent Cushions (Video 1:45 & panoramic-salon.jpg!) */}
        {[2.85, 3.85, 4.65].map((pz, i) => (
          <RoundedBox key={i} args={[0.16, 0.34, 0.42]} radius={0.06} position={[-3.95, 0.55, pz]} rotation={[0, 0.12, -0.15]} castShadow>
            <meshStandardMaterial color={i === 1 ? '#e2dac9' : '#7b7c32'} roughness={0.86} />
          </RoundedBox>
        ))}
        {/* Twin Staggered Travertine Cylindrical Pedestal Nesting Coffee Tables */}
        <mesh position={[-2.78, 0.22, 3.32]} castShadow>
          <cylinderGeometry args={[0.38, 0.36, 0.04, 24]} />
          <meshStandardMaterial map={textures.travertineAlbedo} roughness={0.42} />
        </mesh>
        <mesh position={[-2.78, 0.11, 3.32]} castShadow>
          <cylinderGeometry args={[0.14, 0.14, 0.22, 16]} />
          <meshStandardMaterial map={textures.travertineAlbedo} roughness={0.5} />
        </mesh>
        <mesh position={[-2.42, 0.32, 3.78]} castShadow>
          <cylinderGeometry args={[0.26, 0.25, 0.04, 22]} />
          <meshStandardMaterial map={textures.travertineAlbedo} roughness={0.42} />
        </mesh>
        <mesh position={[-2.42, 0.16, 3.78]} castShadow>
          <cylinderGeometry args={[0.11, 0.11, 0.32, 16]} />
          <meshStandardMaterial map={textures.travertineAlbedo} roughness={0.5} />
        </mesh>

        {/* Freestanding Low Matte-Charcoal Minimalist TV Divider Console (panoramic-salon.jpg!) */}
        <RoundedBox args={[0.48, 0.36, 2.25]} radius={0.015} position={[-1.65, 0.2, 3.6]} castShadow receiveShadow>
          <meshStandardMaterial color="#3a3836" roughness={0.42} metalness={0.18} />
        </RoundedBox>
        <RoundedBox args={[0.04, 0.96, 1.65]} radius={0.01} position={[-1.65, 0.96, 3.65]} castShadow>
          <meshStandardMaterial color="#121316" roughness={0.14} metalness={0.58} envMapIntensity={1.4} />
        </RoundedBox>

        {/* --- CENTER ZONE: DINING TABLE + 6 TERRACOTTA VELVET CHAIRS + 16-ORB LINEAR BRASS CHANDELIER (Video 1:37–1:47!) --- */}
        <group position={[0.75, 0, 4.05]}>
          <RoundedBox args={[2.35, 0.06, 1.06]} radius={0.025} position={[0, 0.76, 0]} castShadow receiveShadow>
            <meshStandardMaterial map={textures.walnutSmoothAlbedo} roughness={0.34} />
          </RoundedBox>
          {[
            [-0.95, 0.37, -0.36],
            [0.95, 0.37, -0.36],
            [-0.95, 0.37, 0.36],
            [0.95, 0.37, 0.36],
          ].map(([lx, ly, lz], i) => (
            <mesh key={i} position={[lx, ly, lz]} castShadow>
              <cylinderGeometry args={[0.032, 0.022, 0.74, 12]} />
              <meshStandardMaterial map={textures.walnutSmoothAlbedo} roughness={0.42} />
            </mesh>
          ))}
          {[-0.75, 0, 0.75].map((cx, i) => (
            <React.Fragment key={i}>
              <TerracottaDiningChair position={[cx, 0, -0.68]} rotation={[0, 0, 0]} />
              <TerracottaDiningChair position={[cx, 0, 0.68]} rotation={[0, Math.PI, 0]} />
            </React.Fragment>
          ))}
          <Suspense fallback={null}>
            <RealModel url={REAL_MODELS.ceramicVase} position={[0, 0.79, 0]} targetHeight={0.3} />
          </Suspense>
          <LinearGlobeChandelier position={[0, H - 1.02, 0]} />
        </group>

        {/* --- RIGHT ZONE: 05 FAMILY SITTING (Cream L-Sectional, Olive Pillows, Smoked-Glass Round Table & Pebble Lamp) --- */}
        <RoundedBox args={[2.9, 0.02, 3.6]} radius={0.008} position={[3.4, 0.01, 3.6]} receiveShadow>
          <meshStandardMaterial map={textures.rugAlbedo} roughness={0.96} />
        </RoundedBox>
        <RoundedBox args={[0.98, 0.36, 2.85]} radius={0.08} smoothness={3} position={[3.95, 0.22, 3.55]} castShadow receiveShadow>
          <meshStandardMaterial map={textures.boucleAlbedo} color="#ebe5da" roughness={0.92} />
        </RoundedBox>
        <RoundedBox args={[0.24, 0.42, 2.85]} radius={0.07} smoothness={3} position={[4.38, 0.52, 3.55]} castShadow>
          <meshStandardMaterial map={textures.boucleAlbedo} color="#ebe5da" roughness={0.92} />
        </RoundedBox>
        <RoundedBox args={[1.55, 0.36, 0.92]} radius={0.08} smoothness={3} position={[3.3, 0.22, 4.72]} castShadow receiveShadow>
          <meshStandardMaterial map={textures.boucleAlbedo} color="#ebe5da" roughness={0.92} />
        </RoundedBox>
        {[2.6, 3.55, 4.45].map((pz, i) => (
          <RoundedBox key={i} args={[0.16, 0.34, 0.42]} radius={0.06} position={[4.15, 0.55, pz]} rotation={[0, -0.12, 0.15]} castShadow>
            <meshStandardMaterial color={i === 1 ? '#e2dac9' : '#7b7c32'} roughness={0.86} />
          </RoundedBox>
        ))}
        {/* Integrated Dark Walnut Side Shelf + Glowing Frosted Pebble Floor Lamp */}
        <RoundedBox args={[0.56, 0.34, 0.52]} radius={0.015} position={[2.22, 0.18, 4.72]} castShadow>
          <meshStandardMaterial map={textures.walnutSmoothAlbedo} roughness={0.38} />
        </RoundedBox>
        <mesh position={[2.22, 0.48, 4.72]}>
          <sphereGeometry args={[0.14, 18, 14]} />
          <meshStandardMaterial color="#fff8e8" emissive="#ffd996" emissiveIntensity={1.4} roughness={0.28} />
        </mesh>
        {/* Round Smoked-Bronze Glass Coffee Table */}
        <mesh position={[2.85, 0.34, 3.25]} castShadow>
          <cylinderGeometry args={[0.56, 0.56, 0.03, 28]} />
          <meshStandardMaterial color="#2a241f" transparent opacity={0.78} roughness={0.12} metalness={0.35} />
        </mesh>
        <mesh position={[2.85, 0.17, 3.25]} castShadow>
          <cylinderGeometry args={[0.18, 0.22, 0.32, 18]} />
          <meshStandardMaterial color="#2a2826" roughness={0.45} metalness={0.5} />
        </mesh>
      </group>

      {/* ===================== 5A BIG BALCONY (Video 1:52–1:55) ===================== */}
      <group position={[balconyCenterX, 0, 6.85]}>
        <RoundedBox args={[0.88, 0.34, 0.84]} radius={0.09} position={[-1.15, 0.24, 0]} rotation={[0, 0.35, 0]} castShadow>
          <meshStandardMaterial color="#c4bfb6" roughness={0.86} />
        </RoundedBox>
        <RoundedBox args={[0.88, 0.34, 0.84]} radius={0.09} position={[1.15, 0.24, 0]} rotation={[0, -0.35, 0]} castShadow>
          <meshStandardMaterial color="#c4bfb6" roughness={0.86} />
        </RoundedBox>
        <mesh position={[0, 0.24, 0.05]} castShadow>
          <cylinderGeometry args={[0.38, 0.36, 0.04, 22]} />
          <meshStandardMaterial color="#26272a" roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.12, 0.05]}>
          <cylinderGeometry args={[0.04, 0.16, 0.24, 14]} />
          <meshStandardMaterial color="#26272a" roughness={0.45} metalness={0.6} />
        </mesh>
        <Suspense fallback={null}>
          <RealModel url={REAL_MODELS.plantTall} position={[-2.85, 0, 0.45]} targetHeight={1.68} />
          <RealModel url={REAL_MODELS.plantTall} position={[2.85, 0, 0.45]} targetHeight={1.68} />
        </Suspense>
      </group>

      {/* ===================== 06 MODULAR KITCHEN (Video 1:50: Handleless Walnut + White Square Tile Backsplash + Quartz Counter) ===================== */}
      <group>
        <group position={[-2.0, 0, -3.38]}>
          <RoundedBox args={[4.4, 0.88, 0.68]} radius={0.012} position={[0, 0.44, 0]} castShadow receiveShadow>
            <meshStandardMaterial map={textures.walnutSmoothAlbedo} roughness={0.44} />
          </RoundedBox>
          <mesh position={[0, 0.9, 0]} receiveShadow>
            <boxGeometry args={[4.42, 0.04, 0.7]} />
            <meshStandardMaterial color="#f5f3ee" roughness={0.22} />
          </mesh>
          {/* Matte off-white square ceramic tile backsplash + warm under-cabinet LED strip */}
          <mesh position={[0, 1.48, -0.29]}>
            <boxGeometry args={[4.4, 1.12, 0.05]} />
            <meshStandardMaterial color="#f2efe9" roughness={0.45} />
          </mesh>
          <mesh position={[0, 2.52, -0.05]} castShadow>
            <boxGeometry args={[4.4, 0.96, 0.56]} />
            <meshStandardMaterial map={textures.walnutSmoothAlbedo} roughness={0.42} />
          </mesh>
          <mesh position={[0, 2.02, -0.15]}>
            <boxGeometry args={[4.2, 0.025, 0.05]} />
            <meshStandardMaterial color="#fff3d6" emissive="#ffd180" emissiveIntensity={1.6} />
          </mesh>
          {/* 4-Burner Stainless Hob & Sink */}
          <mesh position={[0.9, 0.925, 0]}>
            <boxGeometry args={[0.78, 0.012, 0.5]} />
            <meshStandardMaterial color="#18191c" roughness={0.14} metalness={0.65} />
          </mesh>
          <mesh position={[-0.95, 0.925, 0]}>
            <boxGeometry args={[0.66, 0.016, 0.42]} />
            <meshStandardMaterial color="#32302e" roughness={0.28} metalness={0.7} />
          </mesh>
        </group>
        {/* Left U-Counter Peninsula */}
        <RoundedBox args={[0.68, 0.9, 3.05]} radius={0.014} position={[-4.35, 0.45, -1.85]} castShadow receiveShadow>
          <meshStandardMaterial map={textures.walnutSmoothAlbedo} roughness={0.44} />
        </RoundedBox>
        <mesh position={[-4.35, 0.91, -1.85]} receiveShadow>
          <boxGeometry args={[0.7, 0.04, 3.08]} />
          <meshStandardMaterial color="#f5f3ee" roughness={0.22} />
        </mesh>
      </group>

      {/* ===================== 01 EXTERNAL FOYER (PRIVATE LIFT) & 02 FOYER / MANDIR ===================== */}
      <group>
        {/* Private Residential Lift Elevator Door on Left Perimeter Wall */}
        <mesh position={[-10.66, 1.15, -2.55]}>
          <boxGeometry args={[0.06, 2.3, 1.35]} />
          <meshStandardMaterial color="#594a3b" metalness={0.72} roughness={0.28} />
        </mesh>
        <Suspense fallback={null}>
          <RealModel url={REAL_MODELS.woodenCabinet} position={[-6.72, 0.01, -2.95]} rotation={[0, Math.PI / 2, 0]} targetHeight={0.62} />
          <RealModel url={REAL_MODELS.ceramicVase} position={[-6.72, 0.63, -2.48]} targetHeight={0.28} />
        </Suspense>
        <RoundedBox args={[0.04, 1.32, 1.2]} radius={0.01} position={[-7.28, 1.65, -2.95]}>
          <meshStandardMaterial map={textures.foyerArtwork} roughness={0.72} />
        </RoundedBox>
      </group>

      {/* ===================== ALL 4 ENSUITE BEDROOMS & MASTER BATH (Brochure Page 24) ===================== */}
      {/* 04 Parent's Bedroom (12'x18') */}
      <group>
        <RoundedBox args={[3.2, 0.02, 3.4]} radius={0.006} position={[-6.8, 0.01, 3.25]} receiveShadow>
          <meshStandardMaterial map={textures.rugAlbedo} roughness={0.96} />
        </RoundedBox>
        <BedroomSuiteBed position={[-6.05, 0, 3.25]} rotationY={-Math.PI / 2} width={1.8} throwColor="#8f6545" textures={textures} />
        <RoundedBox args={[2.1, 2.75, 0.56]} radius={0.015} position={[-7.25, 1.38, 0.74]} castShadow receiveShadow>
          <meshStandardMaterial map={woodPanelMap} roughness={0.48} />
        </RoundedBox>
      </group>

      {/* 09 Guest Bedroom (11'x14') — Wide Open Corridor Entrance */}
      <group>
        <RoundedBox args={[3.1, 0.02, 3.0]} radius={0.006} position={[2.8, 0.01, -3.45]} receiveShadow>
          <meshStandardMaterial map={textures.rugAlbedo} roughness={0.96} />
        </RoundedBox>
        <BedroomSuiteBed position={[2.8, 0, -4.35]} rotationY={0} width={1.75} throwColor="#7d7a36" textures={textures} />
      </group>

      {/* 10 Master Bedroom (12'x16') + 10A Master Dress & Bath (Partitioned Behind Headboard!) */}
      <group>
        <RoundedBox args={[3.2, 0.02, 3.4]} radius={0.006} position={[8.75, 0.01, 3.25]} receiveShadow>
          <meshStandardMaterial map={textures.rugAlbedo} roughness={0.96} />
        </RoundedBox>
        <BedroomSuiteBed position={[7.95, 0, 3.25]} rotationY={Math.PI / 2} width={1.82} throwColor="#a86442" textures={textures} />
        <RoundedBox args={[2.1, 2.75, 0.56]} radius={0.015} position={[9.45, 1.38, 0.92]} castShadow receiveShadow>
          <meshStandardMaterial map={woodPanelMap} roughness={0.48} />
        </RoundedBox>
        <Suspense fallback={null}>
          <RealModel url={REAL_MODELS.loungeChair} position={[9.95, 0.02, 4.75]} rotation={[0, -2.45, 0]} targetHeight={0.85} />
          <RealModel url={REAL_MODELS.plantLush} position={[10.15, 0, 2.1]} targetHeight={1.15} />
        </Suspense>
        {/* 10A Master Bath: Freestanding Bathtub + Floating Travertine Double Vanity */}
        <group position={[5.8, 0, 2.45]}>
          <RoundedBox args={[0.85, 0.54, 1.65]} radius={0.16} smoothness={3} position={[0, 0.28, 0]} castShadow>
            <meshStandardMaterial color="#f8f6f2" roughness={0.18} />
          </RoundedBox>
        </group>
        <group position={[5.2, 0, 4.45]}>
          <RoundedBox args={[0.52, 0.42, 1.8]} radius={0.02} position={[0, 0.68, 0]} castShadow>
            <meshStandardMaterial map={textures.travertineAlbedo} roughness={0.42} />
          </RoundedBox>
          <mesh position={[-0.24, 1.68, 0]}>
            <boxGeometry args={[0.03, 1.05, 1.55]} />
            <meshStandardMaterial color="#fff4dc" emissive="#ffd180" emissiveIntensity={0.85} />
          </mesh>
        </group>
      </group>

      {/* 11 Kid's Bedroom (12'x16') */}
      <group>
        <RoundedBox args={[3.1, 0.02, 3.2]} radius={0.006} position={[8.75, 0.01, -3.25]} receiveShadow>
          <meshStandardMaterial map={textures.rugAlbedo} roughness={0.96} />
        </RoundedBox>
        <BedroomSuiteBed position={[8.05, 0, -3.65]} rotationY={Math.PI / 2} width={1.75} throwColor="#5e7f94" textures={textures} />
        <RoundedBox args={[1.65, 0.055, 0.62]} radius={0.015} position={[9.1, 0.74, -1.4]} castShadow>
          <meshStandardMaterial map={textures.walnutSmoothAlbedo} roughness={0.38} />
        </RoundedBox>
      </group>
    </group>
  );
};
