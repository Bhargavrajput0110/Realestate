import React, { Suspense } from 'react';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';
import { ProceduralTextureSet } from './textures';
import { REAL_MODELS, RealModel } from './RealModel';
import { FlooringFinish, WoodFinish } from '../data/finishesAndUnits';
import { TimeOfDay } from '../data/atmosphere';
import { ResidenceFloor } from '../data/residences';
import { ResidencePhotoMaps } from './Residence4BHK';
import { DUPLEX_UPPER_Y } from './houseColliders';

interface Residence5BHKDuplexProps {
  floor: ResidenceFloor;
  textures: ProceduralTextureSet;
  photoMaps: ResidencePhotoMaps;
  flooringFinish: FlooringFinish;
  woodFinish: WoodFinish;
  timeOfDay: TimeOfDay;
  isInterior: boolean;
}

/** Architectural wall segment for 5BE2HK Duplex */
function DuplexWall({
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
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      {travertine ? (
        <meshStandardMaterial map={textures.travertineAlbedo} bumpMap={textures.travertineBump} bumpScale={0.01} roughness={0.58} />
      ) : (
        <meshStandardMaterial
          color="#f3eee6"
          map={photoMaps.plasterDiff}
          normalMap={photoMaps.plasterNor}
          normalScale={new THREE.Vector2(0.14, 0.14)}
          roughnessMap={photoMaps.plasterRough}
          roughness={0.85}
        />
      )}
    </mesh>
  );
}

/** Tall Multi-Trunk Ornamental Tree in Ribbed Dark-Bronze Cylindrical Planter (Video 1:27–1:35 & 1:57!) */
function DuplexSkyTree({ position, height = 3.6 }: { position: [number, number, number]; height?: number }) {
  return (
    <group position={position}>
      {/* Ribbed Dark Bronze Planter */}
      <mesh position={[0, 0.36, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.36, 0.72, 20]} />
        <meshStandardMaterial color="#383029" metalness={0.45} roughness={0.55} />
      </mesh>
      {/* Multi-trunk sculptural timber stems */}
      <mesh position={[-0.08, height * 0.42, 0]} rotation={[0.06, 0, 0.08]} castShadow>
        <cylinderGeometry args={[0.035, 0.06, height * 0.75, 8]} />
        <meshStandardMaterial color="#594533" roughness={0.9} />
      </mesh>
      <mesh position={[0.09, height * 0.46, 0.06]} rotation={[-0.05, 0, -0.09]} castShadow>
        <cylinderGeometry args={[0.03, 0.055, height * 0.82, 8]} />
        <meshStandardMaterial color="#594533" roughness={0.9} />
      </mesh>
      {/* Lush Layered Green Leaf Canopy spanning across both storeys */}
      {[
        [0, height * 0.84, 0, 0.72],
        [-0.36, height * 0.74, 0.22, 0.56],
        [0.38, height * 0.78, -0.18, 0.58],
        [0.12, height * 0.94, 0.16, 0.52],
      ].map(([cx, cy, cz, rad], idx) => (
        <mesh key={idx} position={[cx, cy, cz]} castShadow>
          <dodecahedronGeometry args={[rad, 1]} />
          <meshStandardMaterial color={idx % 2 === 0 ? '#3f672e' : '#507938'} roughness={0.84} />
        </mesh>
      ))}
    </group>
  );
}

/** Architectural walnut door frame + top transom wall header + ajar luxury walnut door leaf with brass handle */
function DuplexDoorway({
  position,
  rotationY = 0,
  width = 1.32,
  wallHeight = 3.29,
}: {
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  wallHeight?: number;
}) {
  const doorH = 2.28;
  const headerH = wallHeight - doorH;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Solid plaster header wall above doorway (connects walls cleanly to ceiling!) */}
      <mesh position={[0, doorH + headerH / 2, 0]}>
        <boxGeometry args={[width, headerH, 0.18]} />
        <meshStandardMaterial color="#f0ebe2" roughness={0.84} />
      </mesh>
      {/* Walnut door jambs & lintel casing */}
      <mesh position={[-width / 2 + 0.035, doorH / 2, 0]}>
        <boxGeometry args={[0.07, doorH, 0.21]} />
        <meshStandardMaterial color="#5c3e28" roughness={0.46} />
      </mesh>
      <mesh position={[width / 2 - 0.035, doorH / 2, 0]}>
        <boxGeometry args={[0.07, doorH, 0.21]} />
        <meshStandardMaterial color="#5c3e28" roughness={0.46} />
      </mesh>
      {/* Subtle walnut architectural door casing (clean open portal so hallway stays 100% unobstructed) */}
      <mesh position={[0, doorH - 0.035, 0]}>
        <boxGeometry args={[width, 0.07, 0.21]} />
        <meshStandardMaterial color="#5c3e28" roughness={0.46} />
      </mesh>
    </group>
  );
}

/** Complete wall-mounted luxury ensuite bathroom for 5BE2HK Duplex (every fixture flush against its wall!) */
function DuplexLuxuryBathroom({
  centerX,
  backWallZ,
  wcWallSide = 'left',
  hasTub = false,
}: {
  centerX: number;
  backWallZ: number;
  wcWallSide?: 'left' | 'right';
  hasTub?: boolean;
}) {
  const wcX = wcWallSide === 'left' ? -0.62 : 0.62;
  const wcRotY = wcWallSide === 'left' ? Math.PI / 2 : -Math.PI / 2;

  return (
    <group position={[centerX, 0, backWallZ]}>
      {/* 1. Floating Walnut & White Quartz Vanity + Mirror FLUSH against back wall (z = 0) */}
      <RoundedBox args={[1.38, 0.42, 0.48]} radius={0.015} position={[0, 0.58, 0.26]}>
        <meshStandardMaterial color="#6e4d35" roughness={0.48} />
      </RoundedBox>
      <mesh position={[0, 0.81, 0.26]}>
        <boxGeometry args={[1.42, 0.04, 0.5]} />
        <meshStandardMaterial color="#f8f6f2" roughness={0.22} />
      </mesh>
      <RoundedBox args={[0.5, 0.13, 0.34]} radius={0.03} position={[0, 0.89, 0.28]}>
        <meshStandardMaterial color="#ffffff" roughness={0.18} />
      </RoundedBox>
      <mesh position={[0, 0.94, 0.08]}>
        <cylinderGeometry args={[0.015, 0.015, 0.22, 10]} />
        <meshStandardMaterial color="#cfa963" metalness={0.85} roughness={0.25} />
      </mesh>
      {/* Warm Backlit LED Mirror flush on back wall */}
      <mesh position={[0, 1.56, 0.02]}>
        <boxGeometry args={[1.28, 0.96, 0.02]} />
        <meshStandardMaterial color="#fff3d6" emissive="#ffd28a" emissiveIntensity={1.6} />
      </mesh>
      <mesh position={[0, 1.56, 0.045]}>
        <boxGeometry args={[1.2, 0.88, 0.02]} />
        <meshStandardMaterial color="#dbe6ee" metalness={0.75} roughness={0.12} />
      </mesh>

      {/* 2. Wall-Hung Ceramic WC FLUSH against side travertine wall */}
      <group position={[wcX, 0, 1.55]} rotation={[0, wcRotY, 0]}>
        <RoundedBox args={[0.38, 0.34, 0.52]} radius={0.06} position={[0, 0.36, 0]}>
          <meshStandardMaterial color="#ffffff" roughness={0.2} />
        </RoundedBox>
        <RoundedBox args={[0.36, 0.04, 0.46]} radius={0.015} position={[0, 0.54, 0]}>
          <meshStandardMaterial color="#f7f7f7" roughness={0.2} />
        </RoundedBox>
      </group>

      {/* 3. Walk-In Frosted Glass Rain Shower with Slim Bronze Frame tucked in corner (z = 2.55) */}
      <group position={[-0.3, 1.12, 2.55]}>
        <mesh>
          <boxGeometry args={[1.16, 2.24, 0.025]} />
          <meshStandardMaterial color="#e6eef2" transparent opacity={0.45} roughness={0.55} />
        </mesh>
        <mesh position={[0.58, 0, 0]}>
          <boxGeometry args={[0.03, 2.24, 0.04]} />
          <meshStandardMaterial color="#3c3a36" metalness={0.65} roughness={0.32} />
        </mesh>
        <mesh position={[0, 1.12, 0]}>
          <boxGeometry args={[1.18, 0.03, 0.04]} />
          <meshStandardMaterial color="#3c3a36" metalness={0.65} roughness={0.32} />
        </mesh>
      </group>
      <mesh position={[-0.55, 2.24, 3.15]}>
        <boxGeometry args={[0.28, 0.025, 0.28]} />
        <meshStandardMaterial color="#cfa963" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* 4. Optional Freestanding Soaking Tub flush along far end (Master Bath 10A) */}
      {hasTub && (
        <group position={[0, 0, 3.55]}>
          <RoundedBox args={[1.52, 0.56, 0.72]} radius={0.12} position={[0, 0.28, 0]}>
            <meshStandardMaterial color="#ffffff" roughness={0.18} />
          </RoundedBox>
          <mesh position={[0.68, 0.48, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.76, 10]} />
            <meshStandardMaterial color="#cfa963" metalness={0.85} roughness={0.25} />
          </mesh>
        </group>
      )}
    </group>
  );
}

/**
 * Dedicated 3D Architecture & Video-Matched Interior for RAAMAH ELLEMENTO 5BE2HK + WFH Double-Height Duplex Penthouse
 * Strictly matches Brochure Pages 25–26 CAD (5,015 SQFT Regular Duplex & 5,725 SQFT Inverted Sky-Garden Duplex)
 * + Official Video (1:27–1:35, 1:57) & duplex-penthouse.jpg / balcony-sunset.jpg:
 *  - 5.85m Double-Height Central Void with 6 Organic Suspended Teardrop Cloud Pendants
 *  - Full 2-Storey Sculpted Geometric Vertical Teak-Slat Accent Walls
 *  - Greige Sectional (Royal-Blue Pillows) + Sculptural Tiered Travertine/Walnut/Marble Coffee Table
 *  - Oval Walnut Dining Table on Twin Conical Timber Pedestals + 6 Aqua/Turquoise Velvet Chairs
 *  - Open Walnut Kitchen with Fluted White Tile Backsplash tucked under Cantilevered Teak Mezzanine Soffit
 *  - Brochure Page 25 Lower 03 WFH Office + Rear Core Floating Walnut Staircase + Lift Provision
 *  - Upper Mezzanine (y = 3.35m): Unbroken Glass Balustrade + Entertainment Room + Pantry + Upper Kid's + Upper Master + Sky Terrace
 */
export const Residence5BHKDuplex: React.FC<Residence5BHKDuplexProps> = ({
  floor,
  textures,
  photoMaps,
  flooringFinish,
  woodFinish,
  timeOfDay,
  isInterior,
}) => {
  const upperY = DUPLEX_UPPER_Y; // 3.35m
  const lowerWallH = 3.29;
  const fullVoidH = 5.85;
  const isInverted = floor.planType === 'inverted-duplex';
  const isDarkWalnut = woodFinish === 'dark-walnut';
  const teakSlatMap = isDarkWalnut ? textures.walnutFlutedAlbedo : textures.ellementoOakPanelAlbedo;
  const teakSlatBump = isDarkWalnut ? textures.walnutFlutedBump : textures.ellementoOakPanelBump;

  const balconyWidth = 8.8;
  const balconyCenterX = 0.15;

  return (
    <group>
      {/* ===================== LOWER LEVEL FLOORPLATE (21.6m × 11.2m + 32'-9" Double-Height Sky Balcony) ===================== */}
      <mesh position={[0, -0.14, 0]} receiveShadow castShadow>
        <boxGeometry args={[21.8, 0.28, 11.4]} />
        <meshStandardMaterial color="#e7e3dc" roughness={0.85} />
      </mesh>
      <mesh position={[balconyCenterX, -0.14, 6.85]} receiveShadow castShadow>
        <boxGeometry args={[balconyWidth + 0.2, 0.28, 2.55]} />
        <meshStandardMaterial color="#e7e3dc" roughness={0.85} />
      </mesh>

      {/* Main Seamless Large-Format Cream Italian Marble (Fast PBR) */}
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[21.6, 11.2]} />
        {flooringFinish === 'herringbone' ? (
          <meshStandardMaterial
            map={photoMaps.oakDiff}
            normalMap={photoMaps.oakNor}
            normalScale={new THREE.Vector2(0.35, 0.35)}
            roughness={0.58}
          />
        ) : flooringFinish === 'sand-marble' ? (
          <meshStandardMaterial
            color="#e5d5be"
            map={photoMaps.marbleDiff}
            roughness={0.32}
            metalness={0.05}
          />
        ) : (
          <meshStandardMaterial
            color="#f5f0e8"
            map={photoMaps.marbleDiff}
            roughness={0.26}
            metalness={0.05}
          />
        )}
      </mesh>

      {/* INVERTED DUPLEX SPECIAL (L14/L16 — Brochure Page 26): Carved 18'-10.5" × 25'-1.5" Double-Height Sky Garden! */}
      {isInverted && (
        <group position={[-7.8, 0.015, 3.0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[5.8, 5.0]} />
            <meshStandardMaterial color="#486e35" roughness={0.94} />
          </mesh>
          {/* Stepping stone slate walkway + outdoor teak lounge + 2 full-height sky garden trees */}
          <RoundedBox args={[1.4, 0.05, 4.2]} radius={0.01} position={[1.8, 0.025, 0]} receiveShadow>
            <meshStandardMaterial color="#8f8c86" roughness={0.82} />
          </RoundedBox>
          <RoundedBox args={[2.1, 0.34, 0.88]} radius={0.08} position={[-0.6, 0.24, -1.2]} castShadow>
            <meshStandardMaterial color="#e4ddd0" roughness={0.88} />
          </RoundedBox>
          <DuplexSkyTree position={[-1.6, 0, 1.4]} height={4.4} />
          <DuplexSkyTree position={[1.4, 0, 1.8]} height={3.9} />
        </group>
      )}

      {/* 5A Double-Height Cantilevered Sky Terrace — Real Architectural Stone Tiles (Video 1:27–1:35 & 1:57!) */}
      <mesh position={[balconyCenterX, -0.01, 6.85]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[balconyWidth, 2.45]} />
        <meshStandardMaterial
          color="#9c968d"
          map={photoMaps.concreteDiff}
          normalMap={photoMaps.concreteNor}
          normalScale={new THREE.Vector2(0.35, 0.35)}
          roughnessMap={photoMaps.concreteRough}
          roughness={0.76}
        />
      </mesh>
      <mesh position={[balconyCenterX, 0.56, 8.05]}>
        <boxGeometry args={[balconyWidth, 1.08, 0.03]} />
        <meshStandardMaterial color="#d8e6ef" transparent opacity={0.24} roughness={0.08} />
      </mesh>
      <mesh position={[balconyCenterX, 1.11, 8.05]}>
        <boxGeometry args={[balconyWidth + 0.04, 0.04, 0.06]} />
        <meshStandardMaterial color="#2a2b2e" metalness={0.75} roughness={0.28} />
      </mesh>
      <mesh position={[balconyCenterX - balconyWidth / 2, 0.56, 6.85]}>
        <boxGeometry args={[0.03, 1.08, 2.42]} />
        <meshStandardMaterial color="#d8e6ef" transparent opacity={0.24} roughness={0.08} />
      </mesh>
      <mesh position={[balconyCenterX + balconyWidth / 2, 0.56, 6.85]}>
        <boxGeometry args={[0.03, 1.08, 2.42]} />
        <meshStandardMaterial color="#d8e6ef" transparent opacity={0.24} roughness={0.08} />
      </mesh>

      {/* Sky Terrace Real Sculpted 3D Outdoor Sofa, Armchairs, Knit Ottoman & Full-Height Ornamental Trees */}
      <group position={[balconyCenterX, 0, 6.85]}>
        <Suspense fallback={null}>
          <RealModel url={REAL_MODELS.sofa} position={[0, 0, -0.22]} rotation={[0, 0, 0]} targetWidth={2.2} />
          <RealModel url={REAL_MODELS.modernArmchair} position={[-1.82, 0, 0.18]} rotation={[0, 0.55, 0]} targetHeight={0.82} />
          <RealModel url={REAL_MODELS.modernArmchair} position={[1.82, 0, 0.18]} rotation={[0, -0.55, 0]} targetHeight={0.82} />
        </Suspense>
        <mesh position={[0, 0.2, 0.65]} castShadow>
          <cylinderGeometry args={[0.42, 0.4, 0.36, 22]} />
          <meshStandardMaterial color="#d6cec0" roughness={0.92} />
        </mesh>
        {/* Two Tall Multi-Trunk Trees rising across BOTH storeys (Video 1:30 & 1:57!) */}
        <DuplexSkyTree position={[-3.65, 0, 0.45]} height={4.2} />
        <DuplexSkyTree position={[3.65, 0, 0.45]} height={4.2} />
      </group>

      {/* ===================== LOWER LEVEL WALLS (Brochure Page 25 Lower — capped cleanly at 3.29m under y=3.35m slab!) ===================== */}
      <group>
        <DuplexWall position={[0, lowerWallH / 2, -5.6]} size={[21.8, lowerWallH, 0.2]} textures={textures} photoMaps={photoMaps} />
        <DuplexWall position={[-10.8, lowerWallH / 2, 0]} size={[0.2, lowerWallH, 11.2]} textures={textures} photoMaps={photoMaps} />

        {/* Left Wing: 06 Parent's Bed (or Open Sky Garden on Inverted), 01 External Foyer, 02 Foyer/Mandir, 03 WFH Office */}
        {!isInverted && (
          <>
            <DuplexWall position={[-4.8, lowerWallH / 2, 3.72]} size={[0.18, lowerWallH, 3.75]} textures={textures} photoMaps={photoMaps} />
            <DuplexWall position={[-8.8, lowerWallH / 2, 3.8]} size={[0.16, lowerWallH, 3.6]} travertine textures={textures} photoMaps={photoMaps} />
          </>
        )}
        <DuplexWall position={[-7.8, lowerWallH / 2, 0.4]} size={[6.0, lowerWallH, 0.18]} textures={textures} photoMaps={photoMaps} />
        <DuplexWall position={[-7.4, lowerWallH / 2, -4.05]} size={[0.16, lowerWallH, 3.1]} textures={textures} photoMaps={photoMaps} />
        <DuplexWall position={[-7.4, lowerWallH / 2, -0.3]} size={[0.16, lowerWallH, 1.4]} textures={textures} photoMaps={photoMaps} />
        <DuplexWall position={[-4.8, lowerWallH / 2, -4.2]} size={[0.18, lowerWallH, 2.8]} textures={textures} photoMaps={photoMaps} />

        {/* 03 WFH Office Architectural Enclosure (Solid side wall all the way to back wall z=-5.6 + bronze-framed glass front) */}
        <DuplexWall position={[-2.4, lowerWallH / 2, -3.1]} size={[0.14, lowerWallH, 5.0]} textures={textures} photoMaps={photoMaps} />
        <group position={[-3.6, 0, -0.6]}>
          {/* Top & bottom dark-bronze aluminum framing tracks + vertical mullions */}
          <mesh position={[0, 0.04, 0]}>
            <boxGeometry args={[2.4, 0.08, 0.07]} />
            <meshStandardMaterial color="#2f2d2a" metalness={0.65} roughness={0.32} />
          </mesh>
          <mesh position={[0, lowerWallH - 0.04, 0]}>
            <boxGeometry args={[2.4, 0.08, 0.07]} />
            <meshStandardMaterial color="#2f2d2a" metalness={0.65} roughness={0.32} />
          </mesh>
          {[-1.18, -0.4, 0.4, 1.18].map((mx, mi) => (
            <mesh key={mi} position={[mx, lowerWallH / 2, 0]}>
              <boxGeometry args={[0.05, lowerWallH, 0.06]} />
              <meshStandardMaterial color="#2f2d2a" metalness={0.65} roughness={0.32} />
            </mesh>
          ))}
          <mesh position={[0, lowerWallH / 2, 0]}>
            <boxGeometry args={[2.32, lowerWallH - 0.1, 0.02]} />
            <meshStandardMaterial color="#d8e6ef" transparent opacity={0.14} roughness={0.1} />
          </mesh>
        </group>

        {/* Rear Stairwell Shaft Side Walls (x = 3.0 & x = 4.8, z: -5.6..-0.65) */}
        <DuplexWall position={[3.0, lowerWallH / 2, -3.12]} size={[0.18, lowerWallH, 4.95]} textures={textures} photoMaps={photoMaps} />
        <DuplexWall position={[4.8, lowerWallH / 2, -3.12]} size={[0.18, lowerWallH, 4.95]} travertine textures={textures} photoMaps={photoMaps} />

        {/* Right Wing: 09 Powder, 10A Bath (enclosed with solid North privacy wall!), 10 Lower Guest Bed, 11 Lower Guest Bed */}
        <DuplexWall position={[4.8, lowerWallH / 2, 3.42]} size={[0.18, lowerWallH, 4.35]} travertine textures={textures} photoMaps={photoMaps} />
        <DuplexWall position={[6.8, lowerWallH / 2, 3.85]} size={[0.18, lowerWallH, 3.5]} travertine textures={textures} photoMaps={photoMaps} />
        <DuplexWall position={[5.8, lowerWallH / 2, 1.2]} size={[2.0, lowerWallH, 0.18]} travertine textures={textures} photoMaps={photoMaps} />
        <DuplexWall position={[5.8, lowerWallH / 2, 5.56]} size={[2.0, lowerWallH, 0.18]} travertine textures={textures} photoMaps={photoMaps} />
        {!isInverted && (
          <DuplexWall position={[-9.8, lowerWallH / 2, 5.56]} size={[2.0, lowerWallH, 0.18]} travertine textures={textures} photoMaps={photoMaps} />
        )}
        <DuplexWall position={[9.5, lowerWallH / 2, 0.6]} size={[2.6, lowerWallH, 0.18]} textures={textures} photoMaps={photoMaps} />
        <DuplexWall position={[9.5, lowerWallH / 2, -0.6]} size={[2.6, lowerWallH, 0.18]} textures={textures} photoMaps={photoMaps} />
        <DuplexWall position={[6.8, lowerWallH / 2, -3.9]} size={[0.16, lowerWallH, 3.4]} travertine textures={textures} photoMaps={photoMaps} />
        {/* Solid travertine wall closing 11A Bath from East Hallway & connecting flush into Bedroom 11's doorway jamb! */}
        <DuplexWall position={[5.8, lowerWallH / 2, -0.6]} size={[2.0, lowerWallH, 0.18]} travertine textures={textures} photoMaps={photoMaps} />
        {/* Solid corner pillar connecting Bedroom 10 doorway jamb cleanly to 10A Bath corner */}
        <DuplexWall position={[6.8, lowerWallH / 2, 0.9]} size={[0.18, lowerWallH, 0.62]} travertine textures={textures} photoMaps={photoMaps} />
        {/* Clean transom wall headers over 10A & 11A internal bath doorways so no wall stops short of the ceiling */}
        <DuplexWall position={[6.8, 2.78, -1.4]} size={[0.16, 1.01, 1.6]} travertine textures={textures} photoMaps={photoMaps} />
        <DuplexWall position={[6.8, 2.78, 1.65]} size={[0.16, 1.01, 0.95]} travertine textures={textures} photoMaps={photoMaps} />
        {/* Proper Architectural Door Frames, Headers & Inward-Opening Walnut Doors for East Wing Bedrooms (10 & 11) */}
        <DuplexDoorway position={[7.5, 0, 0.6]} width={1.4} wallHeight={lowerWallH} />
        <DuplexDoorway position={[7.5, 0, -0.6]} rotationY={Math.PI} width={1.4} wallHeight={lowerWallH} />

        {/* Complete East Exterior Floor-to-Ceiling Glass Curtain Wall (x = 10.8, z: -5.6..+5.6) & North Bedroom Glass (z = 5.6) */}
        <group>
          {/* East Curtain Wall Tracks & Mullions */}
          <mesh position={[10.78, 0.04, 0]}>
            <boxGeometry args={[0.08, 0.08, 11.2]} />
            <meshStandardMaterial color="#383633" metalness={0.65} roughness={0.32} />
          </mesh>
          <mesh position={[10.78, lowerWallH - 0.04, 0]}>
            <boxGeometry args={[0.08, 0.08, 11.2]} />
            <meshStandardMaterial color="#383633" metalness={0.65} roughness={0.32} />
          </mesh>
          {[-5.55, -3.7, -1.85, -0.6, 0.6, 1.85, 3.7, 5.55].map((mz, mi) => (
            <mesh key={`em-${mi}`} position={[10.78, lowerWallH / 2, mz]}>
              <boxGeometry args={[0.07, lowerWallH, 0.06]} />
              <meshStandardMaterial color="#383633" metalness={0.65} roughness={0.32} />
            </mesh>
          ))}
          {isInterior && (
            <mesh position={[10.78, lowerWallH / 2, 0]}>
              <boxGeometry args={[0.02, lowerWallH - 0.08, 11.12]} />
              <meshStandardMaterial color="#d8e7f0" transparent opacity={0.14} roughness={0.08} />
            </mesh>
          )}
          {/* North Guest Bedroom 10 Glass Facade (x: 6.8..10.8, z = 5.58) */}
          <mesh position={[8.8, 0.04, 5.58]}>
            <boxGeometry args={[4.0, 0.08, 0.08]} />
            <meshStandardMaterial color="#383633" metalness={0.65} roughness={0.32} />
          </mesh>
          <mesh position={[8.8, lowerWallH - 0.04, 5.58]}>
            <boxGeometry args={[4.0, 0.08, 0.08]} />
            <meshStandardMaterial color="#383633" metalness={0.65} roughness={0.32} />
          </mesh>
          {[6.85, 8.15, 9.45, 10.75].map((mx, mi) => (
            <mesh key={`nm-${mi}`} position={[mx, lowerWallH / 2, 5.58]}>
              <boxGeometry args={[0.06, lowerWallH, 0.07]} />
              <meshStandardMaterial color="#383633" metalness={0.65} roughness={0.32} />
            </mesh>
          ))}
          {isInterior && (
            <mesh position={[8.8, lowerWallH / 2, 5.58]}>
              <boxGeometry args={[3.92, lowerWallH - 0.08, 0.02]} />
              <meshStandardMaterial color="#d8e7f0" transparent opacity={0.14} roughness={0.08} />
            </mesh>
          )}
        </group>
      </group>

      {/* ===================== DOUBLE-HEIGHT SALON ARCHITECTURE (5.85m Tall! Video 1:35 & duplex-penthouse.jpg!) ===================== */}
      <group>
        {/* Full 2-Storey Sculpted Geometric Vertical Teak-Slat Feature Wall (Right & Left Flanks of Double-Height Void) */}
        <mesh position={[4.68, fullVoidH / 2, 3.4]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.35, fullVoidH, 0.06]} />
          <meshStandardMaterial map={teakSlatMap} bumpMap={teakSlatBump} bumpScale={0.03} roughness={0.46} />
        </mesh>
        {!isInverted && (
          <mesh position={[-4.68, fullVoidH / 2, 3.7]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.8, fullVoidH, 0.06]} />
            <meshStandardMaterial map={teakSlatMap} bumpMap={teakSlatBump} bumpScale={0.03} roughness={0.46} />
          </mesh>
        )}

        {/* Double-Height Salon Upper Side Walls & 2-Storey Bronze Clerestory Glazing */}
        <mesh position={[-4.8, upperY + 1.25, 3.03]} castShadow receiveShadow>
          <boxGeometry args={[0.18, 2.5, 5.15]} />
          <meshStandardMaterial color="#f0ebe2" roughness={0.82} />
        </mesh>
        <mesh position={[4.8, upperY + 1.25, 3.03]} castShadow receiveShadow>
          <boxGeometry args={[0.18, 2.5, 5.15]} />
          <meshStandardMaterial color="#f0ebe2" roughness={0.82} />
        </mesh>
        {isInterior && (
          <>
            {/* Double-Height Salon Roof Slab (y = 5.85m) + Balcony Double-Height Teak Soffit */}
            <mesh position={[0, fullVoidH + 0.05, 0]} receiveShadow>
              <boxGeometry args={[21.8, 0.12, 11.4]} />
              <meshStandardMaterial color="#f5f1ea" roughness={0.88} />
            </mesh>
            <mesh position={[balconyCenterX, fullVoidH + 0.02, 6.85]} receiveShadow>
              <boxGeometry args={[balconyWidth + 0.2, 0.14, 2.55]} />
              <meshStandardMaterial map={textures.walnutFlutedAlbedo} roughness={0.5} />
            </mesh>
            {/* Warm Golden Top Cove Wash over 2-Storey Teak Slat Feature Wall */}
            <mesh position={[4.58, fullVoidH - 0.04, 3.4]}>
              <boxGeometry args={[0.06, 0.03, 4.3]} />
              <meshStandardMaterial color="#fff5df" emissive="#ffd180" emissiveIntensity={timeOfDay === 'night' ? 2.8 : 1.65} toneMapped={false} />
            </mesh>
            {/* 2-Storey Sheer Pleated Linen Curtains framing the Double-Height Lakefront Portal */}
            {[-4.38, 4.38].map((cx, cIdx) => (
              <group key={cIdx} position={[cx, fullVoidH / 2, 5.44]}>
                {[-0.24, -0.12, 0, 0.12, 0.24].map((dx, fIdx) => (
                  <mesh key={fIdx} position={[dx, 0, fIdx % 2 === 0 ? 0.035 : -0.025]} castShadow>
                    <cylinderGeometry args={[0.065, 0.075, fullVoidH - 0.08, 10]} />
                    <meshStandardMaterial color="#f2ede4" roughness={0.92} transparent opacity={0.82} />
                  </mesh>
                ))}
              </group>
            ))}
            {/* 2-Storey Dark-Bronze Clerestory Curtain Wall above Balcony Portal */}
            <mesh position={[0.15, upperY + 1.25, 5.6]}>
              <boxGeometry args={[9.5, 2.5, 0.03]} />
              <meshStandardMaterial color="#d8e7f0" transparent opacity={0.14} roughness={0.08} />
            </mesh>
            <mesh position={[0.15, upperY, 5.6]}>
              <boxGeometry args={[9.5, 0.1, 0.09]} />
              <meshStandardMaterial color="#2a2927" metalness={0.72} roughness={0.28} />
            </mesh>
          </>
        )}

        {/* 6 Dramatic Suspended White Organic Sculptural Teardrop / Floating Petal Pendants (Video 1:35!) */}
        {[
          { pos: [-1.4, 4.95, 3.15] as [number, number, number], s: [1.15, 0.22, 0.72] as [number, number, number], r: 0.35 },
          { pos: [0.35, 4.45, 3.85] as [number, number, number], s: [0.98, 0.2, 0.62] as [number, number, number], r: -0.42 },
          { pos: [1.85, 5.05, 3.35] as [number, number, number], s: [1.08, 0.22, 0.68] as [number, number, number], r: 0.22 },
          { pos: [1.05, 3.95, 2.35] as [number, number, number], s: [0.76, 0.18, 0.48] as [number, number, number], r: 0.85 },
          { pos: [-0.35, 3.72, 2.1] as [number, number, number], s: [0.68, 0.17, 0.44] as [number, number, number], r: -0.6 },
          { pos: [2.45, 4.25, 4.35] as [number, number, number], s: [0.74, 0.18, 0.5] as [number, number, number], r: 0.5 },
        ].map((p, idx) => (
          <group key={idx} position={p.pos} rotation={[0, p.r, 0]}>
            <mesh position={[0, (fullVoidH - p.pos[1]) / 2, 0]}>
              <cylinderGeometry args={[0.005, 0.005, Math.max(0.4, fullVoidH - p.pos[1]), 6]} />
              <meshStandardMaterial color="#3c3a37" metalness={0.6} roughness={0.4} />
            </mesh>
            <mesh scale={p.s} castShadow>
              <sphereGeometry args={[0.55, 22, 16]} />
              <meshStandardMaterial color="#fdfaf2" emissive="#ffe5b4" emissiveIntensity={0.72} roughness={0.42} />
            </mesh>
          </group>
        ))}

        {/* --- FOREGROUND LOUNGE: Real Sculpted 3D Sofa + Accent Lounge Chair + Sculptural Tiered Coffee Table --- */}
        <RoundedBox args={[3.9, 0.018, 3.6]} radius={0.008} position={[-2.35, 0.009, 3.6]} receiveShadow>
          <meshStandardMaterial map={textures.rugAlbedo} roughness={0.96} />
        </RoundedBox>
        <Suspense fallback={null}>
          <RealModel
            url={REAL_MODELS.sofa}
            position={[-2.6, 0.018, 4.45]}
            rotation={[0, Math.PI, 0]}
            targetWidth={2.75}
          />
          <RealModel
            url={REAL_MODELS.loungeChair}
            position={[-3.85, 0.018, 2.85]}
            rotation={[0, 1.05, 0]}
            targetHeight={0.84}
          />
        </Suspense>
        {/* Sculptural Tiered Nesting Coffee Table (Travertine Cube + Round Dark Walnut Top + Oval Marble Top + Walnut Block!) */}
        <group position={[-2.5, 0, 2.85]}>
          <RoundedBox args={[0.55, 0.36, 0.52]} radius={0.02} position={[-0.38, 0.18, -0.14]} castShadow>
            <meshStandardMaterial map={textures.travertineAlbedo} roughness={0.48} />
          </RoundedBox>
          <mesh position={[-0.24, 0.38, -0.05]} castShadow>
            <cylinderGeometry args={[0.48, 0.48, 0.04, 28]} />
            <meshStandardMaterial map={textures.walnutSmoothAlbedo} roughness={0.3} />
          </mesh>
          <RoundedBox args={[0.64, 0.28, 0.5]} radius={0.02} position={[0.32, 0.14, 0.18]} castShadow>
            <meshStandardMaterial map={textures.walnutSmoothAlbedo} roughness={0.38} />
          </RoundedBox>
          <mesh position={[0.26, 0.31, 0.16]} scale={[1.25, 1, 0.85]} castShadow>
            <cylinderGeometry args={[0.48, 0.48, 0.04, 28]} />
            <meshStandardMaterial map={textures.calacattaAlbedo} roughness={0.2} />
          </mesh>
        </group>

        {/* --- CENTER DINING: Oval Walnut Table on Twin Conical Pedestals + 6 Real Sculpted 3D Dining Chairs --- */}
        <group position={[1.85, 0, 3.45]}>
          <mesh position={[0, 0.76, 0]} scale={[1.45, 1, 0.68]}>
            <cylinderGeometry args={[0.88, 0.88, 0.06, 28]} />
            <meshStandardMaterial
              map={photoMaps.walnutDiff}
              roughness={0.36}
            />
          </mesh>
          <mesh position={[-0.75, 0.37, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.26, 0.74, 22]} />
            <meshStandardMaterial map={photoMaps.walnutDiff} normalMap={photoMaps.walnutNor} roughness={0.42} />
          </mesh>
          <mesh position={[0.75, 0.37, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.26, 0.74, 22]} />
            <meshStandardMaterial map={photoMaps.walnutDiff} normalMap={photoMaps.walnutNor} roughness={0.42} />
          </mesh>
          <Suspense fallback={null}>
            {[-0.78, 0, 0.78].map((cx, i) => (
              <React.Fragment key={i}>
                <RealModel url={REAL_MODELS.diningChair} position={[cx, 0, -0.72]} rotation={[0, 0, 0]} targetHeight={0.86} />
                <RealModel url={REAL_MODELS.diningChair} position={[cx, 0, 0.72]} rotation={[0, Math.PI, 0]} targetHeight={0.86} />
              </React.Fragment>
            ))}
            <RealModel url={REAL_MODELS.ceramicVase} position={[0, 0.79, 0]} targetHeight={0.3} />
          </Suspense>
        </group>
      </group>

      {/* ===================== 07 OPEN DUPLEX KITCHEN (Flush against back wall z=-5.5 — zero gap behind kitchen!) ===================== */}
      <group position={[0.25, 0, -5.12]}>
        <RoundedBox args={[4.4, 0.88, 0.68]} radius={0.012} position={[0, 0.44, 0]}>
          <meshStandardMaterial color="#5e412c" roughness={0.44} />
        </RoundedBox>
        <mesh position={[0, 0.9, 0]}>
          <boxGeometry args={[4.44, 0.04, 0.7]} />
          <meshStandardMaterial color="#f7f5f0" roughness={0.2} />
        </mesh>
        {/* Induction Hob & Stainless Undermount Sink */}
        <mesh position={[-0.85, 0.925, 0]}>
          <boxGeometry args={[0.72, 0.012, 0.48]} />
          <meshStandardMaterial color="#18191c" roughness={0.18} />
        </mesh>
        <mesh position={[0.95, 0.915, 0]}>
          <boxGeometry args={[0.62, 0.02, 0.42]} />
          <meshStandardMaterial color="#bfc4ca" metalness={0.75} roughness={0.25} />
        </mesh>
        <mesh position={[0.95, 1.08, -0.22]}>
          <cylinderGeometry args={[0.015, 0.015, 0.3, 10]} />
          <meshStandardMaterial color="#cfa963" metalness={0.85} roughness={0.24} />
        </mesh>
        {/* Fluted White Tile Backsplash + Upper Walnut Cabinets + Under-Cabinet LED */}
        <mesh position={[0, 1.5, -0.29]}>
          <boxGeometry args={[4.4, 1.15, 0.05]} />
          <meshStandardMaterial color="#f4f1eb" roughness={0.4} />
        </mesh>
        <mesh position={[0, 2.52, -0.05]}>
          <boxGeometry args={[4.4, 0.95, 0.56]} />
          <meshStandardMaterial color="#5e412c" roughness={0.44} />
        </mesh>
        <mesh position={[0, 2.02, -0.14]}>
          <boxGeometry args={[4.2, 0.025, 0.05]} />
          <meshStandardMaterial color="#fff3d6" emissive="#ffd180" emissiveIntensity={1.6} />
        </mesh>
        {/* Crisp White Waterfall Quartz Breakfast Island */}
        <RoundedBox args={[3.1, 0.88, 0.78]} radius={0.016} position={[-0.2, 0.44, 2.65]}>
          <meshStandardMaterial color="#f6f3ed" roughness={0.24} />
        </RoundedBox>
      </group>

      {/* ===================== THREE WALL-MOUNTED LUXURY ENSUITE BATHROOMS (10A, 11A & 6A) ===================== */}
      <DuplexLuxuryBathroom centerX={5.8} backWallZ={1.29} wcWallSide="left" hasTub />
      <DuplexLuxuryBathroom centerX={5.8} backWallZ={-5.5} wcWallSide="left" />
      {!isInverted && <DuplexLuxuryBathroom centerX={-9.8} backWallZ={0.49} wcWallSide="right" />}

      {/* ===================== 03 LOWER OFFICE (WFH) — Brochure Page 25 Lower (x: -4.7..-2.4, z: -3.8..-0.6) ===================== */}
      <group position={[-3.55, 0, -2.45]}>
        <RoundedBox args={[1.65, 0.055, 0.72]} radius={0.015} position={[0, 0.75, 0]} castShadow>
          <meshStandardMaterial map={textures.walnutSmoothAlbedo} roughness={0.36} />
        </RoundedBox>
        <mesh position={[-0.74, 0.37, 0]} castShadow>
          <boxGeometry args={[0.05, 0.74, 0.64]} />
          <meshStandardMaterial color="#3c281c" roughness={0.46} />
        </mesh>
        <mesh position={[0.74, 0.37, 0]} castShadow>
          <boxGeometry args={[0.05, 0.74, 0.64]} />
          <meshStandardMaterial color="#3c281c" roughness={0.46} />
        </mesh>
        <RoundedBox args={[0.72, 0.34, 0.02]} radius={0.008} position={[0, 1.04, -0.18]} castShadow>
          <meshStandardMaterial color="#18191d" metalness={0.7} roughness={0.22} />
        </RoundedBox>
        <mesh position={[0.62, 0.94, -0.14]}>
          <sphereGeometry args={[0.085, 14, 12]} />
          <meshStandardMaterial color="#fff4dc" emissive="#ffd180" emissiveIntensity={1.2} />
        </mesh>
        <Suspense fallback={null}>
          <RealModel url={REAL_MODELS.diningChair} position={[0, 0, 0.56]} rotation={[0, Math.PI, 0]} targetHeight={0.86} />
        </Suspense>
      </group>

      {/* ===================== 12 PROVISION FOR PRIVATE INTERNAL LIFT (4'-6" × 4'-6") + LOWER BEDROOMS ===================== */}
      <mesh position={[-5.45, 1.15, 0.28]}>
        <boxGeometry args={[1.15, 2.3, 0.06]} />
        <meshStandardMaterial color="#6e5a42" metalness={0.76} roughness={0.24} />
      </mesh>
      {/* Lower Bedrooms with Warm Wood Headboards & Burnt-Orange Terracotta Throws (Video 1:57 lower-left!) */}
      {!isInverted && (
        <group position={[-6.05, 0, 3.25]} rotation={[0, -Math.PI / 2, 0]}>
          <RoundedBox args={[1.95, 0.34, 2.05]} radius={0.1} position={[0, 0.32, 0]} castShadow>
            <meshStandardMaterial color="#f5f1ea" roughness={0.88} />
          </RoundedBox>
          <RoundedBox args={[2.25, 1.18, 0.14]} radius={0.04} position={[0, 0.72, -1.04]} castShadow>
            <meshStandardMaterial map={textures.walnutSmoothAlbedo} roughness={0.42} />
          </RoundedBox>
          <RoundedBox args={[1.98, 0.28, 0.68]} radius={0.07} position={[0, 0.36, 0.64]} castShadow>
            <meshStandardMaterial color="#c45d31" roughness={0.88} />
          </RoundedBox>
        </group>
      )}
      <group position={[7.95, 0, 3.25]} rotation={[0, Math.PI / 2, 0]}>
        <RoundedBox args={[1.95, 0.34, 2.05]} radius={0.1} position={[0, 0.32, 0]} castShadow>
          <meshStandardMaterial color="#f5f1ea" roughness={0.88} />
        </RoundedBox>
        <RoundedBox args={[2.25, 1.18, 0.14]} radius={0.04} position={[0, 0.72, -1.04]} castShadow>
          <meshStandardMaterial map={textures.walnutSmoothAlbedo} roughness={0.42} />
        </RoundedBox>
        <RoundedBox args={[1.98, 0.28, 0.68]} radius={0.07} position={[0, 0.36, 0.64]} castShadow>
          <meshStandardMaterial color="#c45d31" roughness={0.88} />
        </RoundedBox>
      </group>
      <group position={[8.05, 0, -3.65]} rotation={[0, Math.PI / 2, 0]}>
        <RoundedBox args={[1.85, 0.34, 2.0]} radius={0.1} position={[0, 0.32, 0]} castShadow>
          <meshStandardMaterial color="#f5f1ea" roughness={0.88} />
        </RoundedBox>
        <RoundedBox args={[2.15, 1.12, 0.14]} radius={0.04} position={[0, 0.7, -1.02]} castShadow>
          <meshStandardMaterial map={textures.walnutSmoothAlbedo} roughness={0.42} />
        </RoundedBox>
        <RoundedBox args={[1.88, 0.28, 0.66]} radius={0.07} position={[0, 0.36, 0.62]} castShadow>
          <meshStandardMaterial color="#588096" roughness={0.88} />
        </RoundedBox>
      </group>

      {/* ===================== REAR CORE FLOATING WALNUT STAIRCASE (Brochure Page 25: x: 3.2..4.65, z: -0.65 -> -4.55) ===================== */}
      <group position={[3.92, 0, 0]}>
        <mesh position={[0.32, 1.58, -2.6]} rotation={[0.705, 0, 0]} castShadow>
          <boxGeometry args={[0.08, 0.22, 5.15]} />
          <meshStandardMaterial color="#232220" metalness={0.72} roughness={0.32} />
        </mesh>
        <mesh position={[-0.32, 1.58, -2.6]} rotation={[0.705, 0, 0]} castShadow>
          <boxGeometry args={[0.08, 0.22, 5.15]} />
          <meshStandardMaterial color="#232220" metalness={0.72} roughness={0.32} />
        </mesh>
        {Array.from({ length: 13 }).map((_, i) => (
          <RoundedBox
            key={i}
            args={[1.22, 0.06, 0.3]}
            radius={0.012}
            smoothness={2}
            position={[0, (i + 1) * 0.24 - 0.03, -0.65 - (i + 0.5) * 0.3]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial map={textures.walnutSmoothAlbedo} roughness={0.38} />
          </RoundedBox>
        ))}
      </group>

      {/* ===================== UPPER MEZZANINE LEVEL (y = 3.35m — Brochure Page 25 Upper + Video 1:35 & 1:57!) ===================== */}
      <group position={[0, upperY, 0]}>
        {/* Structural Slabs split cleanly around Rear Stairwell Shaft (x: 3.15..4.70, z: -4.55..-0.65) */}
        <mesh position={[-3.825, -0.06, -2.575]} castShadow receiveShadow>
          <boxGeometry args={[13.95, 0.16, 6.05]} />
          <meshStandardMaterial color="#f2eee6" roughness={0.72} />
        </mesh>
        <mesh position={[7.75, -0.06, -2.575]} castShadow receiveShadow>
          <boxGeometry args={[6.1, 0.16, 6.05]} />
          <meshStandardMaterial color="#f2eee6" roughness={0.72} />
        </mesh>
        {/* Continuous 4'-9" Front Overlook Passage Bridge in front of stairwell */}
        <mesh position={[3.925, -0.06, -0.1]} castShadow receiveShadow>
          <boxGeometry args={[1.55, 0.16, 1.1]} />
          <meshStandardMaterial color="#f2eee6" roughness={0.72} />
        </mesh>
        {/* Rear Top Staircase Landing Bridge behind stairwell */}
        <mesh position={[3.925, -0.06, -5.075]} castShadow receiveShadow>
          <boxGeometry args={[1.55, 0.16, 1.05]} />
          <meshStandardMaterial color="#f2eee6" roughness={0.72} />
        </mesh>

        {/* Crisp Matte White Cantilevered Mezzanine Fascia Edge + Warm Teak-Plank Underside Soffit (Video 1:35!) */}
        <mesh position={[0, -0.05, 0.45]}>
          <boxGeometry args={[12.2, 0.24, 0.08]} />
          <meshStandardMaterial color="#faf8f3" roughness={0.62} />
        </mesh>
        <mesh position={[-3.825, -0.15, -2.575]}>
          <boxGeometry args={[13.95, 0.03, 6.0]} />
          <meshStandardMaterial map={textures.walnutFlutedAlbedo} roughness={0.48} />
        </mesh>
        <mesh position={[7.75, -0.15, -2.575]}>
          <boxGeometry args={[6.1, 0.03, 6.0]} />
          <meshStandardMaterial map={textures.walnutFlutedAlbedo} roughness={0.48} />
        </mesh>
        <mesh position={[3.925, -0.15, -0.1]}>
          <boxGeometry args={[1.55, 0.03, 1.1]} />
          <meshStandardMaterial map={textures.walnutFlutedAlbedo} roughness={0.48} />
        </mesh>

        {/* Solid Ceilings over Lower Bedroom Wings (keeps ONLY Central Salon & Inverted Sky Garden double-height!) */}
        {isInterior && (
          <>
            {!isInverted && (
              <mesh position={[-7.8, -0.04, 3.0]} receiveShadow>
                <boxGeometry args={[6.1, 0.14, 5.25]} />
                <meshStandardMaterial color="#f5f1ea" roughness={0.86} />
              </mesh>
            )}
            <mesh position={[7.8, -0.04, 3.0]} receiveShadow>
              <boxGeometry args={[6.1, 0.14, 5.25]} />
              <meshStandardMaterial color="#f5f1ea" roughness={0.86} />
            </mesh>
            {/* Upper Mezzanine Roof / Ceiling Slab (y = 3.35 + 2.50 = 5.85m) */}
            <mesh position={[0, 2.5, -2.6]} receiveShadow>
              <boxGeometry args={[21.8, 0.12, 6.1]} />
              <meshStandardMaterial color="#f5f1ea" roughness={0.88} />
            </mesh>
          </>
        )}

        {/* Travertine Flooring on Upper Mezzanine (split cleanly around rear stairwell!) */}
        <mesh position={[-1.425, 0.025, -2.575]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[9.15, 5.95]} />
          <meshStandardMaterial map={textures.ivoryMarbleAlbedo} roughnessMap={textures.ivoryMarbleRoughness} roughness={0.38} />
        </mesh>
        <mesh position={[7.75, 0.025, -2.575]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[6.1, 5.95]} />
          <meshStandardMaterial map={textures.ivoryMarbleAlbedo} roughnessMap={textures.ivoryMarbleRoughness} roughness={0.38} />
        </mesh>
        <mesh position={[3.925, 0.025, -0.1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[1.55, 1.1]} />
          <meshStandardMaterial map={textures.ivoryMarbleAlbedo} roughnessMap={textures.ivoryMarbleRoughness} roughness={0.38} />
        </mesh>
        <mesh position={[3.925, 0.025, -5.075]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[1.55, 1.05]} />
          <meshStandardMaterial map={textures.ivoryMarbleAlbedo} roughnessMap={textures.ivoryMarbleRoughness} roughness={0.38} />
        </mesh>

        {/* Continuous Unbroken Frameless Clear Glass Overlook Balustrade + Slim Bronze Top Rail (Video 1:35!) */}
        <mesh position={[0.0, 0.54, 0.36]}>
          <boxGeometry args={[12.0, 1.04, 0.03]} />
          <meshStandardMaterial color="#dce8f0" transparent opacity={0.22} roughness={0.08} />
        </mesh>
        <mesh position={[0.0, 1.07, 0.36]}>
          <boxGeometry args={[12.04, 0.04, 0.055]} />
          <meshStandardMaterial color="#6e5a42" metalness={0.78} roughness={0.24} />
        </mesh>

        {/* Rear Stairwell Glass Safety Guardrails (Left, Right, and Front of stairwell opening) */}
        <mesh position={[3.15, 0.54, -2.6]}>
          <boxGeometry args={[0.03, 1.04, 3.9]} />
          <meshStandardMaterial color="#dce8f0" transparent opacity={0.24} roughness={0.08} />
        </mesh>
        <mesh position={[4.7, 0.54, -2.6]}>
          <boxGeometry args={[0.03, 1.04, 3.9]} />
          <meshStandardMaterial color="#dce8f0" transparent opacity={0.24} roughness={0.08} />
        </mesh>
        <mesh position={[3.925, 0.54, -0.65]}>
          <boxGeometry args={[1.55, 1.04, 0.03]} />
          <meshStandardMaterial color="#dce8f0" transparent opacity={0.24} roughness={0.08} />
        </mesh>
        <mesh position={[3.925, 1.07, -0.65]}>
          <boxGeometry args={[1.58, 0.04, 0.055]} />
          <meshStandardMaterial color="#6e5a42" metalness={0.78} roughness={0.24} />
        </mesh>

        {/* Upper Mezzanine Complete Perimeter Enclosure & Room Partitions */}
        <mesh position={[0, 1.24, -5.6]} castShadow receiveShadow>
          <boxGeometry args={[21.8, 2.48, 0.2]} />
          <meshStandardMaterial color="#f1ece3" roughness={0.82} />
        </mesh>
        <mesh position={[-10.8, 1.24, -2.6]} castShadow receiveShadow>
          <boxGeometry args={[0.2, 2.48, 6.0]} />
          <meshStandardMaterial color="#f1ece3" roughness={0.82} />
        </mesh>
        <mesh position={[-8.4, 1.24, 0.36]} castShadow receiveShadow>
          <boxGeometry args={[4.8, 2.48, 0.18]} />
          <meshStandardMaterial color="#f1ece3" roughness={0.82} />
        </mesh>
        <mesh position={[8.4, 1.24, 0.36]} castShadow receiveShadow>
          <boxGeometry args={[4.8, 2.48, 0.18]} />
          <meshStandardMaterial color="#f1ece3" roughness={0.82} />
        </mesh>
        {/* Partition: Left Upper Kid's Suite (x = -6.0, open doorway z: -2.0..-0.6) */}
        <mesh position={[-6.0, 1.24, -3.82]} castShadow receiveShadow>
          <boxGeometry args={[0.18, 2.48, 3.55]} />
          <meshStandardMaterial color="#f1ece3" roughness={0.82} />
        </mesh>
        <mesh position={[-6.0, 1.24, -0.07]} castShadow receiveShadow>
          <boxGeometry args={[0.18, 2.48, 0.95]} />
          <meshStandardMaterial color="#f1ece3" roughness={0.82} />
        </mesh>
        {/* Partition: Right Upper Master Suite (x = +6.0, open doorway z: -1.4..+0.3) */}
        <mesh position={[6.0, 1.24, -3.52]} castShadow receiveShadow>
          <boxGeometry args={[0.18, 2.48, 4.15]} />
          <meshStandardMaterial color="#f1ece3" roughness={0.82} />
        </mesh>

        {/* --- 01 UPPER ENTERTAINMENT ROOM (30'-4.5" × 14'-0") + 02 PANTRY --- */}
        <group position={[-1.4, 0, -2.85]}>
          <RoundedBox args={[5.4, 0.02, 3.6]} radius={0.008} position={[0, 0.01, 0]} receiveShadow>
            <meshStandardMaterial map={textures.rugAlbedo} roughness={0.96} />
          </RoundedBox>
          <mesh position={[0, 1.24, -2.55]} castShadow>
            <boxGeometry args={[5.6, 2.44, 0.06]} />
            <meshStandardMaterial map={teakSlatMap} roughness={0.48} />
          </mesh>
          <RoundedBox args={[2.18, 1.18, 0.04]} radius={0.01} position={[0, 1.38, -2.48]} castShadow>
            <meshStandardMaterial color="#101114" roughness={0.14} metalness={0.6} envMapIntensity={1.4} />
          </RoundedBox>
          <RoundedBox args={[3.6, 0.34, 0.44]} radius={0.02} position={[0, 0.22, -2.25]} castShadow>
            <meshStandardMaterial color="#3c3a38" roughness={0.45} />
          </RoundedBox>
          {/* Real Sculpted 3D Entertainment Lounge Sofa + Mid-Century Chair + Cocktail Table */}
          <Suspense fallback={null}>
            <RealModel url={REAL_MODELS.sofa} position={[0, 0.02, 1.38]} rotation={[0, Math.PI, 0]} targetWidth={2.95} />
            <RealModel url={REAL_MODELS.loungeChair} position={[-2.15, 0.02, 0.2]} rotation={[0, 1.15, 0]} targetHeight={0.84} />
            <RealModel url={REAL_MODELS.plantTall} position={[2.45, 0.02, -1.85]} targetHeight={1.5} />
          </Suspense>
          <mesh position={[0, 0.18, -0.05]} castShadow>
            <cylinderGeometry args={[0.66, 0.6, 0.36, 28]} />
            <meshStandardMaterial map={textures.calacattaAlbedo} roughness={0.22} />
          </mesh>
        </group>

        {/* --- 03 UPPER KID'S BEDROOM (Left Wing — Video 1:57 Upper-Left: White Backlit Headboard Niche + Abstract Art!) --- */}
        <group position={[-8.3, 0, -2.85]}>
          <RoundedBox args={[2.0, 0.34, 2.05]} radius={0.1} position={[0, 0.28, -0.4]} castShadow>
            <meshStandardMaterial color="#f5f1ea" roughness={0.88} />
          </RoundedBox>
          <RoundedBox args={[2.45, 1.1, 0.12]} radius={0.04} position={[0, 0.72, -1.48]} castShadow>
            <meshStandardMaterial color="#f4f1ea" roughness={0.82} />
          </RoundedBox>
          {/* Warm Backlit Horizontal Headboard Niche Strip (Video 1:57!) */}
          <mesh position={[0, 1.3, -1.48]}>
            <boxGeometry args={[2.35, 0.04, 0.06]} />
            <meshStandardMaterial color="#fff6e0" emissive="#ffd894" emissiveIntensity={1.5} />
          </mesh>
          <RoundedBox args={[2.02, 0.26, 0.64]} radius={0.07} position={[0, 0.35, 0.22]} castShadow>
            <meshStandardMaterial color="#4e7fa3" roughness={0.88} />
          </RoundedBox>
        </group>

        {/* --- 05 UPPER MASTER SUITE (Right Wing, 12'-0" × 20'-0") + East Glass Mullions & Nightstands --- */}
        <group position={[8.35, 0, -2.65]}>
          <RoundedBox args={[2.1, 0.36, 2.12]} radius={0.1} position={[0.15, 0.28, -0.45]} castShadow receiveShadow>
            <meshStandardMaterial color="#f6f2eb" roughness={0.88} />
          </RoundedBox>
          <RoundedBox args={[2.4, 1.15, 0.14]} radius={0.05} position={[0.15, 0.72, -1.58]} castShadow>
            <meshStandardMaterial map={textures.boucleAlbedo} roughness={0.9} />
          </RoundedBox>
          <RoundedBox args={[2.12, 0.28, 0.72]} radius={0.07} position={[0.15, 0.35, 0.2]} castShadow>
            <meshStandardMaterial color="#4f94ad" roughness={0.88} />
          </RoundedBox>
          {/* Pillows & Twin Walnut Nightstands with Warm Globe Lamps */}
          {[-0.45, 0.75].map((px, i) => (
            <RoundedBox key={i} args={[0.72, 0.24, 0.22]} radius={0.07} position={[px, 0.56, -1.25]} rotation={[0.25, 0, 0]} castShadow>
              <meshStandardMaterial color="#faf7f2" roughness={0.88} />
            </RoundedBox>
          ))}
          {[-1.32, 1.62].map((nx, i) => (
            <group key={i} position={[nx, 0, -1.28]}>
              <RoundedBox args={[0.46, 0.48, 0.44]} radius={0.02} position={[0, 0.24, 0]} castShadow>
                <meshStandardMaterial map={textures.walnutSmoothAlbedo} roughness={0.42} />
              </RoundedBox>
              <mesh position={[0, 0.62, 0]}>
                <sphereGeometry args={[0.09, 14, 12]} />
                <meshStandardMaterial color="#fff4dc" emissive="#ffd180" emissiveIntensity={1.2} />
              </mesh>
            </group>
          ))}
          {/* East Exterior Panoramic Glass Window Wall & Bronze Mullions (x = 10.75 -> local x = 2.4) */}
          <mesh position={[2.4, 1.24, 0.05]}>
            <boxGeometry args={[0.04, 2.44, 5.85]} />
            <meshStandardMaterial color="#d8e7f0" transparent opacity={0.16} roughness={0.08} />
          </mesh>
          {[-2.8, -0.9, 1.0, 2.9].map((mz, idx) => (
            <mesh key={idx} position={[2.4, 1.24, mz]}>
              <boxGeometry args={[0.08, 2.48, 0.06]} />
              <meshStandardMaterial color="#353330" metalness={0.7} roughness={0.3} />
            </mesh>
          ))}
          {/* Warm Upper Master Ambient Bounce */}
          {isInterior && (
            <pointLight position={[0, 2.0, 0]} intensity={2.4} distance={10} decay={2} color="#ffebd2" />
          )}
        </group>

        {/* Warm Upper Mezzanine Entertainment Ambient Light */}
        {isInterior && (
          <pointLight position={[-1.4, 2.1, -2.0]} intensity={3.2} distance={14} decay={1.8} color="#fff0dc" />
        )}
      </group>
    </group>
  );
};
