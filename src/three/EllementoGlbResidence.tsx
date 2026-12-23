import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';
import { TimeOfDay } from '../data/atmosphere';

interface EllementoGlbResidenceProps {
  isInterior: boolean;
  timeOfDay: TimeOfDay;
}

/**
 * Loads our WebGL-optimized Blender 5.3 Luxury Show Flat `.glb` (`/models/ellemento-4bhk-archviz.glb`)
 * featuring exact AutoCAD 4B2HK walls, 11cm white skirting boards, recessed LED ceiling coves,
 * dual Natural Oak & Italian Marble floors, and 17 real artist-sculpted modern luxury models.
 */
export const EllementoGlbResidence: React.FC<EllementoGlbResidenceProps> = ({
  isInterior,
  timeOfDay,
}) => {
  const { scene } = useGLTF('/models/ellemento-4bhk-archviz.glb?v=5');
  const clonedScene = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    const envBoost = timeOfDay === 'night' ? 0.55 : timeOfDay === 'noon' ? 1.15 : 1.0;

    clonedScene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const name = obj.name || '';

      // Hide ceiling & cove strips in Dollhouse 3D Floorplan cutaway mode
      const isCeilingPart =
        name.startsWith('Ceiling_') ||
        name.startsWith('Arch_Ceiling') ||
        name.startsWith('Arch_Coves');
      obj.visible = isCeilingPart ? isInterior : true;

      obj.castShadow = false;
      obj.receiveShadow = false;

      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (!(m instanceof THREE.MeshStandardMaterial)) return;
        m.envMapIntensity = envBoost;
        if (m.name.includes('M_Marble')) {
          m.roughness = 0.24;
        } else if (m.name.includes('M_Mirror')) {
          m.roughness = 0.05;
          m.metalness = 0.92;
        }
        m.needsUpdate = true;
      });
    });
  }, [clonedScene, isInterior, timeOfDay]);

  return <primitive object={clonedScene} />;
};
