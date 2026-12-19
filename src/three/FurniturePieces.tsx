import React, { Suspense, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { ProceduralTextureSet } from './textures';
import { REAL_MODELS, RealModel } from './RealModel';
import { WoodFinish } from '../data/finishesAndUnits';

interface FurnitureProps {
  textures: ProceduralTextureSet;
  isDuplex?: boolean;
  ceilingHeight?: number;
  woodFinish?: WoodFinish;
}

/** Soft baked radial contact shadow decal under furniture (zero per-frame GPU cost) */
function SoftShadowDecal({
  position,
  size,
  opacity = 0.28,
}: {
  position: [number, number, number];
  size: [number, number];
  opacity?: number;
}) {
  const shadowTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(64, 64, 12, 64, 64, 62);
    g.addColorStop(0, 'rgba(20, 14, 8, 0.78)');
    g.addColorStop(0.55, 'rgba(20, 14, 8, 0.35)');
    g.addColorStop(1, 'rgba(20, 14, 8, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }, []);

  return (
    <mesh position={[position[0], 0.015, position[2]]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={shadowTex} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
}

/** Framed gallery painting with recessed bronze shadow-box frame */
function FramedArtwork({
  position,
  rotation = [0, 0, 0],
  width = 1.35,
  height = 1.45,
  map,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
  map: THREE.Texture;
}) {
  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[width + 0.08, height + 0.08, 0.05]} radius={0.01} smoothness={2} castShadow>
        <meshStandardMaterial color="#271e18" roughness={0.42} metalness={0.28} />
      </RoundedBox>
      <mesh position={[0, 0, 0.028]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial map={map} roughness={0.58} />
      </mesh>
    </group>
  );
}

/** Alabaster & Brushed-Brass Table Lamp */
function AlabasterLamp({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.08, 0]} castShadow>
        <cylinderGeometry args={[0.065, 0.085, 0.16, 16]} />
        <meshStandardMaterial color="#b9975c" metalness={0.8} roughness={0.26} />
      </mesh>
      <mesh position={[0, 0.24, 0]}>
        <sphereGeometry args={[0.125, 18, 14]} />
        <meshStandardMaterial
          color="#fff5e2"
          emissive="#ffcf82"
          emissiveIntensity={1.15}
          roughness={0.35}
        />
      </mesh>
    </group>
  );
}

/** Smooth Sine-Waved Translucent Linen Curtain Panel */
function PleatedCurtain({
  position,
  rotationY = 0,
  width = 0.92,
  height = 3.2,
}: {
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  height?: number;
}) {
  const geom = useMemo(() => {
    const g = new THREE.PlaneGeometry(width, height, 28, 4);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      pos.setZ(i, Math.sin((x / width) * Math.PI * 10) * 0.045);
    }
    g.computeVertexNormals();
    return g;
  }, [width, height]);

  return (
    <mesh
      geometry={geom}
      position={[position[0], height / 2, position[2]]}
      rotation={[0, rotationY + Math.PI / 2, 0]}
    >
      <meshStandardMaterial
        color="#efe8dc"
        transparent
        opacity={0.76}
        roughness={0.94}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

/** Signature ELLEMENTO Multi-Globe Brass & Opal Chandelier (Ellemento-14/15) */
function EllementoGlobeChandelier({ position }: { position: [number, number, number] }) {
  const globes: [number, number, number][] = [
    [-0.78, 0.08, 0.14],
    [-0.52, -0.06, -0.12],
    [-0.26, 0.1, 0.15],
    [0.0, -0.05, -0.14],
    [0.26, 0.09, 0.14],
    [0.52, -0.06, -0.12],
    [0.78, 0.08, 0.12],
    [-0.62, -0.08, 0.16],
    [-0.14, 0.06, -0.16],
    [0.14, -0.07, 0.16],
    [0.62, 0.07, -0.15],
  ];

  return (
    <group position={position}>
      <mesh position={[0, 0.48, 0]}>
        <cylinderGeometry args={[0.009, 0.009, 0.96, 8]} />
        <meshStandardMaterial color="#c8a668" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.012, 0.012, 1.72, 10]} />
        <meshStandardMaterial color="#c8a668" metalness={0.9} roughness={0.2} />
      </mesh>
      {globes.map((gp, i) => (
        <mesh key={i} position={gp}>
          <sphereGeometry args={[0.092, 16, 14]} />
          <meshStandardMaterial
            color="#fff7e8"
            emissive="#ffdfa6"
            emissiveIntensity={1.55}
            roughness={0.28}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Signature ELLEMENTO Duplex Organic Cloud Pendants (Ellemento-16) */
function DuplexCloudPendants({ position }: { position: [number, number, number] }) {
  const clouds: { pos: [number, number, number]; scale: [number, number, number]; rotY: number }[] = [
    { pos: [-0.85, 1.35, 0.45], scale: [1.35, 0.34, 0.92], rotY: 0.3 },
    { pos: [0.65, 1.15, -0.25], scale: [1.15, 0.3, 0.78], rotY: -0.5 },
    { pos: [-0.15, 0.55, 0.1], scale: [0.95, 0.26, 0.68], rotY: 0.8 },
    { pos: [0.95, 0.25, 0.55], scale: [0.82, 0.22, 0.58], rotY: -0.2 },
  ];
  return (
    <group position={position}>
      {clouds.map((c, i) => (
        <group key={i} position={c.pos} rotation={[0, c.rotY, 0]}>
          <mesh position={[0, 1.1, 0]}>
            <cylinderGeometry args={[0.005, 0.005, 2.2, 6]} />
            <meshStandardMaterial color="#3c3a37" />
          </mesh>
          <mesh scale={c.scale}>
            <sphereGeometry args={[0.42, 20, 14]} />
            <meshStandardMaterial
              color="#fbf7ef"
              emissive="#ffe8be"
              emissiveIntensity={1.25}
              roughness={0.45}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Minimalist White 3-Blade Designer Ceiling Fan (Ellemento-14/15) */
function DesignerCeilingFan({ position }: { position: [number, number, number] }) {
  const bladesRef = useRef<THREE.Group | null>(null);
  useFrame((_, rawDelta) => {
    if (bladesRef.current) {
      bladesRef.current.rotation.y += Math.min(rawDelta, 0.05) * 1.1;
    }
  });

  return (
    <group position={position}>
      <mesh position={[0, -0.14, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.28, 10]} />
        <meshStandardMaterial color="#eae6df" roughness={0.4} />
      </mesh>
      <group ref={bladesRef} position={[0, -0.28, 0]}>
        <mesh>
          <cylinderGeometry args={[0.09, 0.08, 0.07, 16]} />
          <meshStandardMaterial color="#f0ece5" roughness={0.35} />
        </mesh>
        {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, i) => (
          <group key={i} rotation={[0, ang, 0]}>
            <RoundedBox
              args={[0.62, 0.016, 0.12]}
              radius={0.006}
              smoothness={2}
              position={[0.36, 0, 0]}
              rotation={[0.12, 0, 0]}
            >
              <meshStandardMaterial color="#f2eee7" roughness={0.35} />
            </RoundedBox>
          </group>
        ))}
      </group>
    </group>
  );
}

/** Signature ELLEMENTO Channel-Tufted Cream Modular Sectional */
function EllementoCreamSectional({
  position,
  rotation = [0, 0, 0],
  textures,
  accentColor = '#7d7a36',
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  textures: ProceduralTextureSet;
  accentColor?: string;
}) {
  return (
    <group position={position} rotation={rotation}>
      <SoftShadowDecal position={[0, 0, -0.1]} size={[3.4, 2.0]} opacity={0.28} />
      <RoundedBox args={[2.95, 0.09, 0.98]} radius={0.02} smoothness={2} position={[0, 0.05, 0]} castShadow>
        <meshStandardMaterial color="#252423" roughness={0.5} />
      </RoundedBox>
      {[-1.16, -0.58, 0, 0.58, 1.16].map((sx, i) => (
        <RoundedBox
          key={i}
          args={[0.55, 0.28, 1.0]}
          radius={0.075}
          smoothness={3}
          position={[sx, 0.24, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            map={textures.boucleAlbedo}
            bumpMap={textures.boucleBump}
            bumpScale={0.015}
            roughness={0.92}
          />
        </RoundedBox>
      ))}
      <RoundedBox args={[2.98, 0.36, 0.2]} radius={0.07} smoothness={3} position={[0, 0.48, 0.42]} castShadow>
        <meshStandardMaterial
          map={textures.boucleAlbedo}
          bumpMap={textures.boucleBump}
          bumpScale={0.014}
          roughness={0.92}
        />
      </RoundedBox>
      <RoundedBox args={[0.42, 0.36, 0.14]} radius={0.06} smoothness={3} position={[-0.95, 0.54, 0.2]} rotation={[0.16, 0.3, 0]} castShadow>
        <meshStandardMaterial color={accentColor} roughness={0.86} />
      </RoundedBox>
      <RoundedBox args={[0.4, 0.34, 0.14]} radius={0.06} smoothness={3} position={[0.92, 0.54, 0.2]} rotation={[0.14, -0.25, 0]} castShadow>
        <meshStandardMaterial color={accentColor} roughness={0.86} />
      </RoundedBox>
      <RoundedBox args={[0.42, 0.32, 0.14]} radius={0.06} smoothness={3} position={[0.12, 0.52, 0.22]} rotation={[0.18, 0.08, 0]} castShadow>
        <meshStandardMaterial color="#e5dfd3" roughness={0.9} />
      </RoundedBox>
    </group>
  );
}

/** Curved Cognac / Teal Velvet Dining Chair */
function EllementoVelvetChair({
  position,
  rotation = [0, 0, 0],
  color = '#b96d44',
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  color?: string;
}) {
  return (
    <group position={position} rotation={rotation}>
      {[
        [-0.19, 0.22, -0.19, -0.07, 0.07],
        [0.19, 0.22, -0.19, -0.07, -0.07],
        [-0.19, 0.22, 0.19, 0.07, 0.07],
        [0.19, 0.22, 0.19, 0.07, -0.07],
      ].map(([x, y, z, rx, rz], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[rx, 0, rz]} castShadow>
          <cylinderGeometry args={[0.017, 0.011, 0.45, 8]} />
          <meshStandardMaterial color="#583c28" roughness={0.45} />
        </mesh>
      ))}
      <RoundedBox args={[0.48, 0.08, 0.46]} radius={0.036} smoothness={3} position={[0, 0.46, 0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.78} />
      </RoundedBox>
      <mesh position={[0, 0.68, -0.04]} castShadow>
        <cylinderGeometry args={[0.25, 0.24, 0.34, 20, 1, true, Math.PI * 0.65, Math.PI * 0.7]} />
        <meshStandardMaterial color={color} roughness={0.78} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/** Reusable Luxury Upholstered King/Queen Bed Suite */
function LuxuryBed({
  position,
  rotationY = 0,
  width = 2.0,
  textures,
}: {
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  textures: ProceduralTextureSet;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <SoftShadowDecal position={[0, 0, 0.05]} size={[width + 0.5, 2.5]} opacity={0.32} />
      <RoundedBox args={[width + 0.16, 0.2, 2.18]} radius={0.03} smoothness={2} position={[0, 0.11, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#583c28" roughness={0.48} />
      </RoundedBox>
      <RoundedBox args={[width + 0.4, 1.1, 0.14]} radius={0.05} smoothness={3} position={[0, 0.72, -1.06]} castShadow>
        <meshStandardMaterial map={textures.boucleAlbedo} bumpMap={textures.boucleBump} bumpScale={0.015} roughness={0.93} />
      </RoundedBox>
      <RoundedBox args={[width, 0.34, 2.02]} radius={0.1} smoothness={4} position={[0, 0.36, 0.04]} castShadow receiveShadow>
        <meshStandardMaterial color="#f5f1ea" roughness={0.88} />
      </RoundedBox>
      <RoundedBox args={[width + 0.04, 0.28, 0.68]} radius={0.07} smoothness={3} position={[0, 0.4, 0.64]} castShadow>
        <meshStandardMaterial color="#cbbca7" roughness={0.94} />
      </RoundedBox>
      <RoundedBox args={[width * 0.36, 0.32, 0.2]} radius={0.07} smoothness={3} position={[-width * 0.23, 0.62, -0.72]} rotation={[0.25, 0, 0]} castShadow>
        <meshStandardMaterial color="#faf8f3" roughness={0.88} />
      </RoundedBox>
      <RoundedBox args={[width * 0.36, 0.32, 0.2]} radius={0.07} smoothness={3} position={[width * 0.23, 0.62, -0.72]} rotation={[0.25, 0, 0]} castShadow>
        <meshStandardMaterial color="#faf8f3" roughness={0.88} />
      </RoundedBox>
      {/* Twin Sleek Travertine Nightstands + Alabaster Globe Lamps */}
      {[-width * 0.5 - 0.3, width * 0.5 + 0.3].map((nx, i) => (
        <group key={i} position={[nx, 0, -0.78]}>
          <RoundedBox args={[0.38, 0.46, 0.4]} radius={0.02} smoothness={2} position={[0, 0.23, 0]} castShadow>
            <meshStandardMaterial map={textures.travertineAlbedo} roughness={0.5} />
          </RoundedBox>
          <AlabasterLamp position={[0, 0.46, 0]} />
        </group>
      ))}
    </group>
  );
}

export const ApartmentFurniture: React.FC<FurnitureProps> = ({
  textures,
  isDuplex = false,
  ceilingHeight = 3.35,
  woodFinish = 'natural-oak',
}) => {
  const isDarkWalnut = woodFinish === 'dark-walnut';
  const tubGeom = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.46, 0.0),
      new THREE.Vector2(0.55, 0.18),
      new THREE.Vector2(0.58, 0.54),
      new THREE.Vector2(0.53, 0.56),
      new THREE.Vector2(0.5, 0.5),
      new THREE.Vector2(0.42, 0.1),
      new THREE.Vector2(0.0, 0.1),
    ];
    return new THREE.LatheGeometry(pts, 28);
  }, []);

  return (
    <group>
      {/* ===================== 03. FORMAL LIVING (x: -4.8..0.0, z: 0.2..6.4) ===================== */}
      <group>
        <RoundedBox args={[4.1, 0.022, 4.6]} radius={0.008} smoothness={2} position={[-2.4, 0.011, 3.6]} receiveShadow>
          <meshStandardMaterial map={textures.rugAlbedo} bumpMap={textures.rugBump} bumpScale={0.016} roughness={0.96} />
        </RoundedBox>

        {/* Signature ELLEMENTO Geometric Feature Wall (switches live between Natural Oak & Smoked Walnut) */}
        <mesh position={[-4.68, ceilingHeight / 2, 3.85]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.4, ceilingHeight, 0.06]} />
          <meshStandardMaterial
            map={isDarkWalnut ? textures.walnutFlutedAlbedo : textures.ellementoOakPanelAlbedo}
            bumpMap={isDarkWalnut ? textures.walnutFlutedBump : textures.ellementoOakPanelBump}
            bumpScale={0.024}
            roughness={0.5}
          />
        </mesh>

        {/* Sleek Low Grey Media Credenza + 75" Wall-Mounted TV along x = -4.4 */}
        <RoundedBox args={[0.42, 0.36, 3.3]} radius={0.02} smoothness={2} position={[-4.42, 0.24, 3.85]} castShadow receiveShadow>
          <meshStandardMaterial color="#8f9196" roughness={0.45} metalness={0.12} />
        </RoundedBox>
        <mesh position={[-4.38, 0.05, 3.85]}>
          <boxGeometry args={[0.06, 0.02, 3.15]} />
          <meshStandardMaterial color="#fff3d6" emissive="#ffd180" emissiveIntensity={1.6} />
        </mesh>
        <RoundedBox args={[0.04, 1.06, 1.88]} radius={0.01} smoothness={2} position={[-4.62, 1.48, 3.85]} castShadow>
          <meshStandardMaterial color="#121316" roughness={0.14} metalness={0.55} envMapIntensity={1.4} />
        </RoundedBox>

        {/* Channel-Tufted Cream Modular Sectional with generous walking space */}
        <EllementoCreamSectional
          position={[-0.95, 0.02, 3.85]}
          rotation={[0, Math.PI / 2, 0]}
          textures={textures}
          accentColor={isDuplex ? '#4c88b5' : '#7d7a36'}
        />

        {/* Coffee Table + Ceramic Vase + Mid-Century Lounge Chair */}
        <Suspense fallback={null}>
          <SoftShadowDecal position={[-2.55, 0, 3.85]} size={[1.4, 1.9]} opacity={0.28} />
          <RealModel
            url={REAL_MODELS.coffeeTable}
            position={[-2.55, 0.02, 3.85]}
            rotation={[0, Math.PI / 2, 0]}
            targetHeight={0.42}
          />
          <RealModel url={REAL_MODELS.ceramicVase} position={[-2.55, 0.44, 3.65]} targetHeight={0.26} />
          <RealModel
            url={REAL_MODELS.loungeChair}
            position={[-2.45, 0.02, 1.45]}
            rotation={[0, 0.45, 0]}
            targetHeight={0.85}
          />
        </Suspense>

        {!isDuplex && <DesignerCeilingFan position={[-2.4, ceilingHeight, 3.7]} />}
      </group>

      {/* ===================== 05. FAMILY SITTING & DINING (x: 0.0..+4.6, z: 0.2..6.4) ===================== */}
      <group>
        <group position={[isDuplex ? 1.45 : 2.15, 0, 4.1]}>
          <SoftShadowDecal position={[0, 0, 0]} size={[3.2, 1.9]} opacity={0.32} />
          <RoundedBox args={[2.6, 0.065, 1.08]} radius={0.028} smoothness={3} position={[0, 0.76, 0]} castShadow receiveShadow>
            <meshStandardMaterial map={textures.walnutSmoothAlbedo} roughness={0.34} metalness={0.05} />
          </RoundedBox>
          <mesh position={[-0.82, 0.37, 0]} castShadow>
            <cylinderGeometry args={[0.15, 0.22, 0.74, 20]} />
            <meshStandardMaterial map={textures.walnutSmoothAlbedo} roughness={0.44} />
          </mesh>
          <mesh position={[0.82, 0.37, 0]} castShadow>
            <cylinderGeometry args={[0.15, 0.22, 0.74, 20]} />
            <meshStandardMaterial map={textures.walnutSmoothAlbedo} roughness={0.44} />
          </mesh>

          <Suspense fallback={null}>
            <RealModel url={REAL_MODELS.ceramicVase} position={[-0.1, 0.79, 0.04]} targetHeight={0.32} />
          </Suspense>

          {[-0.82, 0, 0.82].map((cx, i) => (
            <React.Fragment key={i}>
              <EllementoVelvetChair
                position={[cx, 0, -0.7]}
                rotation={[0, 0, 0]}
                color={isDuplex ? '#5e96b2' : '#b86b42'}
              />
              <EllementoVelvetChair
                position={[cx, 0, 0.7]}
                rotation={[0, Math.PI, 0]}
                color={isDuplex ? '#5e96b2' : '#b86b42'}
              />
            </React.Fragment>
          ))}

          {isDuplex ? (
            <DuplexCloudPendants position={[0, 2.95, 0]} />
          ) : (
            <EllementoGlobeChandelier position={[0, ceilingHeight - 1.05, 0]} />
          )}
        </group>

        {!isDuplex && <DesignerCeilingFan position={[2.25, ceilingHeight, 1.5]} />}

        {/* Sheer Waved Linen Curtains framing the 5A Balcony Glass Portal */}
        <PleatedCurtain position={[-2.75, 0, 5.42]} rotationY={Math.PI / 2} />
        <PleatedCurtain position={[4.05, 0, 5.42]} rotationY={Math.PI / 2} />

        <Suspense fallback={null}>
          <RealModel url={REAL_MODELS.plantTall} position={[isDuplex ? 0.35 : 4.15, 0, isDuplex ? 0.95 : 1.75]} targetHeight={1.6} />
        </Suspense>
      </group>

      {/* ===================== 5A. BIG BALCONY (x: -2.4..+4.4, z: 5.6..8.05) ===================== */}
      <group position={[1.0, 0, 6.85]}>
        {[-2.0, 2.0].map((px, i) => (
          <group key={i} position={[px, 0, 0.96]}>
            <RoundedBox args={[1.75, 0.44, 0.46]} radius={0.02} smoothness={2} position={[0, 0.22, 0]} castShadow>
              <meshStandardMaterial color="#585a5e" roughness={0.72} />
            </RoundedBox>
            {[-0.55, 0, 0.55].map((gx, j) => (
              <mesh key={j} position={[gx, 0.54, 0]} castShadow>
                <dodecahedronGeometry args={[0.26, 1]} />
                <meshStandardMaterial color={j % 2 === 0 ? '#3a542f' : '#4a683b'} roughness={0.82} />
              </mesh>
            ))}
          </group>
        ))}

        <group position={[0, 0, -0.05]}>
          <RoundedBox args={[0.85, 0.34, 0.82]} radius={0.09} smoothness={3} position={[-1.05, 0.26, 0]} rotation={[0, 0.35, 0]} castShadow>
            <meshStandardMaterial color="#dfd6c5" roughness={0.88} />
          </RoundedBox>
          <RoundedBox args={[0.85, 0.34, 0.82]} radius={0.09} smoothness={3} position={[1.05, 0.26, 0]} rotation={[0, -0.35, 0]} castShadow>
            <meshStandardMaterial color="#dfd6c5" roughness={0.88} />
          </RoundedBox>
          <mesh position={[0, 0.2, 0.08]} castShadow>
            <cylinderGeometry args={[0.44, 0.4, 0.38, 24]} />
            <meshStandardMaterial color="#d4cab8" roughness={0.85} />
          </mesh>
        </group>

        <Suspense fallback={null}>
          <RealModel url={REAL_MODELS.plantTall} position={[-2.95, 0, 0.42]} targetHeight={1.72} />
          <RealModel url={REAL_MODELS.plantTall} position={[2.95, 0, 0.42]} targetHeight={1.72} />
        </Suspense>
      </group>

      {/* ===================== 06. KITCHEN (x: -4.8..+0.8, z: -4.2..0.2) ===================== */}
      <group>
        <group position={[-2.0, 0, -3.78]}>
          <RoundedBox args={[4.4, 0.88, 0.68]} radius={0.012} smoothness={2} position={[0, 0.44, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#d8ccb7" roughness={0.42} />
          </RoundedBox>
          <mesh position={[0, 0.9, 0]} receiveShadow>
            <boxGeometry args={[4.42, 0.04, 0.7]} />
            <meshStandardMaterial map={textures.calacattaAlbedo} roughnessMap={textures.calacattaRoughness} roughness={0.32} />
          </mesh>
          <mesh position={[0, 1.48, -0.29]}>
            <boxGeometry args={[4.4, 1.12, 0.06]} />
            <meshStandardMaterial map={textures.calacattaAlbedo} roughness={0.25} />
          </mesh>
          <mesh position={[0, 2.52, -0.05]} castShadow>
            <boxGeometry args={[4.4, 0.96, 0.56]} />
            <meshStandardMaterial
              map={isDarkWalnut ? textures.walnutFlutedAlbedo : textures.ellementoOakPanelAlbedo}
              bumpMap={isDarkWalnut ? textures.walnutFlutedBump : textures.ellementoOakPanelBump}
              bumpScale={0.022}
              roughness={0.46}
            />
          </mesh>
          <mesh position={[0, 2.02, -0.15]}>
            <boxGeometry args={[4.2, 0.025, 0.05]} />
            <meshStandardMaterial color="#fff3d6" emissive="#ffd180" emissiveIntensity={1.5} />
          </mesh>
          <mesh position={[0.9, 0.925, 0]}>
            <boxGeometry args={[0.78, 0.01, 0.5]} />
            <meshStandardMaterial color="#141417" roughness={0.12} metalness={0.6} />
          </mesh>
          <mesh position={[-0.95, 0.925, 0]}>
            <boxGeometry args={[0.66, 0.016, 0.42]} />
            <meshStandardMaterial color="#272422" roughness={0.3} metalness={0.65} />
          </mesh>
          <mesh position={[-0.95, 1.08, -0.24]} castShadow>
            <cylinderGeometry args={[0.014, 0.016, 0.32, 12]} />
            <meshStandardMaterial color="#c8a76b" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>

        <RoundedBox args={[0.68, 0.9, 3.1]} radius={0.014} smoothness={2} position={[-4.35, 0.45, -1.8]} castShadow receiveShadow>
          <meshStandardMaterial map={textures.calacattaAlbedo} roughness={0.32} />
        </RoundedBox>
      </group>

      {/* ===================== 02. FOYER & MANDIR (x: -7.2..-4.8, z: -6.4..0.2) ===================== */}
      <group>
        <mesh position={[-6.0, 0.008, -2.9]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[2.3, 6.0]} />
          <meshStandardMaterial map={textures.travertineAlbedo} bumpMap={textures.travertineBump} bumpScale={0.012} roughness={0.46} />
        </mesh>

        <Suspense fallback={null}>
          <SoftShadowDecal position={[-6.72, 0, -2.95]} size={[0.88, 1.85]} opacity={0.28} />
          <RealModel
            url={REAL_MODELS.woodenCabinet}
            position={[-6.72, 0.01, -2.95]}
            rotation={[0, Math.PI / 2, 0]}
            targetHeight={0.62}
          />
          <RealModel url={REAL_MODELS.ceramicVase} position={[-6.72, 0.63, -2.48]} targetHeight={0.28} />
        </Suspense>
        <AlabasterLamp position={[-6.72, 0.63, -3.42]} />

        <FramedArtwork
          position={[-7.08, 1.65, -2.95]}
          rotation={[0, Math.PI / 2, 0]}
          width={1.25}
          height={1.38}
          map={textures.foyerArtwork}
        />
      </group>

      {/* ===================== 04. PARENT'S BEDROOM (Balanced 4.0m × 5.2m: x: -8.8..-4.8, z: 0.4..5.6) ===================== */}
      <group>
        <RoundedBox args={[3.2, 0.02, 3.4]} radius={0.006} smoothness={2} position={[-6.8, 0.01, 3.25]} receiveShadow>
          <meshStandardMaterial map={textures.rugAlbedo} roughness={0.96} />
        </RoundedBox>
        {/* Headboard against solid x = -4.95 wall, generous 1.7m walk space in front */}
        <LuxuryBed position={[-6.0, 0, 3.25]} rotationY={-Math.PI / 2} width={1.72} textures={textures} />
        {/* Built-in Floor-to-Ceiling Wardrobe along z = 0.72 */}
        <RoundedBox args={[2.1, 2.75, 0.56]} radius={0.015} smoothness={2} position={[-7.25, 1.38, 0.74]} castShadow receiveShadow>
          <meshStandardMaterial
            map={isDarkWalnut ? textures.walnutFlutedAlbedo : textures.ellementoOakPanelAlbedo}
            bumpMap={isDarkWalnut ? textures.walnutFlutedBump : textures.ellementoOakPanelBump}
            bumpScale={0.02}
            roughness={0.48}
          />
        </RoundedBox>
        <Suspense fallback={null}>
          <RealModel url={REAL_MODELS.modernArmchair} position={[-7.95, 0.02, 4.7]} rotation={[0, 2.4, 0]} targetHeight={0.82} />
          <RealModel url={REAL_MODELS.plantLush} position={[-8.25, 0, 2.3]} targetHeight={1.1} />
        </Suspense>
      </group>

      {/* ===================== 09. GUEST BEDROOM (Balanced 4.0m × 4.6m: x: +0.8..+4.8, z: -5.6..-1.0) ===================== */}
      <group>
        <RoundedBox args={[3.1, 0.02, 3.0]} radius={0.006} smoothness={2} position={[2.8, 0.01, -3.45]} receiveShadow>
          <meshStandardMaterial map={textures.rugAlbedo} roughness={0.96} />
        </RoundedBox>
        <LuxuryBed position={[2.8, 0, -4.35]} rotationY={0} width={1.8} textures={textures} />
      </group>

      {/* ===================== 10. MASTER BEDROOM (Balanced 4.0m × 5.0m: x: +6.8..+10.8, z: 0.6..5.6) ===================== */}
      <group>
        <RoundedBox args={[3.2, 0.02, 3.4]} radius={0.006} smoothness={2} position={[8.75, 0.01, 3.25]} receiveShadow>
          <meshStandardMaterial map={textures.rugAlbedo} roughness={0.96} />
        </RoundedBox>
        {/* Headboard cleanly against solid x = 6.95 wall, generous 1.75m open space facing East lakefront glass */}
        <LuxuryBed position={[7.95, 0, 3.25]} rotationY={Math.PI / 2} width={1.76} textures={textures} />
        <FramedArtwork
          position={[6.93, 2.02, 3.25]}
          rotation={[0, Math.PI / 2, 0]}
          width={1.45}
          height={1.12}
          map={textures.bedroomArtwork}
        />
        {/* Built-in Floor-to-Ceiling Wardrobe along z = 0.92 */}
        <RoundedBox args={[2.1, 2.75, 0.56]} radius={0.015} smoothness={2} position={[9.45, 1.38, 0.92]} castShadow receiveShadow>
          <meshStandardMaterial
            map={isDarkWalnut ? textures.walnutFlutedAlbedo : textures.ellementoOakPanelAlbedo}
            bumpMap={isDarkWalnut ? textures.walnutFlutedBump : textures.ellementoOakPanelBump}
            bumpScale={0.02}
            roughness={0.48}
          />
        </RoundedBox>
        <Suspense fallback={null}>
          <RealModel url={REAL_MODELS.loungeChair} position={[9.95, 0.02, 4.75]} rotation={[0, -2.45, 0]} targetHeight={0.85} />
          <RealModel url={REAL_MODELS.plantLush} position={[10.15, 0, 2.1]} targetHeight={1.15} />
        </Suspense>
      </group>

      {/* ===================== 10A. MASTER DRESS & BATH (x: +4.8..+6.8, z: 1.2..5.6) ===================== */}
      <group>
        <mesh position={[5.8, 0.008, 3.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[1.95, 4.35]} />
          <meshStandardMaterial map={textures.travertineAlbedo} bumpMap={textures.travertineBump} bumpScale={0.012} roughness={0.42} />
        </mesh>

        <group position={[5.8, 0, 2.25]}>
          <SoftShadowDecal position={[0, 0, 0]} size={[1.4, 1.9]} opacity={0.32} />
          <mesh geometry={tubGeom} scale={[0.8, 1, 1.44]} castShadow receiveShadow>
            <meshStandardMaterial color="#f6f3ee" roughness={0.16} metalness={0.04} />
          </mesh>
          <mesh position={[-0.52, 0.44, -0.58]} castShadow>
            <cylinderGeometry args={[0.02, 0.025, 0.88, 12]} />
            <meshStandardMaterial color="#c9a76a" roughness={0.22} metalness={0.9} />
          </mesh>
        </group>

        <group position={[5.2, 0, 4.35]}>
          <RoundedBox args={[0.54, 0.42, 1.85]} radius={0.02} smoothness={2} position={[0, 0.68, 0]} castShadow>
            <meshStandardMaterial map={textures.travertineAlbedo} roughness={0.4} />
          </RoundedBox>
          {[-0.46, 0.46].map((sz, i) => (
            <group key={i} position={[0.02, 0.89, sz]}>
              <mesh position={[0, 0.07, 0]} castShadow>
                <cylinderGeometry args={[0.21, 0.16, 0.14, 24]} />
                <meshStandardMaterial color="#faf8f5" roughness={0.1} envMapIntensity={1.4} />
              </mesh>
              <mesh position={[-0.22, 0.14, 0]} castShadow>
                <cylinderGeometry args={[0.015, 0.018, 0.28, 12]} />
                <meshStandardMaterial color="#c9a76a" metalness={0.92} roughness={0.18} />
              </mesh>
            </group>
          ))}
          <mesh position={[-0.26, 1.7, 0]}>
            <boxGeometry args={[0.04, 1.04, 1.78]} />
            <meshStandardMaterial color="#fff3dc" emissive="#ffd99e" emissiveIntensity={1.35} />
          </mesh>
          <mesh position={[-0.23, 1.7, 0]}>
            <boxGeometry args={[0.03, 0.96, 1.68]} />
            <meshStandardMaterial color="#e2e8ee" metalness={0.96} roughness={0.04} envMapIntensity={1.6} />
          </mesh>
        </group>
      </group>

      {/* ===================== 11. KID'S BEDROOM (Balanced 4.0m × 5.0m: x: +6.8..+10.8, z: -5.6..-0.6) ===================== */}
      <group>
        <RoundedBox args={[3.1, 0.02, 3.2]} radius={0.006} smoothness={2} position={[8.75, 0.01, -3.25]} receiveShadow>
          <meshStandardMaterial map={textures.rugAlbedo} roughness={0.96} />
        </RoundedBox>
        <LuxuryBed position={[8.05, 0, -3.65]} rotationY={Math.PI / 2} width={1.8} textures={textures} />
        <group position={[9.1, 0, -1.4]}>
          <RoundedBox args={[1.75, 0.055, 0.66]} radius={0.018} smoothness={2} position={[0, 0.74, 0]} castShadow>
            <meshStandardMaterial map={textures.walnutSmoothAlbedo} roughness={0.34} />
          </RoundedBox>
          <mesh position={[-0.78, 0.36, 0]}>
            <boxGeometry args={[0.05, 0.72, 0.58]} />
            <meshStandardMaterial color="#4a3120" roughness={0.48} />
          </mesh>
          <mesh position={[0.78, 0.36, 0]}>
            <boxGeometry args={[0.05, 0.72, 0.58]} />
            <meshStandardMaterial color="#4a3120" roughness={0.48} />
          </mesh>
          <AlabasterLamp position={[0.58, 0.77, -0.1]} />
        </group>
      </group>
    </group>
  );
};
