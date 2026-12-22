import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox, useTexture } from '@react-three/drei';
import { RESIDENCE_FLOORS, ResidenceFloor } from '../data/residences';
import { TimeOfDay } from '../data/atmosphere';
import { ResidencePhotoMaps } from './Residence4BHK';

interface EllementoTower3DProps {
  selectedFloor: ResidenceFloor;
  timeOfDay: TimeOfDay;
  photoMaps?: ResidencePhotoMaps;
  heroMode?: boolean;
  onSelectFloor: (floor: ResidenceFloor) => void;
  onEnterFloor: (floor: ResidenceFloor) => void;
}

/**
 * Interactive 3D Exterior Architecture of RAAMAH ELLEMENTO (Sevasi, Vadodara)
 * Modeled strictly from official exterior renders (tower-front.jpg, tower-lake.jpg)
 * & official walkthrough video (gZ8TDcQqf1A, 0:10–0:55, 1:00, 2:00–2:15):
 *  - Symmetrical H-Plan 20-Storey Tower + 21st-Floor Illuminated Sky Lounge Crown
 *  - Ground Floor Concrete Colonnade, Wave-Louver Porte-Cochere (South / 24m Road)
 *  - North Lakefront Podium: Swimming Pool + Wave-Pergola Cafe, Palm-Lined Event Lawn + Gazebo,
 *    Kids Play Area, Blue Multipurpose Sports Court, and Reflective Sevasi Lake
 *  - Floors 1–7: 4B2HK Staggered Cantilevered Balconies flanking Central Charcoal Spine
 *  - Floors 8–13: 5BE2HK Regular Duplex Double-Height Wing Terraces
 *  - Floors 14–17: TWO Iconic Stacked Central Double-Height Sky Gardens with Full-Height Trees
 *  - Floors 18–20: Uninterrupted Full-Width Horizontal Penthouse Balcony Ribbons
 */
export const EllementoTower3D: React.FC<EllementoTower3DProps> = ({
  selectedFloor,
  timeOfDay,
  photoMaps,
  heroMode = false,
  onSelectFloor,
  onEnterFloor,
}) => {
  const [hoveredTierId, setHoveredTierId] = useState<string | null>(null);
  const waterRef = useRef<THREE.Mesh | null>(null);

  const isNight = timeOfDay === 'night';
  const isSunset = timeOfDay === 'sunset';

  // Vertical scale: 1 storey = 0.72 world units -> 20 floors + podium + crown ≈ 17.5 units tall
  const F = 0.72;
  const PODIUM_H = 1.35;
  const TOWER_W = 11.4;
  const TOWER_D = 7.4;

  const warmGlow = isNight ? 1.55 : isSunset ? 0.32 : 0.08;

  // Real V-Ray architectural elevation photo projected onto the 3D Tower's front & back facades
  const realFacadeTex = useTexture('/ellemento/tower-facade-uv.jpg');
  useMemo(() => {
    realFacadeTex.colorSpace = THREE.SRGBColorSpace;
    realFacadeTex.anisotropy = 8;
    realFacadeTex.needsUpdate = true;
  }, [realFacadeTex]);

  useFrame((state) => {
    if (waterRef.current) {
      const mat = waterRef.current.material as THREE.MeshStandardMaterial;
      mat.roughness = 0.14 + Math.sin(state.clock.elapsedTime * 1.1) * 0.03;
    }
  });

  // Interactive clickable building zones mapped 1:1 to RESIDENCE_FLOORS
  const interactiveTiers = useMemo(
    () => [
      {
        id: 'level-05',
        floor: RESIDENCE_FLOORS[0],
        label: 'Floors 1–7 · 4B2HK Typical',
        sub: '2,792–2,834 SQFT · Staggered Balconies',
        yStart: PODIUM_H,
        yEnd: PODIUM_H + 7 * F,
      },
      {
        id: 'level-12',
        floor: RESIDENCE_FLOORS[2],
        label: 'Floors 8–13 · 5BE2HK Regular Duplex',
        sub: '5,015 SQFT · Double-Height Living & Terrace',
        yStart: PODIUM_H + 7 * F,
        yEnd: PODIUM_H + 13 * F,
      },
      {
        id: 'level-14',
        floor: RESIDENCE_FLOORS[3],
        label: 'Floors 14–17 · 5BE2HK Inverted Duplex',
        sub: '5,725 SQFT · Central Sky Garden Trees',
        yStart: PODIUM_H + 13 * F,
        yEnd: PODIUM_H + 17 * F,
      },
      {
        id: 'level-20',
        floor: RESIDENCE_FLOORS[5],
        label: 'Floors 18–20 · Combined Grand Flat',
        sub: '6,180 SQFT · Full-Width Sky Ribbons',
        yStart: PODIUM_H + 17 * F,
        yEnd: PODIUM_H + 20 * F,
      },
    ],
    [F, PODIUM_H]
  );

  const floorIndices = useMemo(() => Array.from({ length: 20 }, (_, i) => i + 1), []);

  return (
    <group position={[0, -5.8, 0]}>
      {/* ===================== SITE GROUND, 24M ROAD (SOUTH, -Z) & SEVASI LAKE (NORTH, +Z) ===================== */}
      {/* Main architectural landscape base */}
      <mesh position={[0, -0.15, 0]} receiveShadow>
        <boxGeometry args={[46, 0.3, 42]} />
        <meshStandardMaterial color="#3c4637" roughness={0.94} />
      </mesh>

      {/* Podium concrete plinth (under tower + amenities) */}
      <mesh position={[0, 0.06, 2.2]} receiveShadow>
        <boxGeometry args={[28, 0.14, 20]} />
        <meshStandardMaterial
          color="#d5cfc4"
          map={photoMaps?.concreteDiff}
          normalMap={photoMaps?.concreteNor}
          normalScale={new THREE.Vector2(0.32, 0.32)}
          roughnessMap={photoMaps?.concreteRough}
          roughness={0.78}
        />
      </mesh>

      {/* 24m Wide Sevasi Approach Road (South side, z = -11.5) + Green Divider Median */}
      <mesh position={[0, 0.04, -12.0]} receiveShadow>
        <boxGeometry args={[46, 0.06, 6.2]} />
        <meshStandardMaterial color="#3a3d42" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.14, -12.0]}>
        <boxGeometry args={[46, 0.14, 0.55]} />
        <meshStandardMaterial color="#496838" roughness={0.9} />
      </mesh>
      {/* Compound Boundary Wall */}
      <mesh position={[0, 0.42, -8.5]} castShadow>
        <boxGeometry args={[28, 0.72, 0.22]} />
        <meshStandardMaterial color="#d8d4cc" roughness={0.82} />
      </mesh>

      {/* Iconic Parametric Concentric Wave-Louver Entrance Porte-Cochere (Video 0:25–0:30) */}
      <group position={[0, 0, -7.8]}>
        <mesh position={[-3.2, 0.9, 0]} castShadow>
          <boxGeometry args={[0.38, 1.8, 1.6]} />
          <meshStandardMaterial color="#cbc6bc" roughness={0.75} />
        </mesh>
        <mesh position={[3.2, 0.9, 0]} castShadow>
          <boxGeometry args={[0.38, 1.8, 1.6]} />
          <meshStandardMaterial color="#cbc6bc" roughness={0.75} />
        </mesh>
        <RoundedBox args={[7.4, 0.24, 2.4]} radius={0.04} position={[0, 1.85, 0]} castShadow>
          <meshStandardMaterial color="#e6e2da" roughness={0.68} />
        </RoundedBox>
        {[-0.7, -0.35, 0, 0.35, 0.7].map((rz, idx) => (
          <mesh key={idx} position={[0, 1.71, rz]}>
            <boxGeometry args={[6.6, 0.04, 0.08]} />
            <meshStandardMaterial color="#fff1d6" emissive="#ffd185" emissiveIntensity={warmGlow * 1.1} />
          </mesh>
        ))}
      </group>

      {/* ===================== NORTH LAKEFRONT PODIUM AMENITIES (Video 0:15, 0:35–0:45) ===================== */}
      <group position={[0, 0.14, 8.2]}>
        {/* 1. Swimming Pool + Curved Wave-Louver Cafe Pergola (Left / NW) */}
        <group position={[-8.6, 0, 0]}>
          <mesh position={[0, 0.02, 0]} receiveShadow>
            <boxGeometry args={[7.2, 0.08, 6.2]} />
            <meshStandardMaterial color="#9e7a54" roughness={0.68} />
          </mesh>
          <mesh position={[0.4, 0.07, 0.3]}>
            <boxGeometry args={[5.4, 0.05, 3.6]} />
            <meshStandardMaterial
              color="#25a4c2"
              emissive="#127c99"
              emissiveIntensity={isNight ? 0.95 : 0.25}
              roughness={0.14}
              metalness={0.25}
            />
          </mesh>
          {/* Cafe Wave-Pergola Canopy */}
          <mesh position={[-1.6, 1.25, -1.6]} castShadow>
            <boxGeometry args={[3.4, 0.12, 2.2]} />
            <meshStandardMaterial color="#ede9e1" roughness={0.72} />
          </mesh>
          {[-3.1, -0.1].map((px, i) => (
            <mesh key={i} position={[px, 0.62, -1.6]}>
              <boxGeometry args={[0.14, 1.24, 0.14]} />
              <meshStandardMaterial color="#dedad1" roughness={0.78} />
            </mesh>
          ))}
        </group>

        {/* 2. Central Manicured Green Event Lawn + Palm Rows + White Gazebo + 3 Reflecting Water Strips */}
        <group position={[0, 0, 0]}>
          <mesh position={[0, 0.03, 0]} receiveShadow>
            <boxGeometry args={[8.4, 0.06, 6.2]} />
            <meshStandardMaterial color="#4e7438" roughness={0.95} />
          </mesh>
          {/* White Seating Gazebo */}
          <mesh position={[0, 0.98, 0.4]} castShadow>
            <boxGeometry args={[2.2, 0.1, 1.8]} />
            <meshStandardMaterial color="#efece6" roughness={0.7} />
          </mesh>
          {[
            [-1.0, -0.4],
            [1.0, -0.4],
            [-1.0, 1.2],
            [1.0, 1.2],
          ].map(([gx, gz], idx) => (
            <mesh key={idx} position={[gx, 0.48, gz]}>
              <boxGeometry args={[0.08, 0.96, 0.08]} />
              <meshStandardMaterial color="#e5e1d8" />
            </mesh>
          ))}
          {/* 3 Blue Reflecting Water Features along Lake Edge */}
          {[-2.4, 0, 2.4].map((wx, i) => (
            <mesh key={i} position={[wx, 0.07, 2.55]}>
              <boxGeometry args={[1.8, 0.04, 0.55]} />
              <meshStandardMaterial color="#2f93b0" roughness={0.12} metalness={0.3} />
            </mesh>
          ))}
          {/* Twin Rows of Royal Palms framing the Lawn */}
          {[-3.5, 3.5].map((px) =>
            [-1.8, -0.2, 1.4].map((pz, j) => (
              <group key={`${px}-${j}`} position={[px, 0, pz]}>
                <mesh position={[0, 0.85, 0]} castShadow>
                  <cylinderGeometry args={[0.07, 0.11, 1.7, 8]} />
                  <meshStandardMaterial color="#7a644e" roughness={0.9} />
                </mesh>
                <mesh position={[0, 1.78, 0]} castShadow>
                  <dodecahedronGeometry args={[0.58, 1]} />
                  <meshStandardMaterial color="#3c612d" roughness={0.85} />
                </mesh>
              </group>
            ))
          )}
        </group>

        {/* 3. Blue Multipurpose Sports Court + Kids Play Area (Right / NE) */}
        <group position={[8.6, 0, 0]}>
          <mesh position={[0.6, 0.04, 0.3]} receiveShadow>
            <boxGeometry args={[5.6, 0.06, 4.4]} />
            <meshStandardMaterial color="#2a6ca3" roughness={0.72} />
          </mesh>
          {/* Crisp white court boundary lines */}
          <mesh position={[0.6, 0.075, 0.3]}>
            <boxGeometry args={[5.0, 0.01, 0.06]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          {/* Kids Play Sandpit & Playhouse */}
          <mesh position={[-2.9, 0.03, 0.4]}>
            <boxGeometry args={[1.8, 0.06, 3.8]} />
            <meshStandardMaterial color="#d9c6a3" roughness={0.95} />
          </mesh>
          <mesh position={[-2.9, 0.35, 0.2]} castShadow>
            <boxGeometry args={[0.8, 0.55, 0.8]} />
            <meshStandardMaterial color="#c95240" roughness={0.75} />
          </mesh>
        </group>
      </group>

      {/* Serene Sevasi Lake Waters (North, z = +16.5) — Physical Mirror-Reflective Water (tower-lake.jpg!) */}
      <mesh ref={waterRef} position={[0, -0.02, 16.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[46, 9.5]} />
        <meshPhysicalMaterial
          color={isNight ? '#0c2035' : isSunset ? '#1f4f70' : '#256c8e'}
          roughness={0.07}
          metalness={0.38}
          clearcoat={1.0}
          clearcoatRoughness={0.06}
          envMapIntensity={1.95}
        />
      </mesh>
      {/* Lakefront green tree canopy buffer */}
      {[-15, -12, -9, -6, -3, 0, 3, 6, 9, 12, 15].map((tx, idx) => (
        <group key={idx} position={[tx, 0, 11.7 + (idx % 2) * 0.45]}>
          <mesh position={[0, 0.7, 0]}>
            <cylinderGeometry args={[0.1, 0.14, 1.4, 7]} />
            <meshStandardMaterial color="#594635" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.55, 0]} castShadow>
            <dodecahedronGeometry args={[0.92 + (idx % 3) * 0.18, 1]} />
            <meshStandardMaterial color={idx % 2 === 0 ? '#3b5d2b' : '#4a6e34'} roughness={0.86} />
          </mesh>
        </group>
      ))}

      {/* ===================== GROUND FLOOR COLONNADE & LOBBY BASE (y = 0 .. PODIUM_H) ===================== */}
      <group position={[0, PODIUM_H / 2, 0]}>
        {/* Recessed glass-fronted Ground Lobby / Gym / Games Room */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[TOWER_W - 0.6, PODIUM_H, TOWER_D - 0.6]} />
          <meshStandardMaterial
            color="#353942"
            emissive="#ffca7a"
            emissiveIntensity={warmGlow * 0.9}
            roughness={0.18}
            metalness={0.45}
          />
        </mesh>
        {/* Rhythmic White Concrete Colonnade Piers */}
        {[-5.4, -3.6, -1.8, 0, 1.8, 3.6, 5.4].map((cx) =>
          [-3.55, 3.55].map((cz) => (
            <mesh key={`${cx}-${cz}`} position={[cx, 0, cz]} castShadow>
              <boxGeometry args={[0.38, PODIUM_H, 0.38]} />
              <meshStandardMaterial color="#e6e2da" roughness={0.72} />
            </mesh>
          ))
        )}
        {/* 1st-Floor Private Green Turf Deck atop Colonnade (Video 0:50–0:55!) */}
        <mesh position={[0, PODIUM_H / 2 + 0.05, 4.15]} receiveShadow>
          <boxGeometry args={[TOWER_W + 0.4, 0.12, 1.4]} />
          <meshStandardMaterial color="#4f7539" roughness={0.92} />
        </mesh>
      </group>

      {/* ===================== MONUMENTAL 20-STOREY H-PLAN TOWER FRAME (Photo-Projected Real V-Ray Facade + 3D Depth!) ===================== */}
      <group position={[0, PODIUM_H, 0]}>
        {/* Main recessed dark-charcoal architectural concrete structural core */}
        <mesh position={[0, (20 * F) / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[TOWER_W - 0.15, 20 * F, TOWER_D - 0.1]} />
          <meshStandardMaterial
            color="#6f7176"
            map={photoMaps?.concreteDiff}
            normalMap={photoMaps?.concreteNor}
            roughnessMap={photoMaps?.concreteRough}
            roughness={0.82}
          />
        </mesh>

        {/* Real V-Ray Elevation Photo UV-Projected onto North (+Z) and South (-Z) 3D Tower Faces! */}
        {[1, -1].map((side) => (
          <mesh
            key={`vray-facade-${side}`}
            position={[0, (21.5 * F - PODIUM_H) / 2 + 0.1, side * (TOWER_D / 2 + 0.09)]}
            rotation={[0, side === 1 ? 0 : Math.PI, 0]}
          >
            <planeGeometry args={[TOWER_W + 0.04, 21.5 * F + PODIUM_H + 0.2]} />
            <meshStandardMaterial
              map={realFacadeTex}
              color={isNight ? '#8e9bb0' : '#ffffff'}
              roughness={0.55}
              metalness={0.08}
              emissive={isNight ? '#ffd28e' : '#000000'}
              emissiveMap={isNight ? realFacadeTex : undefined}
              emissiveIntensity={isNight ? 0.35 : 0}
            />
          </mesh>
        ))}

        {/* Top Monumental Crown Beam (above 21st Floor Sky Lounge) */}
        <mesh position={[0, 21.5 * F, 0]} castShadow>
          <boxGeometry args={[TOWER_W + 0.08, 0.48, TOWER_D + 0.25]} />
          <meshStandardMaterial
            color="#9e9b95"
            map={photoMaps?.concreteDiff}
            normalMap={photoMaps?.concreteNor}
            roughness={0.74}
          />
        </mesh>

        {/* Recessed H-Plan Side Core Notches (East & West ends — visible when orbiting 360°!) */}
        <mesh position={[-TOWER_W / 2 - 0.02, (20 * F) / 2, 0]}>
          <boxGeometry args={[0.16, 20 * F, 1.5]} />
          <meshStandardMaterial color="#3c3f45" roughness={0.78} />
        </mesh>
        <mesh position={[TOWER_W / 2 + 0.02, (20 * F) / 2, 0]}>
          <boxGeometry args={[0.16, 20 * F, 1.5]} />
          <meshStandardMaterial color="#3c3f45" roughness={0.78} />
        </mesh>

        {/* ===================== 3D PROTRUDING BALCONY SLABS & SKY-BLUE GLASS RAILINGS OVER REAL V-RAY FACADE ===================== */}
        {floorIndices.map((fl) => {
          const y = (fl - 1) * F;
          const isTypical = fl <= 7;
          const isRegularDuplex = fl >= 8 && fl <= 13;
          const isInvertedSkyGarden = fl >= 14 && fl <= 17;
          const isCombinedTop = fl >= 18;

          return (
            <group key={fl} position={[0, y, 0]}>
              {/* Subtle 3D Side-Wing Concrete Sills protruding slightly for 3D parallax */}
              {[-TOWER_W / 2 + 0.68, TOWER_W / 2 - 0.68].map((wx, wi) => (
                <React.Fragment key={wi}>
                  {[1, -1].map((side) => (
                    <mesh key={side} position={[wx, F * 0.1, side * (TOWER_D / 2 + 0.15)]}>
                      <boxGeometry args={[0.96, 0.07, 0.12]} />
                      <meshStandardMaterial color="#a9a6a0" roughness={0.76} />
                    </mesh>
                  ))}
                </React.Fragment>
              ))}

              {/* --- TIER 1 (Floors 1–7): 4B2HK Typical Staggered 3D Cantilevered Balconies --- */}
              {isTypical && (
                <>
                  {[1, -1].map((side) => {
                    const staggerOut = fl % 2 === 0 ? 0.42 : 0.24;
                    const balZ = side * (TOWER_D / 2 + 0.09 + staggerOut / 2);
                    return (
                      <group key={side}>
                        {[-2.45, 2.45].map((bx, bi) => (
                          <group key={bi} position={[bx, 0.06, balZ]}>
                            <mesh castShadow receiveShadow>
                              <boxGeometry args={[3.45, 0.11, staggerOut]} />
                              <meshStandardMaterial color="#c4c1ba" roughness={0.74} />
                            </mesh>
                            <mesh position={[0, -0.06, 0]}>
                              <boxGeometry args={[3.4, 0.02, staggerOut - 0.02]} />
                              <meshStandardMaterial color="#5d3c23" roughness={0.62} />
                            </mesh>
                            <mesh position={[0, 0.22, side * (staggerOut / 2)]}>
                              <boxGeometry args={[3.42, 0.28, 0.02]} />
                              <meshPhysicalMaterial color="#5c8db0" transparent opacity={0.32} roughness={0.08} metalness={0.18} clearcoat={0.9} />
                            </mesh>
                          </group>
                        ))}
                      </group>
                    );
                  })}
                </>
              )}

              {/* --- TIER 2 (Floors 8–13): 5BE2HK Regular Duplex 3D Balconies --- */}
              {isRegularDuplex && (
                <>
                  {[1, -1].map((side) => {
                    const isLowerDuplex = fl % 2 === 0;
                    const proj = isLowerDuplex ? 0.56 : 0.26;
                    const balZ = side * (TOWER_D / 2 + 0.09 + proj / 2);
                    return (
                      <group key={side}>
                        <mesh position={[0, 0.07, balZ]} castShadow receiveShadow>
                          <boxGeometry args={[8.4, 0.12, proj]} />
                          <meshStandardMaterial color="#c6c3bc" roughness={0.72} />
                        </mesh>
                        <mesh position={[0, 0.0, balZ]}>
                          <boxGeometry args={[8.35, 0.02, proj - 0.02]} />
                          <meshStandardMaterial color="#5e3d24" roughness={0.6} />
                        </mesh>
                        {isLowerDuplex && (
                          <mesh position={[0, 0.24, side * (TOWER_D / 2 + 0.09 + proj)]}>
                            <boxGeometry args={[8.38, 0.3, 0.02]} />
                            <meshPhysicalMaterial color="#5c8db0" transparent opacity={0.32} roughness={0.08} metalness={0.18} clearcoat={0.9} />
                          </mesh>
                        )}
                      </group>
                    );
                  })}
                </>
              )}

              {/* --- TIER 3 (Floors 14–17): 5BE2HK Inverted Duplex 3D Sky Garden Slabs (leaving real V-Ray trees unobstructed!) --- */}
              {isInvertedSkyGarden && (
                <>
                  {[1, -1].map((side) => {
                    const isGardenFloor = fl === 14 || fl === 16;
                    const proj = 0.54;
                    const balZ = side * (TOWER_D / 2 + 0.09 + proj / 2);
                    return (
                      <group key={side}>
                        {isGardenFloor ? (
                          <>
                            <mesh position={[0, 0.07, balZ]} castShadow receiveShadow>
                              <boxGeometry args={[8.45, 0.13, proj]} />
                              <meshStandardMaterial color="#c8c5be" roughness={0.72} />
                            </mesh>
                            <mesh position={[0, 0.0, balZ]}>
                              <boxGeometry args={[8.4, 0.02, proj - 0.02]} />
                              <meshStandardMaterial color="#5d3c23" roughness={0.6} />
                            </mesh>
                            <mesh position={[0, 0.24, side * (TOWER_D / 2 + 0.09 + proj)]}>
                              <boxGeometry args={[8.42, 0.3, 0.02]} />
                              <meshPhysicalMaterial color="#5c8db0" transparent opacity={0.32} roughness={0.08} metalness={0.18} clearcoat={0.9} />
                            </mesh>
                          </>
                        ) : (
                          <>
                            {[-3.0, 3.0].map((wx, wi) => (
                              <group key={wi} position={[wx, 0.06, balZ]}>
                                <mesh castShadow receiveShadow>
                                  <boxGeometry args={[2.45, 0.12, proj]} />
                                  <meshStandardMaterial color="#c6c3bc" roughness={0.74} />
                                </mesh>
                                <mesh position={[0, -0.06, 0]}>
                                  <boxGeometry args={[2.4, 0.02, proj - 0.02]} />
                                  <meshStandardMaterial color="#5d3c23" roughness={0.6} />
                                </mesh>
                              </group>
                            ))}
                          </>
                        )}
                      </group>
                    );
                  })}
                </>
              )}

              {/* --- TIER 4 (Floors 18–20): Combined Full-Wing 3D Sky Ribbons --- */}
              {isCombinedTop && (
                <>
                  {[1, -1].map((side) => {
                    const proj = 0.58;
                    const balZ = side * (TOWER_D / 2 + 0.09 + proj / 2);
                    return (
                      <group key={side}>
                        <mesh position={[0, 0.07, balZ]} castShadow receiveShadow>
                          <boxGeometry args={[8.5, 0.13, proj]} />
                          <meshStandardMaterial color="#cac7c0" roughness={0.72} />
                        </mesh>
                        <mesh position={[0, 0.0, balZ]}>
                          <boxGeometry args={[8.45, 0.02, proj - 0.02]} />
                          <meshStandardMaterial color="#5e3d24" roughness={0.6} />
                        </mesh>
                        <mesh position={[0, 0.24, side * (TOWER_D / 2 + 0.09 + proj)]}>
                          <boxGeometry args={[8.48, 0.3, 0.02]} />
                          <meshPhysicalMaterial color="#5c8db0" transparent opacity={0.32} roughness={0.08} metalness={0.18} clearcoat={0.9} />
                        </mesh>
                      </group>
                    );
                  })}
                </>
              )}
            </group>
          );
        })}

        {/* ===================== 21ST FLOOR ROOFTOP SKY LOUNGE CROWN (Video 2:00 & Terrace Plan!) ===================== */}
        <group position={[0, 20 * F, 0]}>
          {/* Rooftop Sky Lawn & Timber Deck */}
          <mesh position={[0, 0.08, 0]} receiveShadow>
            <boxGeometry args={[TOWER_W - 1.5, 0.12, TOWER_D - 0.6]} />
            <meshStandardMaterial color="#4f7438" roughness={0.92} />
          </mesh>
          {/* Continuous Lush Green Terrace Hedge along North & South Crown Edge (matches top of tower-front.jpg!) */}
          {[TOWER_D / 2 + 0.12, -TOWER_D / 2 - 0.12].map((hz, hi) => (
            <mesh key={hi} position={[0, 0.26, hz]} castShadow>
              <boxGeometry args={[8.8, 0.32, 0.42]} />
              <meshStandardMaterial color="#43692f" roughness={0.92} />
            </mesh>
          ))}
          {/* Illuminated Monumental Vertical Colonnade Piers around 21st Floor Crown (Video 2:00!) */}
          {[-3.8, -2.55, -1.3, 0, 1.3, 2.55, 3.8].map((px) =>
            [TOWER_D / 2 - 0.1, -TOWER_D / 2 + 0.1].map((pz) => (
              <group key={`${px}-${pz}`} position={[px, 0.72 * F, pz]}>
                <mesh castShadow>
                  <boxGeometry args={[0.18, 1.45 * F, 0.22]} />
                  <meshStandardMaterial color="#dedbd4" roughness={0.7} />
                </mesh>
                {/* Full-Height Recessed Linear LED Strip */}
                <mesh position={[0, 0, pz > 0 ? 0.12 : -0.12]}>
                  <boxGeometry args={[0.04, 1.35 * F, 0.02]} />
                  <meshStandardMaterial
                    color="#fff8e8"
                    emissive="#ffe2a8"
                    emissiveIntensity={isNight ? 2.8 : isSunset ? 1.4 : 0.4}
                  />
                </mesh>
              </group>
            ))
          )}
          {/* Rooftop Uplighted Sky Lounge Trees */}
          {[-2.4, 0, 2.4].map((tx, idx) => (
            <mesh key={idx} position={[tx, 0.52, 0]} castShadow>
              <dodecahedronGeometry args={[0.48, 1]} />
              <meshStandardMaterial color="#446c30" roughness={0.85} />
            </mesh>
          ))}
        </group>

        {/* ===================== INTERACTIVE CLICKABLE FLOOR TIER HIGHLIGHT SHELLS ===================== */}
        {interactiveTiers.map((tier) => {
          const h = tier.yEnd - tier.yStart;
          const midY = (tier.yStart + tier.yEnd) / 2 - PODIUM_H;
          const isHovered = hoveredTierId === tier.id;
          const isSelected =
            (tier.id === 'level-05' && selectedFloor.planType === 'typical') ||
            (tier.id === 'level-12' && selectedFloor.planType === 'regular-duplex') ||
            (tier.id === 'level-14' && selectedFloor.planType === 'inverted-duplex') ||
            (tier.id === 'level-20' && selectedFloor.planType === 'combined');

          return (
            <group key={tier.id} position={[0, midY, 0]}>
              <mesh
                onPointerOver={(e) => {
                  e.stopPropagation();
                  setHoveredTierId(tier.id);
                  document.body.style.cursor = 'pointer';
                }}
                onPointerOut={() => {
                  setHoveredTierId((prev) => (prev === tier.id ? null : prev));
                  document.body.style.cursor = 'auto';
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectFloor(tier.floor);
                  onEnterFloor(tier.floor);
                }}
              >
                <boxGeometry args={[TOWER_W + 0.9, h - 0.08, TOWER_D + 2.1]} />
                <meshStandardMaterial
                  color={isHovered ? '#e3c07d' : '#c9a664'}
                  emissive="#e3c07d"
                  emissiveIntensity={isHovered ? 0.55 : isSelected ? 0.25 : 0}
                  transparent
                  opacity={isHovered ? 0.24 : isSelected ? 0.1 : 0.0}
                  depthWrite={false}
                />
              </mesh>

              {/* Clean Floating Architectural Callout Pin on Hover or Active Selection */}
              {!heroMode && (isHovered || isSelected) && (
                <Html position={[TOWER_W / 2 + 1.4, 0, 0]} center zIndexRange={[10, 0]}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectFloor(tier.floor);
                      onEnterFloor(tier.floor);
                    }}
                    className={`group flex items-center gap-2.5 rounded-full px-3.5 py-1.5 text-left backdrop-blur-md border transition-all shadow-xl cursor-pointer whitespace-nowrap ${
                      isHovered
                        ? 'bg-[#e3c07d] text-[#141210] border-white'
                        : 'bg-[#141210]/84 text-white border-[#e3c07d]/60 hover:bg-[#e3c07d] hover:text-[#141210]'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        isHovered ? 'bg-[#141210]' : 'bg-[#e3c07d]'
                      }`}
                    />
                    <span className="flex flex-col leading-tight">
                      <span className="text-[10px] font-bold tracking-[0.12em] uppercase">
                        {tier.label}
                      </span>
                      <span className={`text-[9px] ${isHovered ? 'text-[#141210]/75' : 'text-white/70'}`}>
                        {tier.sub} · Click to Enter →
                      </span>
                    </span>
                  </button>
                </Html>
              )}
            </group>
          );
        })}
      </group>
    </group>
  );
};

