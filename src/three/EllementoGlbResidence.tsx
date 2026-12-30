import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useGLTF, useTexture } from '@react-three/drei';
import { TimeOfDay } from '../data/atmosphere';

interface EllementoGlbResidenceProps {
  isInterior: boolean;
  timeOfDay: TimeOfDay;
}

/**
 * Loads our WebGL-optimized Blender 5.3 Luxury Show Flat `.glb` (`/models/ellemento-4bhk-archviz.glb`)
 * and binds our freshly-baked Cycles OptiX RTX ray-traced lightmaps onto UV1 (`lightMap`)
 * for real architectural shadows & soft corner AO at 60 FPS!
 */
export const EllementoGlbResidence: React.FC<EllementoGlbResidenceProps> = ({
  isInterior,
  timeOfDay,
}) => {
  const { scene } = useGLTF('/models/ellemento-4bhk-archviz.glb?v=7');
  const lightmaps = useTexture({
    floor: '/lightmaps/4bhk_floor_lm.jpg?v=7',
    walls: '/lightmaps/4bhk_walls_lm.jpg?v=7',
    ceiling: '/lightmaps/4bhk_ceiling_lm.jpg?v=7',
  });

  const maps = useMemo(() => {
    const prep = (tex: THREE.Texture) => {
      tex.flipY = false; // glTF UV1 convention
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
      timeOfDay === 'night' ? 0.55 : timeOfDay === 'morning' ? 1.05 : timeOfDay === 'noon' ? 1.2 : 1.0;

    clonedScene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const name = obj.name || '';

      const isHiddenGlitch = name.includes('FullMirror') || name.includes('MirFrame');
      const isCeilingPart =
        name.startsWith('Ceiling_') ||
        name.startsWith('Arch_Ceiling') ||
        name.startsWith('Arch_Coves');
      obj.visible = isHiddenGlitch ? false : isCeilingPart ? isInterior : true;

      obj.castShadow = false;
      obj.receiveShadow = false;

      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (!(m instanceof THREE.MeshStandardMaterial)) return;
        if (name === 'Floor_Marble') {
          m.lightMap = maps.floor;
          m.lightMapIntensity = lmIntensity * 0.85;
          m.roughness = 0.24;
        } else if (name === 'Ceiling_Main') {
          m.lightMap = maps.ceiling;
          m.lightMapIntensity = lmIntensity * 0.85;
        } else if (name === 'Arch_Walls') {
          m.lightMap = null;
          m.roughness = 0.88;
        }
        m.needsUpdate = true;
      });
    });
  }, [clonedScene, maps, isInterior, timeOfDay]);

  return <primitive object={clonedScene} />;
};

/**
 * Loads any of our 4 Blender 5.3 4K Cycles-Baked GI `.glb` residences
 * (typical_4bhk_baked, regular_duplex_baked, inverted_duplex_baked, combined_mansion_baked)
 * with baked AgX lighting (`toneMapped = false`) + transparent physical glass at 60 FPS!
 */
export const EllementoBaked4KResidence: React.FC<{
  glbUrl: string;
  isInterior: boolean;
}> = ({ glbUrl, isInterior }) => {
  const { scene } = useGLTF(glbUrl);
  const clonedScene = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    clonedScene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const name = (obj.name || '').toLowerCase();
      // Keep ceiling/roof visible in interior walk, hide only in top-down dollhouse if needed
      obj.visible = true;
      obj.castShadow = false;
      obj.receiveShadow = false;

      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (!(m instanceof THREE.MeshStandardMaterial)) return;
        const mname = (m.name || '').toLowerCase();
        const isGlass = mname.includes('glass') || name.includes('glass') || name.includes('rail');
        if (isGlass) {
          m.transparent = true;
          m.opacity = 0.07;
          m.color.set('#b8d0e0');
          m.roughness = 0.05;
          m.metalness = 0.1;
          m.depthWrite = false;
        } else if (m.emissiveMap) {
          // Baked Cycles AgX GI atlas — disable double tone-mapping & specular hotspot!
          m.toneMapped = false;
          m.emissiveIntensity = 1.0;
          m.roughness = 1.0;
          m.metalness = 0.0;
          m.emissiveMap.anisotropy = 4;
          m.emissiveMap.colorSpace = THREE.SRGBColorSpace;
        } else if (mname.includes('leaf') || mname.includes('plant') || mname.includes('foliage') || m.transparent) {
          // Crisp foliage alpha cutout (removes white halo fringes around potted plant leaves)
          m.alphaTest = 0.5;
          m.transparent = false;
          m.side = THREE.DoubleSide;
        }
        m.needsUpdate = true;
      });
    });
  }, [clonedScene, isInterior]);

  // Rotate 180° around Y so Blender +Y balconies align with Three.js +Z Sevasi Lakefront orientation
  return <primitive object={clonedScene} rotation={[0, Math.PI, 0]} />;
};

/**
 * Loads our exact AutoCAD 5BE2HK Duplex Penthouse 2-Storey `.glb` (`/models/ellemento-5bhk-duplex.glb`)
 * featuring Lower Level (3 Bedrooms + Double-Height Salon + Kitchen + WFH + Staircase + Sky Terrace)
 * and Upper Level (2 Bedrooms + Master Spa Bath + Entertainment Lounge + Double-Height Void).
 */
export const EllementoDuplexGlbResidence: React.FC<EllementoGlbResidenceProps> = ({
  isInterior,
}) => {
  const { scene } = useGLTF('/models/ellemento-5bhk-duplex.glb?v=4');
  const clonedScene = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    clonedScene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const name = obj.name || '';
      const isCeilingPart = name.startsWith('Ceiling_') || name.startsWith('Arch_Ceiling');
      obj.visible = isCeilingPart ? isInterior : true;
      obj.castShadow = false;
      obj.receiveShadow = false;
    });
  }, [clonedScene, isInterior]);

  return <primitive object={clonedScene} />;
};
