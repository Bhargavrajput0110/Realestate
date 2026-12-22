import React, { Suspense, useMemo } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls, useTexture } from '@react-three/drei';
import { ResidenceFloor } from '../data/residences';
import { EllementoTower3D } from './EllementoTower3D';
import { ResidencePhotoMaps } from './Residence4BHK';

interface HeroTowerCanvasProps {
  selectedFloor: ResidenceFloor;
  onSelectFloor: (floor: ResidenceFloor) => void;
  onEnterFloor: (floor: ResidenceFloor) => void;
  onReady?: () => void;
}

function HeroTowerSceneContent({
  selectedFloor,
  onSelectFloor,
  onEnterFloor,
  isMobile,
}: {
  selectedFloor: ResidenceFloor;
  onSelectFloor: (floor: ResidenceFloor) => void;
  onEnterFloor: (floor: ResidenceFloor) => void;
  isMobile: boolean;
}) {
  const concrete = useTexture({
    diff: '/textures/concrete/diff.jpg',
    nor: '/textures/concrete/nor.jpg',
    rough: '/textures/concrete/rough.jpg',
  });

  const photoMaps = useMemo(() => {
    const setup = (tex: THREE.Texture, isColor: boolean) => {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(3, 2);
      tex.anisotropy = isMobile ? 4 : 8;
      if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      return tex;
    };
    const concreteDiff = setup(concrete.diff, true);
    const concreteNor = setup(concrete.nor, false);
    const concreteRough = setup(concrete.rough, false);
    return {
      concreteDiff,
      concreteNor,
      concreteRough,
    } as ResidencePhotoMaps;
  }, [concrete, isMobile]);

  return (
    <>
      <fog attach="fog" args={['#3b4f66', 48, 120]} />
      <hemisphereLight args={['#8aa8c8', '#2f2b27', 0.62]} />
      <directionalLight
        position={[24, 18, 13]}
        intensity={1.55}
        color="#ffdfb8"
        castShadow
        shadow-mapSize={isMobile ? [1024, 1024] : [2048, 2048]}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={20}
        shadow-camera-bottom={-14}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-18, 12, -14]} intensity={0.48} color="#8ab2dc" />
      <Environment files="/hdri/sunset_1k.hdr" environmentIntensity={0.58} />

      <EllementoTower3D
        selectedFloor={selectedFloor}
        timeOfDay="sunset"
        photoMaps={photoMaps}
        heroMode
        onSelectFloor={onSelectFloor}
        onEnterFloor={onEnterFloor}
      />

      <OrbitControls
        makeDefault
        target={[0, 3.0, 0]}
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.06}
        autoRotate
        autoRotateSpeed={0.28}
        minPolarAngle={Math.PI / 2.5}
        maxPolarAngle={Math.PI / 1.98}
      />
    </>
  );
}

export const HeroTowerCanvas: React.FC<HeroTowerCanvasProps> = ({
  selectedFloor,
  onSelectFloor,
  onEnterFloor,
  onReady,
}) => {
  const isMobile = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768 || (navigator.maxTouchPoints > 0 && window.innerWidth < 1024);
  }, []);

  return (
    <Canvas
      shadows
      dpr={isMobile ? [1, 1.35] : [1, 1.75]}
      camera={{ position: [0, 3.4, 27.5], fov: 35, near: 0.2, far: 160 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 0.96,
      }}
      onCreated={() => {
        onReady?.();
      }}
      className="w-full h-full cursor-grab active:cursor-grabbing"
    >
      <Suspense fallback={null}>
        <HeroTowerSceneContent
          selectedFloor={selectedFloor}
          onSelectFloor={onSelectFloor}
          onEnterFloor={onEnterFloor}
          isMobile={isMobile}
        />
      </Suspense>
    </Canvas>
  );
};

