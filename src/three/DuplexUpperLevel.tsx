import React, { Suspense } from 'react';
import { RoundedBox } from '@react-three/drei';
import { ProceduralTextureSet } from './textures';
import { REAL_MODELS, RealModel } from './RealModel';
import { WoodFinish } from '../data/finishesAndUnits';

interface DuplexUpperLevelProps {
  textures: ProceduralTextureSet;
  woodFinish: WoodFinish;
  isInterior: boolean;
}

/**
 * Complete 5BE2HK + WFH Double-Height Duplex Penthouse Architecture (Brochure Pages 25–26 & Ellemento-16.jpeg):
 * - Lower Level: Dedicated 03 Office (WFH) + Floating Walnut & Glass Architectural Staircase + Private Internal Lift
 * - Upper Mezzanine (y = 3.15m): 01 Entertainment Room overlooking the double-height void + 05 Upper Master Suite + 06 Upper Open Sky Terrace
 */
export const DuplexUpperLevel: React.FC<DuplexUpperLevelProps> = ({
  textures,
  woodFinish,
  isInterior,
}) => {
  const isDarkWalnut = woodFinish === 'dark-walnut';
  const upperY = 3.32;

  return (
    <group>
      {/* ===================== 03. OFFICE (WFH) — Upper-level study alcove against rear wall (x: 1.35..3.75, z: -5.5..-3.85) ===================== */}
      <group position={[2.55, upperY, -4.7]}>
        {/* Acoustic glass side partition separating study from Entertainment Room */}
        <mesh position={[-1.2, 1.2, -0.05]}>
          <boxGeometry args={[0.03, 2.4, 1.8]} />
          <meshStandardMaterial color="#dce6ed" transparent opacity={0.2} roughness={0.08} />
        </mesh>
        <mesh position={[-1.2, 1.2, 0.85]}>
          <boxGeometry args={[0.06, 2.44, 0.05]} />
          <meshStandardMaterial color="#2a241f" metalness={0.7} roughness={0.3} />
        </mesh>

        {/* Executive Walnut WFH Desk + Dual Monitor Setup + Desk Lamp */}
        <RoundedBox args={[1.72, 0.055, 0.72]} radius={0.018} smoothness={2} position={[0, 0.75, 0]} castShadow receiveShadow>
          <meshStandardMaterial map={textures.walnutSmoothAlbedo} roughness={0.36} />
        </RoundedBox>
        <mesh position={[-0.78, 0.37, 0]} castShadow>
          <boxGeometry args={[0.05, 0.74, 0.64]} />
          <meshStandardMaterial color="#3c281c" roughness={0.48} />
        </mesh>
        <mesh position={[0.78, 0.37, 0]} castShadow>
          <boxGeometry args={[0.05, 0.74, 0.64]} />
          <meshStandardMaterial color="#3c281c" roughness={0.48} />
        </mesh>
        {/* Sleek Ultrawide Monitor */}
        <RoundedBox args={[0.72, 0.34, 0.02]} radius={0.008} smoothness={2} position={[0, 1.04, -0.18]} castShadow>
          <meshStandardMaterial color="#18191d" metalness={0.7} roughness={0.22} />
        </RoundedBox>
        <mesh position={[0, 0.84, -0.18]}>
          <cylinderGeometry args={[0.02, 0.025, 0.16, 10]} />
          <meshStandardMaterial color="#2b2c30" metalness={0.8} roughness={0.25} />
        </mesh>
        {/* Warm Brass WFH Desk Lamp */}
        <mesh position={[0.64, 0.84, -0.14]}>
          <cylinderGeometry args={[0.05, 0.065, 0.14, 14]} />
          <meshStandardMaterial color="#c8a76b" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0.64, 0.96, -0.14]}>
          <sphereGeometry args={[0.09, 14, 12]} />
          <meshStandardMaterial color="#fff4dc" emissive="#ffd180" emissiveIntensity={1.2} />
        </mesh>

        {/* Executive Chair */}
        <Suspense fallback={null}>
          <RealModel
            url={REAL_MODELS.diningChair}
            position={[0, 0, 0.56]}
            rotation={[0, Math.PI, 0]}
            targetHeight={0.88}
          />
        </Suspense>
      </group>

      {/* ===================== FLOATING WALNUT STAIRCASE — pushed INSIDE rear core per Brochure Page 25 ===================== */}
      {/* Sits cleanly inside the rear stairwell shaft (x: 3.35..4.65, z: -0.65 bottom -> -4.55 top), ZERO intrusion into Living/Dining! */}
      <group position={[4.0, 0, 0]}>
        <mesh position={[0.32, 1.56, -2.6]} rotation={[0.705, 0, 0]} castShadow>
          <boxGeometry args={[0.08, 0.22, 5.12]} />
          <meshStandardMaterial color="#232220" metalness={0.72} roughness={0.32} />
        </mesh>
        <mesh position={[-0.32, 1.56, -2.6]} rotation={[0.705, 0, 0]} castShadow>
          <boxGeometry args={[0.08, 0.22, 5.12]} />
          <meshStandardMaterial color="#232220" metalness={0.72} roughness={0.32} />
        </mesh>
        {Array.from({ length: 13 }).map((_, i) => (
          <RoundedBox
            key={i}
            args={[1.16, 0.06, 0.3]}
            radius={0.012}
            smoothness={2}
            position={[0, (i + 1) * 0.237 - 0.03, -0.65 - (i + 0.5) * 0.3]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial map={textures.walnutSmoothAlbedo} roughness={0.4} />
          </RoundedBox>
        ))}
        {/* Glass balustrade on the inner (left) side of the stairwell + walnut handrail */}
        <mesh position={[-0.6, 2.1, -2.6]} rotation={[0.705, 0, 0]}>
          <boxGeometry args={[0.025, 0.95, 5.1]} />
          <meshStandardMaterial color="#dce6ed" transparent opacity={0.22} roughness={0.08} />
        </mesh>
        <mesh position={[-0.6, 2.6, -2.6]} rotation={[0.705, 0, 0]}>
          <boxGeometry args={[0.05, 0.05, 5.12]} />
          <meshStandardMaterial map={textures.walnutSmoothAlbedo} roughness={0.4} />
        </mesh>
      </group>

      {/* ===================== UPPER MEZZANINE LEVEL (floor at y = 3.32m — Brochure Page 25 with rear stairwell cutout!) ===================== */}
      <group position={[0, upperY, 0]}>
        {/* 1. Left Mezzanine Slab (Sky Terrace + Entertainment Room: x: -10.8..+3.35, z: -5.6..+0.45) */}
        <mesh position={[-3.725, -0.06, -2.575]} castShadow receiveShadow>
          <boxGeometry args={[14.15, 0.16, 6.05]} />
          <meshStandardMaterial color="#efeae1" roughness={0.78} />
        </mesh>
        {/* 2. Right Mezzanine Slab (Upper Master Suite: x: +4.65..+10.8, z: -5.6..+0.45) */}
        <mesh position={[7.725, -0.06, -2.575]} castShadow receiveShadow>
          <boxGeometry args={[6.15, 0.16, 6.05]} />
          <meshStandardMaterial color="#efeae1" roughness={0.78} />
        </mesh>
        {/* 3. Continuous Front 4'-9" Overlook Passage Bridge in front of stairwell (x: 3.35..4.65, z: -0.65..+0.45) */}
        <mesh position={[4.0, -0.06, -0.1]} castShadow receiveShadow>
          <boxGeometry args={[1.3, 0.16, 1.1]} />
          <meshStandardMaterial color="#efeae1" roughness={0.78} />
        </mesh>
        {/* 4. Rear Top Staircase Landing Bridge behind stairwell (x: 3.35..4.65, z: -5.6..-4.55) */}
        <mesh position={[4.0, -0.06, -5.075]} castShadow receiveShadow>
          <boxGeometry args={[1.3, 0.16, 1.05]} />
          <meshStandardMaterial color="#efeae1" roughness={0.78} />
        </mesh>

        {/* Ceilings over lower-level bedroom wings (only the central salon is double-height) */}
        {isInterior && (
          <>
            <mesh position={[-7.8, -0.04, 3.0]} receiveShadow>
              <boxGeometry args={[6.1, 0.14, 5.25]} />
              <meshStandardMaterial color="#f4f0e8" roughness={0.86} />
            </mesh>
            <mesh position={[7.8, -0.04, 3.0]} receiveShadow>
              <boxGeometry args={[6.1, 0.14, 5.25]} />
              <meshStandardMaterial color="#f4f0e8" roughness={0.86} />
            </mesh>
            {/* Upper-level ceiling (y = 5.82m) */}
            <mesh position={[0, 2.5, -2.6]} receiveShadow>
              <boxGeometry args={[21.8, 0.12, 6.1]} />
              <meshStandardMaterial color="#f4f0e8" roughness={0.88} />
            </mesh>
          </>
        )}

        {/* Double-height salon side walls continuing above the bedroom ceilings (x = ±4.8, z: 0.45..5.6) */}
        <mesh position={[-4.8, 1.14, 3.03]} castShadow receiveShadow>
          <boxGeometry args={[0.18, 2.28, 5.15]} />
          <meshStandardMaterial color="#efe9df" roughness={0.82} />
        </mesh>
        <mesh position={[4.8, 1.14, 3.03]} castShadow receiveShadow>
          <boxGeometry args={[0.18, 2.28, 5.15]} />
          <meshStandardMaterial color="#efe9df" roughness={0.82} />
        </mesh>
        {/* Clerestory glass above the balcony portal (z = 5.6) */}
        <mesh position={[1.1, 1.14, 5.6]}>
          <boxGeometry args={[7.4, 2.28, 0.03]} />
          <meshStandardMaterial color="#dce6ed" transparent opacity={0.16} roughness={0.08} />
        </mesh>
        <mesh position={[1.1, 0.0, 5.6]}>
          <boxGeometry args={[7.4, 0.12, 0.1]} />
          <meshStandardMaterial color="#2a2927" metalness={0.7} roughness={0.3} />
        </mesh>

        {/* Warm timber soffit visible from the salon (split around rear stairwell!) */}
        <mesh position={[-3.725, -0.15, -2.575]}>
          <boxGeometry args={[14.15, 0.03, 6.0]} />
          <meshStandardMaterial
            map={isDarkWalnut ? textures.walnutFlutedAlbedo : textures.ellementoOakPanelAlbedo}
            roughness={0.5}
          />
        </mesh>
        <mesh position={[7.725, -0.15, -2.575]}>
          <boxGeometry args={[6.15, 0.03, 6.0]} />
          <meshStandardMaterial
            map={isDarkWalnut ? textures.walnutFlutedAlbedo : textures.ellementoOakPanelAlbedo}
            roughness={0.5}
          />
        </mesh>
        <mesh position={[4.0, -0.15, -0.1]}>
          <boxGeometry args={[1.3, 0.03, 1.1]} />
          <meshStandardMaterial
            map={isDarkWalnut ? textures.walnutFlutedAlbedo : textures.ellementoOakPanelAlbedo}
            roughness={0.5}
          />
        </mesh>

        {/* Travertine floor (split cleanly around rear stairwell x: 3.35..4.65, z: -4.55..-0.65!) */}
        <mesh position={[-1.325, 0.025, -2.575]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[9.35, 5.95]} />
          <meshStandardMaterial
            map={textures.ivoryMarbleAlbedo}
            roughnessMap={textures.ivoryMarbleRoughness}
            roughness={0.42}
            envMapIntensity={1.0}
          />
        </mesh>
        <mesh position={[7.725, 0.025, -2.575]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[6.15, 5.95]} />
          <meshStandardMaterial
            map={textures.ivoryMarbleAlbedo}
            roughnessMap={textures.ivoryMarbleRoughness}
            roughness={0.42}
            envMapIntensity={1.0}
          />
        </mesh>
        <mesh position={[4.0, 0.025, -0.1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[1.3, 1.1]} />
          <meshStandardMaterial
            map={textures.ivoryMarbleAlbedo}
            roughnessMap={textures.ivoryMarbleRoughness}
            roughness={0.42}
            envMapIntensity={1.0}
          />
        </mesh>
        <mesh position={[4.0, 0.025, -5.075]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[1.3, 1.05]} />
          <meshStandardMaterial
            map={textures.ivoryMarbleAlbedo}
            roughnessMap={textures.ivoryMarbleRoughness}
            roughness={0.42}
            envMapIntensity={1.0}
          />
        </mesh>

        {/* Frameless glass safety balustrades enclosing the rear stairwell shaft (left, right, and front edge) */}
        <mesh position={[3.35, 0.54, -2.6]}>
          <boxGeometry args={[0.03, 1.04, 3.9]} />
          <meshStandardMaterial color="#dce6ed" transparent opacity={0.24} roughness={0.08} />
        </mesh>
        <mesh position={[3.35, 1.07, -2.6]}>
          <boxGeometry args={[0.055, 0.04, 3.94]} />
          <meshStandardMaterial color="#2a2927" metalness={0.78} roughness={0.26} />
        </mesh>
        <mesh position={[4.65, 0.54, -2.6]}>
          <boxGeometry args={[0.03, 1.04, 3.9]} />
          <meshStandardMaterial color="#dce6ed" transparent opacity={0.24} roughness={0.08} />
        </mesh>
        <mesh position={[4.65, 1.07, -2.6]}>
          <boxGeometry args={[0.055, 0.04, 3.94]} />
          <meshStandardMaterial color="#2a2927" metalness={0.78} roughness={0.26} />
        </mesh>
        <mesh position={[4.0, 0.54, -0.65]}>
          <boxGeometry args={[1.3, 1.04, 0.03]} />
          <meshStandardMaterial color="#dce6ed" transparent opacity={0.24} roughness={0.08} />
        </mesh>
        <mesh position={[4.0, 1.07, -0.65]}>
          <boxGeometry args={[1.34, 0.04, 0.055]} />
          <meshStandardMaterial color="#2a2927" metalness={0.78} roughness={0.26} />
        </mesh>

        {/* ===================== UPPER MEZZANINE COMPLETE ARCHITECTURAL ENCLOSURE & PARTITIONS ===================== */}
        {/* Full-Width Rear Exterior Wall (z = -5.6) so Entertainment TV & Upper Master never float in mid-air */}
        <mesh position={[0, 1.24, -5.6]} castShadow receiveShadow>
          <boxGeometry args={[21.8, 2.48, 0.2]} />
          <meshStandardMaterial color="#efe9df" roughness={0.82} />
        </mesh>
        {/* Left Exterior Parapet / Wall enclosing Upper Open Sky Terrace (x = -10.8) */}
        <mesh position={[-10.8, 1.24, -2.6]} castShadow receiveShadow>
          <boxGeometry args={[0.2, 2.48, 6.0]} />
          <meshStandardMaterial color="#efe9df" roughness={0.82} />
        </mesh>
        {/* Front Parapet Wall of Upper Sky Terrace (z = +0.36, x: -10.8..-6.0) */}
        <mesh position={[-8.4, 0.56, 0.36]} castShadow receiveShadow>
          <boxGeometry args={[4.8, 1.12, 0.16]} />
          <meshStandardMaterial color="#e8e1d6" roughness={0.84} />
        </mesh>
        {/* Partition Wall & Glass Slider Frame separating Open Sky Terrace from Entertainment Room (x = -6.0) */}
        <mesh position={[-6.0, 1.24, -4.45]} castShadow receiveShadow>
          <boxGeometry args={[0.18, 2.48, 2.3]} />
          <meshStandardMaterial color="#efe9df" roughness={0.82} />
        </mesh>
        <mesh position={[-6.0, 1.24, -0.35]} castShadow receiveShadow>
          <boxGeometry args={[0.18, 2.48, 1.5]} />
          <meshStandardMaterial color="#efe9df" roughness={0.82} />
        </mesh>
        <mesh position={[-6.0, 1.24, -2.75]}>
          <boxGeometry args={[0.04, 2.42, 1.1]} />
          <meshStandardMaterial color="#dce6ed" transparent opacity={0.22} roughness={0.08} />
        </mesh>
        {/* Upper Master Front Partition Wall facing Double-Height Void (z = +0.36, x: +6.1..+10.8) */}
        <mesh position={[8.45, 1.24, 0.36]} castShadow receiveShadow>
          <boxGeometry args={[4.7, 2.48, 0.18]} />
          <meshStandardMaterial color="#efe9df" roughness={0.82} />
        </mesh>
        {/* Right Exterior Window Wall Mullions enclosing Upper Master Suite (x = +10.8) */}
        <mesh position={[10.8, 1.24, -5.2]} castShadow>
          <boxGeometry args={[0.18, 2.48, 0.8]} />
          <meshStandardMaterial color="#efe9df" roughness={0.82} />
        </mesh>
        <mesh position={[10.8, 1.24, 0.0]} castShadow>
          <boxGeometry args={[0.18, 2.48, 0.8]} />
          <meshStandardMaterial color="#efe9df" roughness={0.82} />
        </mesh>
        <mesh position={[10.8, 1.24, -2.6]}>
          <boxGeometry args={[0.04, 2.42, 4.4]} />
          <meshStandardMaterial color="#dce6ed" transparent opacity={0.2} roughness={0.08} />
        </mesh>

        {/* Continuous unbroken frameless glass overlook balustrade along z = 0.36 (since stairs are tucked cleanly inside the rear core!) */}
        <mesh position={[0.05, 0.54, 0.36]}>
          <boxGeometry args={[12.1, 1.04, 0.03]} />
          <meshStandardMaterial color="#dce6ed" transparent opacity={0.22} roughness={0.08} />
        </mesh>
        <mesh position={[0.05, 1.07, 0.36]}>
          <boxGeometry args={[12.14, 0.04, 0.055]} />
          <meshStandardMaterial color="#2a2927" metalness={0.78} roughness={0.26} />
        </mesh>

        {/* ===================== 01. UPPER ENTERTAINMENT ROOM (30'-4.5" × 14'-0") ===================== */}
        <group position={[-1.4, 0, -2.45]}>
          {/* Plush Wool Rug */}
          <RoundedBox args={[5.4, 0.02, 3.6]} radius={0.008} smoothness={2} position={[0, 0.01, 0]} receiveShadow>
            <meshStandardMaterial map={textures.rugAlbedo} roughness={0.96} />
          </RoundedBox>

          {/* Entertainment Cinema Media Feature Wall along z = -5.45 */}
          <mesh position={[0, 1.25, -2.95]} castShadow>
            <boxGeometry args={[5.6, 2.45, 0.06]} />
            <meshStandardMaterial
              map={isDarkWalnut ? textures.walnutFlutedAlbedo : textures.ellementoOakPanelAlbedo}
              roughness={0.5}
            />
          </mesh>
          {/* 85" Home Theatre Screen */}
          <RoundedBox args={[2.15, 1.18, 0.04]} radius={0.01} smoothness={2} position={[0, 1.38, -2.88]} castShadow>
            <meshStandardMaterial color="#101114" roughness={0.14} metalness={0.6} envMapIntensity={1.4} />
          </RoundedBox>
          <RoundedBox args={[3.6, 0.34, 0.44]} radius={0.02} smoothness={2} position={[0, 0.22, -2.65]} castShadow>
            <meshStandardMaterial color="#3c3a38" roughness={0.45} />
          </RoundedBox>

          {/* Plush Modular Entertainment Lounge Sofa + Coffee Table */}
          <RoundedBox args={[3.4, 0.38, 1.04]} radius={0.08} smoothness={3} position={[0, 0.24, 0.85]} castShadow receiveShadow>
            <meshStandardMaterial map={textures.boucleAlbedo} roughness={0.92} />
          </RoundedBox>
          <RoundedBox args={[3.4, 0.38, 0.22]} radius={0.07} smoothness={3} position={[0, 0.52, 1.3]} castShadow>
            <meshStandardMaterial map={textures.boucleAlbedo} roughness={0.92} />
          </RoundedBox>
          {/* Teal/Gold Accent Pillows */}
          <RoundedBox args={[0.42, 0.34, 0.14]} radius={0.06} smoothness={3} position={[-1.15, 0.55, 1.08]} rotation={[0.16, 0.3, 0]} castShadow>
            <meshStandardMaterial color="#4c88b5" roughness={0.85} />
          </RoundedBox>
          <RoundedBox args={[0.42, 0.34, 0.14]} radius={0.06} smoothness={3} position={[1.15, 0.55, 1.08]} rotation={[0.16, -0.3, 0]} castShadow>
            <meshStandardMaterial color="#c89e5a" roughness={0.85} />
          </RoundedBox>

          {/* Sculpted Round Marble Cocktail Table */}
          <mesh position={[0, 0.18, -0.45]} castShadow>
            <cylinderGeometry args={[0.68, 0.62, 0.36, 28]} />
            <meshStandardMaterial map={textures.calacattaAlbedo} roughness={0.28} />
          </mesh>

          <Suspense fallback={null}>
            <RealModel
              url={REAL_MODELS.loungeChair}
              position={[-2.15, 0.02, -0.25]}
              rotation={[0, 1.15, 0]}
              targetHeight={0.84}
            />
            <RealModel
              url={REAL_MODELS.plantTall}
              position={[2.55, 0.02, -2.1]}
              targetHeight={1.55}
            />
          </Suspense>
        </group>

        {/* ===================== 05. UPPER MASTER SUITE (12'-0" × 20'-0") ===================== */}
        <group position={[8.2, 0, -2.6]}>
          {/* Partition wall with 1.7m doorway (z: -1.4..+0.3) into Upper Master Suite */}
          <mesh position={[-2.1, 1.25, -0.85]} castShadow receiveShadow>
            <boxGeometry args={[0.16, 2.48, 4.1]} />
            <meshStandardMaterial color="#f2ece2" roughness={0.84} />
          </mesh>
          {/* Upper Master King Bed */}
          <RoundedBox args={[2.05, 0.36, 2.1]} radius={0.1} smoothness={3} position={[0.4, 0.28, -0.5]} castShadow receiveShadow>
            <meshStandardMaterial color="#f5f1ea" roughness={0.88} />
          </RoundedBox>
          <RoundedBox args={[2.3, 1.05, 0.14]} radius={0.05} smoothness={3} position={[0.4, 0.68, -1.6]} castShadow>
            <meshStandardMaterial map={textures.boucleAlbedo} roughness={0.92} />
          </RoundedBox>
          <RoundedBox args={[2.08, 0.28, 0.7]} radius={0.07} smoothness={3} position={[0.4, 0.33, 0.12]} castShadow>
            <meshStandardMaterial color="#5e96b2" roughness={0.9} />
          </RoundedBox>
        </group>

        {/* ===================== 06. UPPER OPEN SKY TERRACE (12'-4.5" × 12'-0") ===================== */}
        <group position={[-8.4, 0, -2.6]}>
          <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[4.2, 5.2]} />
            <meshStandardMaterial color="#4a6b39" roughness={0.94} />
          </mesh>
          {/* Outdoor Sky Terrace Lounge Chairs */}
          <RoundedBox args={[0.8, 0.34, 0.8]} radius={0.08} smoothness={3} position={[-0.7, 0.24, 0.6]} rotation={[0, 0.4, 0]} castShadow>
            <meshStandardMaterial color="#e4dccb" roughness={0.88} />
          </RoundedBox>
          <RoundedBox args={[0.8, 0.34, 0.8]} radius={0.08} smoothness={3} position={[0.7, 0.24, 0.6]} rotation={[0, -0.4, 0]} castShadow>
            <meshStandardMaterial color="#e4dccb" roughness={0.88} />
          </RoundedBox>
          {isInterior && (
            <pointLight position={[0, 2.1, 0]} intensity={2.2} distance={10} decay={2} color="#ffebd2" />
          )}
        </group>

        {/* Warm Upper Mezzanine Ambient Bounce Light */}
        {isInterior && (
          <pointLight position={[-1.4, 2.1, -1.8]} intensity={3.2} distance={14} decay={1.8} color="#fff0dc" />
        )}
      </group>

      {/* ===================== DOUBLE-HEIGHT SCULPTURAL WHITE CLOUD PENDANTS (duplex-penthouse.jpg) ===================== */}
      <group>
        {[
          { pos: [-1.1, 4.75, 3.2] as [number, number, number], scale: [1.15, 0.24, 0.72] as [number, number, number], rot: 0.35 },
          { pos: [0.4, 4.35, 3.85] as [number, number, number], scale: [0.95, 0.22, 0.62] as [number, number, number], rot: -0.45 },
          { pos: [1.9, 4.90, 3.45] as [number, number, number], scale: [1.05, 0.22, 0.68] as [number, number, number], rot: 0.2 },
          { pos: [0.95, 3.85, 2.55] as [number, number, number], scale: [0.72, 0.18, 0.48] as [number, number, number], rot: 0.85 },
          { pos: [-0.25, 3.65, 2.15] as [number, number, number], scale: [0.64, 0.17, 0.44] as [number, number, number], rot: -0.6 },
        ].map((p, idx) => (
          <group key={idx} position={p.pos} rotation={[0, p.rot, 0]}>
            {/* Slender ceiling suspension cable */}
            <mesh position={[0, (5.6 - p.pos[1]) / 2, 0]}>
              <cylinderGeometry args={[0.005, 0.005, Math.max(0.4, 5.6 - p.pos[1]), 6]} />
              <meshStandardMaterial color="#3c3a37" metalness={0.6} roughness={0.4} />
            </mesh>
            {/* Glowing organic cloud diffuser */}
            <mesh scale={p.scale} castShadow>
              <sphereGeometry args={[0.55, 24, 16]} />
              <meshStandardMaterial
                color="#fdfaf2"
                emissive="#ffe7ba"
                emissiveIntensity={0.65}
                roughness={0.45}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

