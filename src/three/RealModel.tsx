import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';

interface RealModelProps {
  url: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  /** Uniformly scale the model so its height matches targetHeight (in meters) */
  targetHeight?: number;
  /** Or uniformly scale the model so its widest horizontal dimension matches targetWidth */
  targetWidth?: number;
  /** Keep pivot at top (e.g. ceiling chandelier) instead of resting bottom on y=0 */
  anchorTop?: boolean;
  /** Optional subtle color tint multiplier */
  castShadow?: boolean;
}

export const RealModel: React.FC<RealModelProps> = ({
  url,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  targetHeight,
  targetWidth,
  anchorTop = false,
  castShadow = true,
}) => {
  const { scene } = useGLTF(url);

  const normalized = useMemo(() => {
    const clone = scene.clone(true);
    clone.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    let scale = 1;
    if (targetHeight && size.y > 0.001) {
      scale = targetHeight / size.y;
    } else if (targetWidth) {
      const horiz = Math.max(size.x, size.z, 0.001);
      scale = targetWidth / horiz;
    }

    clone.scale.setScalar(scale);

    // Center X/Z and snap bottom (or top for ceiling lamps) to local y = 0
    const offsetY = anchorTop ? -box.max.y * scale : -box.min.y * scale;
    clone.position.set(-center.x * scale, offsetY, -center.z * scale);

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = castShadow;
        mesh.receiveShadow = true;
        if (mesh.material) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => {
            if ('envMapIntensity' in m) {
              (m as THREE.MeshStandardMaterial).envMapIntensity = 1.25;
            }
          });
        }
      }
    });

    return clone;
  }, [scene, targetHeight, targetWidth, anchorTop, castShadow]);

  return (
    <group position={position} rotation={rotation}>
      <primitive object={normalized} />
    </group>
  );
};

// Preload all 11 downloaded CC0 Poly Haven models for instant rendering
export const REAL_MODELS = {
  sofa: '/models/sofa_03/sofa_03.gltf',
  loungeChair: '/models/mid_century_lounge_chair/mid_century_lounge_chair.gltf',
  modernArmchair: '/models/modern_arm_chair_01/modern_arm_chair_01.gltf',
  coffeeTable: '/models/modern_coffee_table_01/modern_coffee_table_01.gltf',
  plantTall: '/models/potted_plant_01/potted_plant_01.gltf',
  plantLush: '/models/potted_plant_04/potted_plant_04.gltf',
  diningTable: '/models/dining_table/dining_table.gltf',
  diningChair: '/models/dining_chair_02/dining_chair_02.gltf',
  woodenCabinet: '/models/modern_wooden_cabinet/modern_wooden_cabinet.gltf',
  ceilingLamp: '/models/modern_ceiling_lamp_01/modern_ceiling_lamp_01.gltf',
  ceramicVase: '/models/ceramic_vase_01/ceramic_vase_01.gltf',
} as const;

Object.values(REAL_MODELS).forEach((url) => useGLTF.preload(url));

