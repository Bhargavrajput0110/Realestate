import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useGLTF, useTexture } from '@react-three/drei';
import { TimeOfDay } from '../data/atmosphere';

interface EllementoGlbResidenceProps {
  isInterior: boolean;
  timeOfDay: TimeOfDay;
}

/**
 * Loads our custom Blender 5.3 Cycles OptiX ArchViz `.glb` (`/models/ellemento-4bhk-archviz.glb`)
 * and binds the three separate 2K/1K Cycles RTX Ray-Traced Lightmaps (`4bhk_floor_lm.jpg`,
 * `4bhk_walls_lm.jpg`, `4bhk_ceiling_lm.jpg`) onto UV1 (`lightMap`) while preserving razor-sharp
 * tiled 2K PBR marble/walnut/plaster on UV0!
 *
 * Automatically hides the ceiling & LED cove strips in 3D Floorplan (Dollhouse) cutaway mode.
 */
export const EllementoGlbResidence: React.FC<EllementoGlbResidenceProps> = ({
  isInterior,
  timeOfDay,
}) => {
  const { scene } = useGLTF('/models/ellemento-4bhk-archviz.glb');
  const lightmaps = useTexture({
    floor: '/lightmaps/4bhk_floor_lm.jpg',
    walls: '/lightmaps/4bhk_walls_lm.jpg',
    ceiling: '/lightmaps/4bhk_ceiling_lm.jpg',
  });

  const configuredMaps = useMemo(() => {
    const prep = (tex: THREE.Texture) => {
      tex.flipY = false; // glTF UV1 convention!
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      tex.needsUpdate = true;
      return tex;
    };
    return {
      floor: prep(lightmaps.floor),
      walls: prep(lightmaps.walls),
      ceiling: prep(lightmaps.ceiling),
    };
  }, [lightmaps]);

  const clonedScene = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    const lmIntensity =
      timeOfDay === 'night' ? 0.65 : timeOfDay === 'morning' ? 1.1 : timeOfDay === 'noon' ? 1.25 : 1.05;

    clonedScene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const name = obj.name || '';

      // Hide ceiling & cove strips in Dollhouse 3D Floorplan cutaway mode
      const isCeilingPart =
        name.startsWith('Arch_Ceiling') ||
        name.startsWith('LED_Cove') ||
        name.startsWith('Chandelier_') ||
        name.startsWith('Curtain_');
      obj.visible = isCeilingPart ? isInterior : true;

      // Static architectural shell already has Cycles OptiX shadows baked into UV1 lightmaps —
      // skip real-time shadow casting on shell/ceiling to double GPU frame rate!
      const isStaticBaked =
        name.startsWith('Arch_Floor') ||
        name.startsWith('Arch_Walls') ||
        name.startsWith('Arch_Ceiling') ||
        name.startsWith('LED_') ||
        name.startsWith('GF_');
      obj.castShadow = !isStaticBaked;
      obj.receiveShadow = !name.startsWith('Arch_Ceiling');

      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (!(m instanceof THREE.MeshStandardMaterial)) return;
        // Attach Cycles OptiX RTX ray-traced lightmap onto UV1 while keeping UV0 sharp!
        if (name.startsWith('Arch_Floor')) {
          m.lightMap = configuredMaps.floor;
          m.lightMapIntensity = lmIntensity;
          if (m.name.includes('ItalianMarble')) {
            m.roughness = 0.2;
            m.envMapIntensity = 1.45;
          }
        } else if (name.startsWith('Arch_Walls')) {
          m.lightMap = configuredMaps.walls;
          m.lightMapIntensity = lmIntensity;
        } else if (name.startsWith('Arch_Ceiling')) {
          m.lightMap = configuredMaps.ceiling;
          m.lightMapIntensity = lmIntensity;
        }
        m.needsUpdate = true;
      });
    });
  }, [clonedScene, configuredMaps, isInterior, timeOfDay]);

  return <primitive object={clonedScene} />;
};

