import React, { useMemo, useState } from 'react';
import { Html, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import type { EllementoUnitId } from './EllementoTowerShowcase';

interface CompletedTowerMeshProps {
  onSelectUnit?: (unitId: EllementoUnitId) => void;
}

const FLOOR_BANDS: {
  id: EllementoUnitId;
  label: string;
  yFrac0: number;
  yFrac1: number;
}[] = [
  { id: 'typical-4bhk', label: 'Floors 1–7 · Typical 4BHK', yFrac0: 0.06, yFrac1: 0.37 },
  { id: 'regular-penthouse', label: 'Floors 8–13 · Duplex Penthouse', yFrac0: 0.37, yFrac1: 0.65 },
  { id: 'inverted-penthouse', label: 'Floors 14–17 · Inverted Penthouse', yFrac0: 0.65, yFrac1: 0.83 },
  { id: 'combined-mansion', label: 'Floors 18–20 · Sky Mansion', yFrac0: 0.83, yFrac1: 0.95 },
];

export const CompletedTowerMesh: React.FC<CompletedTowerMeshProps> = ({ onSelectUnit }) => {
  const [hoveredUnit, setHoveredUnit] = useState<EllementoUnitId | null>(null);

  const [frontTex, backTex, sideTex] = useTexture([
    '/ellemento-tower-tex/facade_front_day.jpg',
    '/ellemento-tower-tex/facade_back_day.jpg',
    '/ellemento-tower-tex/facade_side_day.jpg',
  ]);

  useMemo(() => {
    [frontTex, backTex, sideTex].forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      t.needsUpdate = true;
    });
  }, [frontTex, backTex, sideTex]);

  // Sleek, true-to-scale 20-storey Raamah ELLEMENTO proportions anchored dead-center on the carved Sevasi pad
  const W = 1.78;
  const D = 1.20;
  const H = 2.58;

  // Material array for BoxGeometry: [+X East, -X West, +Y Roof, -Y Bottom, +Z Front, -Z Back]
  const towerMaterials = useMemo(() => {
    const roofDeckMat = new THREE.MeshStandardMaterial({ color: '#8f8b84', roughness: 0.82, metalness: 0.04 });
    const botMat = new THREE.MeshStandardMaterial({ color: '#3a3b3e', roughness: 0.9 });
    const frontMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.36, metalness: 0.14 });
    const backMat = new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.38, metalness: 0.14 });
    const sideMat = new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.38, metalness: 0.14 });
    return [sideMat, sideMat, roofDeckMat, botMat, frontMat, backMat];
  }, [frontTex, backTex, sideTex]);

  const travertineMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#c4bfb6', roughness: 0.56, metalness: 0.05 }),
    []
  );
  const charcoalMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#2b2d32', roughness: 0.48, metalness: 0.22 }),
    []
  );
  const glassLoungeMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#23323e', roughness: 0.12, metalness: 0.65 }),
    []
  );
  const graniteMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#6a6a6c', roughness: 0.78, metalness: 0.04 }),
    []
  );
  const woodMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#6b4c33', roughness: 0.65, metalness: 0.05 }),
    []
  );
  const hedgeMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#3b4e31', roughness: 0.92 }),
    []
  );

  return (
    <group position={[0.174, -0.66, -0.016]} rotation={[0, 0.06, 0]}>
      {/* Compact Granite Arrival Podium (sits flush into the real Sevasi site — NO giant green plastic box!) */}
      <mesh position={[0, -0.02, 0.06]} material={graniteMat} receiveShadow>
        <boxGeometry args={[W + 0.42, 0.08, D + 0.44]} />
      </mesh>
      {/* Low Architectural Perimeter Curb */}
      <mesh position={[0, 0.04, D / 2 + 0.27]} material={travertineMat}>
        <boxGeometry args={[W + 0.42, 0.05, 0.04]} />
      </mesh>
      <mesh position={[0, 0.04, -D / 2 - 0.15]} material={travertineMat}>
        <boxGeometry args={[W + 0.42, 0.05, 0.04]} />
      </mesh>

      {/* Grand Arrival Porte-Cochere Canopy (+Z Front) */}
      <mesh position={[0, 0.22, D / 2 + 0.18]} material={charcoalMat}>
        <boxGeometry args={[0.72, 0.045, 0.32]} />
      </mesh>

      {/* Main Photoreal-Textured 20-Storey + 21st Sky Lounge Tower Body */}
      <mesh position={[0, H / 2, 0]} material={towerMaterials} castShadow receiveShadow>
        <boxGeometry args={[W, H, D]} />
      </mesh>

      {/* Crisp Protruding Travertine Corner Fins & Crown Parapet */}
      {[
        [-W / 2 - 0.015, -D / 2 - 0.015],
        [+W / 2 + 0.015, -D / 2 - 0.015],
        [-W / 2 - 0.015, +D / 2 + 0.015],
        [+W / 2 + 0.015, +D / 2 + 0.015],
      ].map(([fx, fz], i) => (
        <mesh key={i} position={[fx, H / 2, fz]} material={travertineMat}>
          <boxGeometry args={[0.07, H + 0.04, 0.07]} />
        </mesh>
      ))}
      <mesh position={[0, H + 0.03, +D / 2 + 0.005]} material={travertineMat}>
        <boxGeometry args={[W + 0.10, 0.07, 0.07]} />
      </mesh>
      <mesh position={[0, H + 0.03, -D / 2 - 0.005]} material={travertineMat}>
        <boxGeometry args={[W + 0.10, 0.07, 0.07]} />
      </mesh>
      <mesh position={[-W / 2 - 0.005, H + 0.03, 0]} material={travertineMat}>
        <boxGeometry args={[0.07, 0.07, D + 0.10]} />
      </mesh>
      <mesh position={[+W / 2 + 0.005, H + 0.03, 0]} material={travertineMat}>
        <boxGeometry args={[0.07, 0.07, D + 0.10]} />
      </mesh>

      {/* Realistic Architectural 21st Floor Sky Lounge Roof (Glass Pavilion + Wooden Pergola + Planter Strips) */}
      <mesh position={[0, H + 0.06, -0.10]} material={glassLoungeMat}>
        <boxGeometry args={[W * 0.56, 0.12, D * 0.44]} />
      </mesh>
      <mesh position={[0, H + 0.125, -0.10]} material={charcoalMat}>
        <boxGeometry args={[W * 0.62, 0.025, D * 0.52]} />
      </mesh>
      {/* Timber Pergola Louvers on Front Rooftop Deck */}
      {[-0.55, -0.33, -0.11, 0.11, 0.33, 0.55].map((px, i) => (
        <mesh key={`perg_${i}`} position={[px, H + 0.09, D * 0.24]} material={woodMat}>
          <boxGeometry args={[0.035, 0.02, D * 0.34]} />
        </mesh>
      ))}
      {/* Subtle Low Planter Strips Along Rooftop Perimeter */}
      <mesh position={[-W * 0.36, H + 0.035, D * 0.34]} material={hedgeMat}>
        <boxGeometry args={[0.38, 0.05, 0.14]} />
      </mesh>
      <mesh position={[+W * 0.36, H + 0.035, D * 0.34]} material={hedgeMat}>
        <boxGeometry args={[0.38, 0.05, 0.14]} />
      </mesh>

      {/* Interactive 3D Clickable Floor Bands Directly On The Tower */}
      {FLOOR_BANDS.map((band) => {
        const bh = (band.yFrac1 - band.yFrac0) * H;
        const cy = (band.yFrac0 + band.yFrac1) * 0.5 * H;
        const active = hoveredUnit === band.id;
        return (
          <group key={band.id} position={[0, cy, 0]}>
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                onSelectUnit?.(band.id);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredUnit(band.id);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                setHoveredUnit((prev) => (prev === band.id ? null : prev));
                document.body.style.cursor = 'auto';
              }}
            >
              <boxGeometry args={[W + 0.05, bh, D + 0.05]} />
              <meshBasicMaterial
                color="#e6c47a"
                transparent
                opacity={active ? 0.28 : 0.0}
                depthWrite={false}
              />
            </mesh>
            {active && (
              <Html center position={[0, 0, D / 2 + 0.35]} style={{ pointerEvents: 'none' }}>
                <div className="px-3 py-1 rounded-full bg-[#12100d]/95 border border-[#e6c47a] text-[#e6c47a] text-[10px] font-bold tracking-[0.14em] uppercase shadow-2xl whitespace-nowrap">
                  {band.label} →
                </div>
              </Html>
            )}
          </group>
        );
      })}
    </group>
  );
};
