import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Html,
  OrbitControls,
  useGLTF,
  useProgress,
  useTexture,
} from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  DOLLHOUSE_CAMERA,
  getStopsForFloor,
  ResidenceFloor,
  TourStop,
} from '../data/residences';
import {
  TIME_PRESETS,
  TimeOfDay,
  WEATHER_MODIFIERS,
  WeatherMode,
} from '../data/atmosphere';
import { FlooringFinish, WoodFinish } from '../data/finishesAndUnits';
import { getProceduralTextures } from './textures';
import { ApartmentFurniture } from './FurniturePieces';
import { DuplexUpperLevel } from './DuplexUpperLevel';

export type ViewerMode = 'dollhouse' | 'walkthrough' | 'fpv';

interface ApartmentSceneProps {
  floor: ResidenceFloor;
  mode: ViewerMode;
  timeOfDay: TimeOfDay;
  weather: WeatherMode;
  flooringFinish: FlooringFinish;
  woodFinish: WoodFinish;
  activeStopIndex: number;
  duplexLevel?: 'lower' | 'upper';
  onDuplexLevelChange?: (lvl: 'lower' | 'upper') => void;
  onSelectStop: (index: number) => void;
  onCameraUpdate?: (x: number, z: number, angleDeg: number) => void;
  onPointerLockChange?: (locked: boolean) => void;
  fpvTeleportTarget?: { pos: [number, number, number]; target: [number, number, number]; seq: number } | null;
  customGlbUrl?: string | null;
  useCyclesBaked?: boolean;
  onInspectRealRender?: (src: string, title: string) => void;
}

/**
 * Balanced True-Scale Wall Colliders [minX, maxX, minZ, maxZ]
 * matching Raamah Ellemento Brochure Page 24 (21.6m × 11.2m — balanced 4.0m × 5.0m bedrooms!)
 */
const WALL_COLLIDERS: [number, number, number, number][] = [
  [-4.9, -4.7, 1.7, 5.6],
  [-10.8, -4.8, 0.3, 0.5],
  [-8.9, -8.7, 2.0, 5.6],
  [-7.5, -7.3, -5.6, -2.4],
  [-7.5, -7.3, -1.0, 0.4],
  [-4.9, -4.7, -5.6, -1.4],
  [-4.8, -1.1, 0.3, 0.5],
  [-4.8, -1.9, -3.9, -3.7],
  [-0.6, 0.8, -3.9, -3.7],
  [0.7, 0.9, -5.6, -1.0],
  [2.1, 3.3, -1.1, -0.9],
  [4.7, 4.9, -5.6, -1.0],
  [4.7, 4.9, 1.2, 5.6],
  [6.7, 6.9, 2.0, 5.6],
  [4.8, 6.8, 1.1, 1.3],
  [8.2, 10.8, 0.5, 0.7],
  [8.2, 10.8, -0.7, -0.5],
  [6.7, 6.9, -5.6, -2.4],
  // Interior furniture colliders (tight around sofa, dining table & kitchen peninsula — keeps aisles wide open)
  [-1.15, -0.38, 2.65, 4.85],
  [1.15, 3.15, 3.55, 4.55],
  [-4.75, -4.05, -3.35, -0.35],
];

const PLAYER_RADIUS = 0.34;
const EYE_HEIGHT = 1.44;

function collidesAt(x: number, z: number): boolean {
  if (x < -10.45 || x > 10.45 || z < -5.25 || z > 7.8) return true;
  if (z > 5.45 && (x < -3.6 || x > 4.6)) return true;
  if (z + PLAYER_RADIUS > 5.5 && z - PLAYER_RADIUS < 5.7) {
    const inBalconyPortal = x > -2.6 && x < 3.8;
    if (!inBalconyPortal) return true;
  }
  for (const [minX, maxX, minZ, maxZ] of WALL_COLLIDERS) {
    if (
      x + PLAYER_RADIUS > minX &&
      x - PLAYER_RADIUS < maxX &&
      z + PLAYER_RADIUS > minZ &&
      z - PLAYER_RADIUS < maxZ
    ) {
      return true;
    }
  }
  return false;
}

/** Smoothly animates camera for Dollhouse, Walkthrough, and First-Person (FPV) walking */
function CameraRig({
  mode,
  activeStop,
  isDuplex = false,
  duplexLevel = 'lower',
  onDuplexLevelChange,
  onCameraUpdate,
  onPointerLockChange,
  fpvTeleportTarget,
}: {
  mode: ViewerMode;
  activeStop: TourStop;
  isDuplex?: boolean;
  duplexLevel?: 'lower' | 'upper';
  onDuplexLevelChange?: (lvl: 'lower' | 'upper') => void;
  onCameraUpdate?: (x: number, z: number, angleDeg: number) => void;
  onPointerLockChange?: (locked: boolean) => void;
  fpvTeleportTarget?: { pos: [number, number, number]; target: [number, number, number]; seq: number } | null;
  customGlbUrl?: string | null;
  useCyclesBaked?: boolean;
  onInspectRealRender?: (src: string, title: string) => void;
}) {
  const { camera, gl } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const desiredPos = useRef(new THREE.Vector3(...DOLLHOUSE_CAMERA.position));
  const desiredTarget = useRef(new THREE.Vector3(...DOLLHOUSE_CAMERA.target));
  const currentTarget = useRef(new THREE.Vector3(...DOLLHOUSE_CAMERA.target));
  const isTransitioning = useRef(true);
  const pointer = useRef({ x: 0, y: 0 });

  // FPV state refs
  const keys = useRef<Record<string, boolean>>({});
  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const isDraggingLook = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });
  const bobPhase = useRef(0);
  const prevModeRef = useRef<ViewerMode>(mode);
  const floorHeightRef = useRef(0);
  const autoLevelSyncRef = useRef<'lower' | 'upper'>(duplexLevel);

  const syncEulerFromLookAt = (from: THREE.Vector3, to: THREE.Vector3) => {
    const dir = new THREE.Vector3().subVectors(to, from).normalize();
    yawRef.current = Math.atan2(-dir.x, -dir.z);
    pitchRef.current = Math.asin(THREE.MathUtils.clamp(dir.y, -0.85, 0.85));
  };

  // Pointer & Keyboard listeners for Walkthrough parallax + FPV look/walk
  useEffect(() => {
    const dom = gl.domElement;

    const onMouseMove = (e: MouseEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;

      if (mode !== 'fpv') return;

      if (document.pointerLockElement === dom) {
        yawRef.current -= e.movementX * 0.0022;
        pitchRef.current = THREE.MathUtils.clamp(
          pitchRef.current - e.movementY * 0.0022,
          -1.15,
          1.15
        );
      } else if (isDraggingLook.current) {
        const dx = e.clientX - lastMouse.current.x;
        const dy = e.clientY - lastMouse.current.y;
        lastMouse.current = { x: e.clientX, y: e.clientY };
        yawRef.current -= dx * 0.0045;
        pitchRef.current = THREE.MathUtils.clamp(
          pitchRef.current - dy * 0.0045,
          -1.15,
          1.15
        );
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      if (mode !== 'fpv') return;
      isDraggingLook.current = true;
      lastMouse.current = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => {
      isDraggingLook.current = false;
    };

    const onDoubleClick = () => {
      if (mode === 'fpv' && document.pointerLockElement !== dom) {
        dom.requestPointerLock?.();
      }
    };

    const onLockChange = () => {
      onPointerLockChange?.(document.pointerLockElement === dom);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };

    window.addEventListener('mousemove', onMouseMove);
    dom.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    dom.addEventListener('dblclick', onDoubleClick);
    document.addEventListener('pointerlockchange', onLockChange);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      dom.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      dom.removeEventListener('dblclick', onDoubleClick);
      document.removeEventListener('pointerlockchange', onLockChange);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [gl.domElement, mode, onPointerLockChange]);

  // Handle mode transitions cleanly
  useEffect(() => {
    if (mode !== 'fpv' && document.pointerLockElement === gl.domElement) {
      document.exitPointerLock?.();
    }

    if (mode === 'dollhouse') {
      desiredPos.current.set(...DOLLHOUSE_CAMERA.position);
      desiredTarget.current.set(...DOLLHOUSE_CAMERA.target);
      isTransitioning.current = true;
    } else if (mode === 'walkthrough') {
      desiredPos.current.set(...activeStop.cameraPos);
      desiredTarget.current.set(...activeStop.cameraTarget);
      isTransitioning.current = true;
    } else if (mode === 'fpv') {
      // Spawn cleanly in the open central Salon aisle (100% clear of sofa, dining table & walls)
      if (prevModeRef.current === 'dollhouse') {
        const spawn = new THREE.Vector3(0.45, EYE_HEIGHT, 2.05);
        const look = new THREE.Vector3(-1.5, 1.35, 3.8);
        camera.position.copy(spawn);
        syncEulerFromLookAt(spawn, look);
      } else {
        let x = THREE.MathUtils.clamp(camera.position.x, -8.2, 8.2);
        let z = THREE.MathUtils.clamp(camera.position.z, -5.2, 7.6);
        // Never trap player inside a furniture/wall collider when switching from Walkthrough -> Free Walk
        if (collidesAt(x, z)) {
          x = 0.45;
          z = 2.05;
        }
        camera.position.set(x, EYE_HEIGHT, z);
        const dir = new THREE.Vector3();
        camera.getWorldDirection(dir);
        yawRef.current = Math.atan2(-dir.x, -dir.z);
        pitchRef.current = Math.asin(THREE.MathUtils.clamp(dir.y, -0.85, 0.85));
      }
      isTransitioning.current = false;
    }
    prevModeRef.current = mode;
  }, [mode, activeStop, camera, gl.domElement]);

  // Handle FPV Lower <-> Upper Mezzanine level switch (only when user clicks the HUD button, not while climbing stairs!)
  useEffect(() => {
    if (duplexLevel === autoLevelSyncRef.current) return;
    autoLevelSyncRef.current = duplexLevel;
    if (mode !== 'fpv') return;
    if (duplexLevel === 'upper') {
      floorHeightRef.current = 3.32;
      const p = new THREE.Vector3(-1.4, 3.32 + EYE_HEIGHT, -1.35);
      const t = new THREE.Vector3(1.5, 3.7, 2.8);
      camera.position.copy(p);
      syncEulerFromLookAt(p, t);
    } else if (camera.position.y > 2.4) {
      floorHeightRef.current = 0;
      camera.position.set(0.45, EYE_HEIGHT, 2.05);
    }
  }, [duplexLevel, mode, camera]);

  // Teleport in FPV when clicking a minimap pin
  useEffect(() => {
    if (mode === 'fpv' && fpvTeleportTarget) {
      const targetFloor = fpvTeleportTarget.pos[1] > 3.0 ? 3.32 : 0;
      floorHeightRef.current = targetFloor;
      autoLevelSyncRef.current = targetFloor > 2.0 ? 'upper' : 'lower';
      const p = new THREE.Vector3(fpvTeleportTarget.pos[0], targetFloor + EYE_HEIGHT, fpvTeleportTarget.pos[2]);
      const t = new THREE.Vector3(...fpvTeleportTarget.target);
      camera.position.copy(p);
      syncEulerFromLookAt(p, t);
    }
  }, [fpvTeleportTarget, mode, camera]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const lerpSpeed = mode === 'walkthrough' ? 3.2 : 4.0;
    const alpha = 1 - Math.exp(-lerpSpeed * dt);

    // Architectural wide-angle photography lens so rooms feel genuinely spacious like IRL peripheral vision!
    // Dollhouse: 44° (fills viewport), Walkthrough: 72° (16mm ArchViz wide lens), FPV: 75° (open human view)
    const persp = camera as THREE.PerspectiveCamera;
    const targetFov = mode === 'dollhouse' ? 44 : mode === 'fpv' ? 75 : 72;
    if (Math.abs(persp.fov - targetFov) > 0.08) {
      persp.fov = THREE.MathUtils.lerp(persp.fov, targetFov, 1 - Math.exp(-5 * dt));
      persp.updateProjectionMatrix();
    }

    if (mode === 'fpv') {
      // Apply yaw & pitch to camera
      camera.rotation.order = 'YXZ';
      camera.rotation.y = yawRef.current;
      camera.rotation.x = pitchRef.current;
      camera.rotation.z = 0;

      // Compute horizontal forward & right vectors from yaw
      const forward = new THREE.Vector3(-Math.sin(yawRef.current), 0, -Math.cos(yawRef.current));
      const right = new THREE.Vector3(Math.cos(yawRef.current), 0, -Math.sin(yawRef.current));

      const move = new THREE.Vector3();
      if (keys.current['KeyW'] || keys.current['ArrowUp']) move.add(forward);
      if (keys.current['KeyS'] || keys.current['ArrowDown']) move.sub(forward);
      if (keys.current['KeyD'] || keys.current['ArrowRight']) move.add(right);
      if (keys.current['KeyA'] || keys.current['ArrowLeft']) move.sub(right);

      const isMoving = move.lengthSq() > 0.0001;
      const curX = camera.position.x;
      const curZ = camera.position.z;

      // Floating Walnut Staircase Corridor pushed INSIDE rear core per Brochure Page 25:
      // Lane x: 3.35..4.65, bottom entry at z = -0.65 (y = 0) rising toward rear landing at z = -4.55 (y = 3.32)
      const onUpperDeck = isDuplex && floorHeightRef.current >= 2.85;
      const onMidStairs = isDuplex && floorHeightRef.current > 0.25 && floorHeightRef.current < 2.85;

      if (isMoving) {
        move.normalize();
        const speed = keys.current['ShiftLeft'] || keys.current['ShiftRight'] ? 4.2 : 2.35;
        const stepX = move.x * speed * dt;
        const stepZ = move.z * speed * dt;

        const nextX = curX + stepX;
        const nextZ = curZ + stepZ;

        if (onMidStairs) {
          // Safely guided inside the rear stairwell shaft (x: 3.50..4.50, z: -5.15..-0.40)
          camera.position.x = THREE.MathUtils.clamp(nextX, 3.5, 4.5);
          camera.position.z = THREE.MathUtils.clamp(nextZ, -5.15, -0.4);
        } else if (onUpperDeck) {
          // Walk freely across the entire Upper Mezzanine & continuous front overlook passage (z: -0.55..+0.12).
          // Guardrail blocks walking into the stair hole from the sides/front; enter stair descent cleanly from rear landing (z <= -4.55)!
          const hitsStairHole =
            nextX > 3.22 && nextX < 4.78 && nextZ > -4.52 && nextZ < -0.55;
          if (!hitsStairHole) {
            if (nextX > -10.2 && nextX < 10.2) camera.position.x = nextX;
            if (nextZ > -5.25 && nextZ <= 0.12) camera.position.z = nextZ;
          } else if (curZ <= -4.45 && nextX >= 3.4 && nextX <= 4.6) {
            // Intentionally stepping down from the rear top landing into the stair flight
            camera.position.x = THREE.MathUtils.clamp(nextX, 3.5, 4.5);
            camera.position.z = nextZ;
          }
        } else {
          // Lower level navigation + open entry onto bottom of rear staircase (x: 3.40..4.60, z: -0.55..-4.65)
          const nextInStairs =
            isDuplex && nextX >= 3.4 && nextX <= 4.6 && nextZ >= -4.65 && nextZ <= -0.55;
          if (nextInStairs || !collidesAt(nextX, curZ)) {
            camera.position.x = nextX;
          }
          if (nextInStairs || !collidesAt(camera.position.x, nextZ)) {
            camera.position.z = nextZ;
          }
        }
      }

      // Compute exact target floor elevation:
      // Front overlook passage (z >= -0.55) & all upper rooms stay solidly y = 3.32m.
      // Rear stairwell shaft (x: 3.35..4.65, z: -0.65 -> -4.55) ramps smoothly 0m -> 3.32m.
      const finalX = camera.position.x;
      const finalZ = camera.position.z;
      const inStairShaft = isDuplex && finalX >= 3.35 && finalX <= 4.65 && finalZ <= -0.65 && finalZ >= -4.55;
      let targetFloorY = floorHeightRef.current;

      if (inStairShaft) {
        const stairT = THREE.MathUtils.clamp((-0.65 - finalZ) / 3.9, 0, 1);
        targetFloorY = stairT * 3.32;
      } else if (isDuplex && floorHeightRef.current >= 2.2) {
        targetFloorY = 3.32;
      } else {
        targetFloorY = 0;
      }
      floorHeightRef.current = THREE.MathUtils.lerp(
        floorHeightRef.current,
        targetFloorY,
        1 - Math.exp(-14 * dt)
      );

      // Sync HUD badge automatically as player climbs between Lower and Upper Mezzanine
      if (isDuplex && onDuplexLevelChange) {
        const detectedLevel: 'lower' | 'upper' = floorHeightRef.current > 1.85 ? 'upper' : 'lower';
        if (detectedLevel !== autoLevelSyncRef.current) {
          autoLevelSyncRef.current = detectedLevel;
          onDuplexLevelChange(detectedLevel);
        }
      }

      const desiredEyeY = floorHeightRef.current + EYE_HEIGHT;
      if (isMoving) {
        const speed = keys.current['ShiftLeft'] || keys.current['ShiftRight'] ? 4.2 : 2.35;
        bobPhase.current += dt * (speed > 3 ? 11.5 : 8.2);
        camera.position.y = desiredEyeY + Math.sin(bobPhase.current) * 0.022;
      } else {
        camera.position.y = THREE.MathUtils.lerp(camera.position.y, desiredEyeY, 1 - Math.exp(-10 * dt));
      }
    } else if (mode === 'walkthrough') {
      const parallaxTarget = desiredTarget.current.clone();
      parallaxTarget.x += pointer.current.x * 0.28;
      parallaxTarget.y -= pointer.current.y * 0.16;

      camera.position.lerp(desiredPos.current, alpha);
      currentTarget.current.lerp(parallaxTarget, alpha);
      camera.lookAt(currentTarget.current);
      if (controlsRef.current) {
        controlsRef.current.target.copy(currentTarget.current);
      }
    } else if (controlsRef.current) {
      if (isTransitioning.current) {
        camera.position.lerp(desiredPos.current, alpha);
        controlsRef.current.target.lerp(desiredTarget.current, alpha);
        currentTarget.current.copy(controlsRef.current.target);
        if (
          camera.position.distanceTo(desiredPos.current) < 0.08 &&
          controlsRef.current.target.distanceTo(desiredTarget.current) < 0.08
        ) {
          isTransitioning.current = false;
        }
      }
      controlsRef.current.update();
    }

    if (onCameraUpdate) {
      const dir = new THREE.Vector3();
      camera.getWorldDirection(dir);
      const angleDeg = (Math.atan2(dir.z, dir.x) * 180) / Math.PI;
      onCameraUpdate(camera.position.x, camera.position.z, angleDeg);
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={mode === 'dollhouse'}
      enableDamping
      dampingFactor={0.06}
      minDistance={8}
      maxDistance={26}
      minPolarAngle={0.28}
      maxPolarAngle={Math.PI / 2.25}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}

/** Sunset/Day/Night Skyline & Park Panorama Cylinder that shifts altitude per Floor Level */
function SunsetSkylinePanorama({
  visible,
  tint,
  offsetY,
}: {
  visible: boolean;
  tint: string;
  offsetY: number;
}) {
  const skyTex = useLoader(THREE.TextureLoader, '/images/skyline-dusk.jpg');
  const groupRef = useRef<THREE.Group | null>(null);

  useMemo(() => {
    skyTex.colorSpace = THREE.SRGBColorSpace;
    skyTex.wrapS = THREE.MirroredRepeatWrapping;
    skyTex.repeat.set(2, 1);
  }, [skyTex]);

  // Smoothly animate exterior horizon height when switching floors (Level 08 -> Level 26)
  useFrame((_, rawDelta) => {
    if (!groupRef.current) return;
    const dt = Math.min(rawDelta, 0.05);
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      offsetY,
      1 - Math.exp(-3.5 * dt)
    );
  });

  if (!visible) return null;

  return (
    <group ref={groupRef} position={[0, offsetY, 0]} rotation={[0, Math.PI * 0.35, 0]}>
      <mesh>
        <cylinderGeometry args={[34, 34, 40, 48, 1, true]} />
        <meshBasicMaterial map={skyTex} color={tint} side={THREE.BackSide} toneMapped={false} />
      </mesh>
      {/* Matching sky zenith cap so looking steeply upward never reveals a dark skybox void */}
      <mesh position={[0, 19.9, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[34.5, 48]} />
        <meshBasicMaterial color={tint} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Soft volumetric golden sunlight shafts streaming through the corner glazing (zero lag!) */
function VolumetricSunbeams({
  visible,
  color,
  opacity,
}: {
  visible: boolean;
  color: string;
  opacity: number;
}) {
  const beamTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    const g = ctx.createLinearGradient(0, 0, 256, 256);
    g.addColorStop(0, 'rgba(255, 240, 210, 0.65)');
    g.addColorStop(0.45, 'rgba(255, 224, 178, 0.22)');
    g.addColorStop(1, 'rgba(255, 215, 165, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }, []);

  if (!visible || opacity <= 0.01) return null;

  return (
    <group>
      {/* Living Room West Window Sun Shaft */}
      <mesh position={[-5.4, 1.45, 2.8]} rotation={[0, 0.25, -0.58]}>
        <planeGeometry args={[5.4, 3.2]} />
        <meshBasicMaterial
          map={beamTex}
          color={color}
          transparent
          opacity={opacity}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Dining Room South Glass Sun Shaft */}
      <mesh position={[2.8, 1.45, 3.9]} rotation={[0.52, 0, 0]}>
        <planeGeometry args={[4.6, 3.0]} />
        <meshBasicMaterial
          map={beamTex}
          color={color}
          transparent
          opacity={opacity * 0.85}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

/** Auto-scaling custom .GLB/.GLTF loader so users can drop in Blender/Unreal-baked ArchViz models */
function CustomGlbApartment({ url }: { url: string }) {
  const { scene } = useGLTF(url);

  const normalized = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxHorizontal = Math.max(size.x, size.z, 0.001);
    const scale = 15.0 / maxHorizontal;
    clone.scale.setScalar(scale);
    clone.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return clone;
  }, [scene]);

  return <primitive object={normalized} />;
}

interface PhotoPbrMaps {
  oakDiff: THREE.Texture;
  oakNor: THREE.Texture;
  oakRough: THREE.Texture;
  plasterDiff: THREE.Texture;
  plasterNor: THREE.Texture;
  plasterRough: THREE.Texture;
}

/** Architectural Wall Helper with Real Photographic Venetian Clay Plaster + Shadow-Gap Skirting */
function ArchWall({
  position,
  size,
  travertine = false,
  textures,
  photoMaps,
}: {
  position: [number, number, number];
  size: [number, number, number];
  travertine?: boolean;
  textures: ReturnType<typeof getProceduralTextures>;
  photoMaps: PhotoPbrMaps;
}) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={size} />
        {travertine ? (
          <meshStandardMaterial
            map={textures.travertineAlbedo}
            bumpMap={textures.travertineBump}
            bumpScale={0.012}
            roughness={0.44}
            envMapIntensity={1.1}
          />
        ) : (
          <meshStandardMaterial
            color="#f5efe6"
            map={photoMaps.plasterDiff}
            normalMap={photoMaps.plasterNor}
            normalScale={new THREE.Vector2(0.35, 0.35)}
            roughnessMap={photoMaps.plasterRough}
            roughness={0.86}
            envMapIntensity={0.85}
          />
        )}
      </mesh>
      {/* Recessed dark bronze architectural shadow-gap baseboard */}
      <mesh position={[0, -size[1] / 2 + 0.045, 0]}>
        <boxGeometry args={[size[0] + 0.012, 0.09, size[2] + 0.012]} />
        <meshStandardMaterial color="#241e19" roughness={0.48} metalness={0.4} />
      </mesh>
    </group>
  );
}

/** Floor-to-ceiling low-iron glass curtain wall with slender dark bronze mullions (hidden in Dollhouse) */
function GlassCurtainWall({
  start,
  end,
  height = 3.2,
  mullions = 5,
  showGlass = true,
}: {
  start: [number, number];
  end: [number, number];
  height?: number;
  mullions?: number;
  showGlass?: boolean;
}) {
  if (!showGlass) return null;

  const dx = end[0] - start[0];
  const dz = end[1] - start[1];
  const length = Math.hypot(dx, dz);
  const angle = Math.atan2(dx, dz);
  const cx = (start[0] + end[0]) / 2;
  const cz = (start[1] + end[1]) / 2;

  return (
    <group position={[cx, 0, cz]} rotation={[0, angle, 0]}>
      {/* Bottom & top bronze track */}
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[0.08, 0.08, length]} />
        <meshStandardMaterial color="#2a241f" metalness={0.7} roughness={0.32} />
      </mesh>
      {showGlass && (
        <mesh position={[0, height - 0.04, 0]}>
          <boxGeometry args={[0.08, 0.08, length]} />
          <meshStandardMaterial color="#2a241f" metalness={0.7} roughness={0.32} />
        </mesh>
      )}
      {/* Vertical mullions */}
      {Array.from({ length: mullions + 1 }).map((_, i) => {
        const zOff = -length / 2 + (length / mullions) * i;
        return (
          <mesh key={i} position={[0, height / 2, zOff]} castShadow>
            <boxGeometry args={[0.06, showGlass ? height : 0.35, 0.055]} />
            <meshStandardMaterial color="#2a241f" metalness={0.7} roughness={0.32} />
          </mesh>
        );
      })}
      {/* Low-iron architectural glass (lightweight transparent StandardMaterial for 60fps) */}
      {showGlass && (
        <mesh position={[0, height / 2, 0]}>
          <boxGeometry args={[0.02, height - 0.08, length - 0.04]} />
          <meshStandardMaterial
            color="#e7eff5"
            transparent
            opacity={0.11}
            roughness={0.08}
            metalness={0.15}
          />
        </mesh>
      )}
    </group>
  );
}

/** Interactive Room Pin Markers mapped to Brochure Page 24 (Typical Flat A & B) */
function DollhouseHotspots({
  visible,
  onSelectStop,
}: {
  visible: boolean;
  onSelectStop: (index: number) => void;
}) {
  if (!visible) return null;

  const pins: { stopIndex: number; label: string; pos: [number, number, number] }[] = [
    { stopIndex: 0, label: '03 Formal Living', pos: [-2.4, 1.45, 3.2] },
    { stopIndex: 1, label: '5A Big Balcony', pos: [0.8, 1.25, 6.85] },
    { stopIndex: 2, label: '05 Family Dining', pos: [2.2, 1.45, 3.2] },
    { stopIndex: 3, label: '06 Kitchen', pos: [-2.0, 1.45, -1.8] },
    { stopIndex: 4, label: '02 Foyer / Mandir', pos: [-6.1, 1.35, -2.2] },
    { stopIndex: 5, label: "04 Parent's Bed", pos: [-6.8, 1.45, 3.2] },
    { stopIndex: 6, label: '10 Master Bed', pos: [8.8, 1.45, 3.2] },
    { stopIndex: 7, label: '10A Master Bath', pos: [5.8, 1.35, 3.5] },
  ];

  return (
    <group>
      {pins.map((pin) => (
        <Html key={pin.label} position={pin.pos} center distanceFactor={16} zIndexRange={[10, 0]}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelectStop(pin.stopIndex);
            }}
            className="group flex items-center gap-1.5 rounded-full bg-[#151412]/80 hover:bg-[#c9a96e] text-white hover:text-[#141210] px-3 py-1 text-[11px] font-medium tracking-[0.08em] uppercase backdrop-blur-md border border-white/25 shadow-lg transition-all duration-300 cursor-pointer whitespace-nowrap"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#e4c282] group-hover:bg-[#141210] transition-colors" />
            {pin.label}
          </button>
        </Html>
      ))}
    </group>
  );
}

/** Lightweight GPU-friendly 3D falling rain streaks outside the apartment glass (1 draw call) */
function ExteriorRain({ visible }: { visible: boolean }) {
  const linesRef = useRef<THREE.LineSegments | null>(null);

  const { geometry, speeds } = useMemo(() => {
    const count = 480;
    const positions = new Float32Array(count * 2 * 3);
    const dropSpeeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Place rain in a ring outside the apartment glass perimeter (radius 9..20m)
      const angle = Math.random() * Math.PI * 2;
      const radius = 8.8 + Math.random() * 11;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = Math.random() * 12 - 2;
      const len = 0.55 + Math.random() * 0.35;

      const idx = i * 6;
      positions[idx] = x;
      positions[idx + 1] = y;
      positions[idx + 2] = z;
      positions[idx + 3] = x - 0.08;
      positions[idx + 4] = y - len;
      positions[idx + 5] = z + 0.04;

      dropSpeeds[i] = 11 + Math.random() * 6;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { geometry: geom, speeds: dropSpeeds };
  }, []);

  useFrame((_, rawDelta) => {
    if (!visible || !linesRef.current) return;
    const dt = Math.min(rawDelta, 0.05);
    const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const count = speeds.length;

    for (let i = 0; i < count; i++) {
      const dy = speeds[i] * dt;
      const idx = i * 6;
      arr[idx + 1] -= dy;
      arr[idx + 4] -= dy;

      if (arr[idx + 1] < -2.5) {
        const len = 0.55 + (i % 5) * 0.07;
        arr[idx + 1] = 10.5;
        arr[idx + 4] = 10.5 - len;
      }
    }
    posAttr.needsUpdate = true;
  });

  if (!visible) return null;

  return (
    <lineSegments ref={linesRef} geometry={geometry}>
      <lineBasicMaterial color="#c8d8ea" transparent opacity={0.42} depthWrite={false} />
    </lineSegments>
  );
}

/** Exact 1:1 Blender Cycles OptiX Path-Traced GI Residence (ellemento-baked.glb) */
function CyclesBakedApartment({
  timeOfDay,
  isInterior,
  isDuplex,
}: {
  timeOfDay: TimeOfDay;
  isInterior: boolean;
  isDuplex: boolean;
}) {
  const { scene } = useGLTF('/models/ellemento-baked.glb');
  const cloned = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    return clone;
  }, [scene]);

  useEffect(() => {
    const targetEmissive =
      timeOfDay === 'night'
        ? 0.24
        : timeOfDay === 'morning'
          ? 0.54
          : timeOfDay === 'noon'
            ? 0.58
            : 0.50;
    cloned.traverse((child) => {
      if (
        child.name &&
        (child.name.includes('Baked_Ceiling') ||
          child.name.includes('Ceiling_Main_Slab') ||
          child.name.includes('Downlight_') ||
          child.name.includes('Cove_'))
      ) {
        child.visible = isInterior && !isDuplex;
      }
      if (child.name && (child.name.includes('Chandelier_') || child.name.includes('DiningTable') || child.name.includes('table1'))) {
        child.visible = false;
      }
      if ((child as THREE.Mesh).isMesh) {
        const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
        if (mat && mat.name && mat.name.includes('Ellemento_Cycles_Baked')) {
          mat.emissiveIntensity = targetEmissive;
          mat.needsUpdate = true;
        }
      }
    });
  }, [cloned, timeOfDay, isInterior, isDuplex]);

  return <primitive object={cloned} position={[0, 0, 0]} scale={[1, 1, 1]} />;
}

/** Complete 3D Apartment Interior & Architectural Shell — adapts to all 4 Brochure Plan Types */
function ApartmentModel({
  floor,
  mode,
  activeStopIndex,
  timeOfDay,
  weather,
  flooringFinish,
  woodFinish,
  onSelectStop,
  customGlbUrl,
  useCyclesBaked = false,
  onInspectRealRender,
}: {
  floor: ResidenceFloor;
  mode: ViewerMode;
  activeStopIndex: number;
  timeOfDay: TimeOfDay;
  weather: WeatherMode;
  flooringFinish: FlooringFinish;
  woodFinish: WoodFinish;
  onSelectStop: (index: number) => void;
  customGlbUrl?: string | null;
  useCyclesBaked?: boolean;
  onInspectRealRender?: (src: string, title: string) => void;
}) {
  const textures = useMemo(() => getProceduralTextures(), []);
  const rawPhotoMaps = useTexture({
    oakDiff: '/textures/herringbone/diff.jpg',
    oakNor: '/textures/herringbone/nor.jpg',
    oakRough: '/textures/herringbone/rough.jpg',
    plasterDiff: '/textures/plaster/diff.jpg',
    plasterNor: '/textures/plaster/nor.jpg',
    plasterRough: '/textures/plaster/rough.jpg',
  });

  const photoMaps = useMemo(() => {
    const setup = (tex: THREE.Texture, rx: number, ry: number, isColor: boolean) => {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(rx, ry);
      tex.anisotropy = 8;
      if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      return tex;
    };
    return {
      oakDiff: setup(rawPhotoMaps.oakDiff, 6.5, 4.5, true),
      oakNor: setup(rawPhotoMaps.oakNor, 6.5, 4.5, false),
      oakRough: setup(rawPhotoMaps.oakRough, 6.5, 4.5, false),
      plasterDiff: setup(rawPhotoMaps.plasterDiff, 2.5, 1.2, true),
      plasterNor: setup(rawPhotoMaps.plasterNor, 2.5, 1.2, false),
      plasterRough: setup(rawPhotoMaps.plasterRough, 2.5, 1.2, false),
    };
  }, [rawPhotoMaps]);

  const isInterior = mode === 'walkthrough' || mode === 'fpv';
  const isDuplex = floor.isDuplex;
  const isInvertedSkyGarden = floor.planType === 'inverted-duplex';
  const isRegularDuplex = floor.planType === 'regular-duplex';
  const wallH = isDuplex ? 5.6 : floor.ceilingMeters;
  // Lower-level walls meet the y=3.32m Duplex Mezzanine soffit cleanly with zero gap & zero Z-fighting
  const lowerWallH = isDuplex ? 3.28 : floor.ceilingMeters + 0.04;
  // Regular & Inverted Duplexes have the wider 32'-9" double-height balcony (8.8m wide)
  const balconyWidth = isRegularDuplex || isInvertedSkyGarden ? 8.8 : 6.8;
  const balconyCenterX = isRegularDuplex || isInvertedSkyGarden ? 0.2 : 1.0;

  const timePreset = TIME_PRESETS[timeOfDay];
  const weatherMod = WEATHER_MODIFIERS[weather];

  // Blend sky tint with weather mood
  const computedSkyTint = useMemo(() => {
    const base = new THREE.Color(timePreset.skyTint);
    if (weatherMod.skyMixAmount > 0) {
      base.lerp(new THREE.Color(weatherMod.skyMixColor), weatherMod.skyMixAmount);
    }
    return `#${base.getHexString()}`;
  }, [timePreset.skyTint, weatherMod.skyMixColor, weatherMod.skyMixAmount]);

  const sunIntensity =
    timePreset.sunIntensity * weatherMod.sunMultiplier * (isInterior ? 1.0 : 0.85);
  const hemiIntensity =
    timePreset.hemiIntensity * weatherMod.hemiMultiplier * (isInterior ? 1.0 : 1.15);
  const lampIntensity = timePreset.interiorLampIntensity * weatherMod.lampBoost;
  const sunbeamOpacity =
    isInterior && weather === 'clear' && timeOfDay !== 'night'
      ? timeOfDay === 'sunset'
        ? 0.24
        : 0.14
      : 0;

  return (
    <group>
      {/* Atmospheric Fog outside windows in Interior modes */}
      {isInterior && (
        <fog
          attach="fog"
          args={[timePreset.fogColor, weatherMod.fogNear, weatherMod.fogFar]}
        />
      )}

      {/* Altitude-Accurate City & Park Panorama (shifts from treetops at L08 to sky vista at L26) */}
      <SunsetSkylinePanorama
        visible={isInterior}
        tint={computedSkyTint}
        offsetY={floor.panoramaOffsetY}
      />

      {/* Volumetric Sunbeams streaming through the floor-to-ceiling glass */}
      <VolumetricSunbeams
        visible={sunbeamOpacity > 0}
        color={timePreset.sunColor}
        opacity={sunbeamOpacity}
      />

      {/* 3D Rain streaks outside the glass when Rain weather is active */}
      <ExteriorRain visible={isInterior && weatherMod.showRain} />

      {/* Dynamic Time-of-Day & Weather Lighting */}
      <hemisphereLight
        args={[timePreset.hemiSky, timePreset.hemiGround, hemiIntensity]}
      />
      <directionalLight
        position={timePreset.sunPos}
        intensity={sunIntensity}
        color={timePreset.sunColor}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-bias={-0.0003}
        shadow-normalBias={0.025}
        shadow-radius={4}
      />
      <directionalLight
        position={[12, 9, -10]}
        intensity={timeOfDay === 'night' ? 0.22 : 0.42}
        color="#c4daf5"
      />

      {/* Warm Interior Indirect Bounce Lights across Salon + Both Bedroom Wings (bright, airy, zero lag) */}
      <pointLight
        position={[0.0, 2.75, 3.2]}
        intensity={lampIntensity * 1.1}
        distance={16}
        decay={1.8}
        color="#fff0dc"
      />
      <pointLight
        position={[-6.8, 2.7, 3.0]}
        intensity={lampIntensity * 0.95}
        distance={12}
        decay={1.8}
        color="#fff1df"
      />
      <pointLight
        position={[8.2, 2.7, 2.8]}
        intensity={lampIntensity * 0.95}
        distance={12}
        decay={1.8}
        color="#fff1df"
      />
      <pointLight
        position={[-1.8, 2.65, -2.5]}
        intensity={lampIntensity * 0.85}
        distance={12}
        decay={1.8}
        color="#ffefd8"
      />

      {/* Real 1K Poly Haven Sunset HDRI for balanced PBR reflections without overexposing whites */}
      <Environment
        files="/hdri/sunset_1k.hdr"
        environmentIntensity={
          timeOfDay === 'night' ? 0.2 : weather === 'rain' ? 0.42 : weather === 'overcast' ? 0.55 : 0.76
        }
      />

      {/* Render priority: 1) User-uploaded GLB, 2) Blender Cycles OptiX-baked GI GLB, 3) Live Interactive PBR */}
      {customGlbUrl ? (
        <CustomGlbApartment url={customGlbUrl} />
      ) : useCyclesBaked ? (
        <>
          <CyclesBakedApartment timeOfDay={timeOfDay} isInterior={isInterior} isDuplex={isDuplex} />
          {/* Floor-to-ceiling lakefront & east-wing architectural glazing */}
          <group>
            <GlassCurtainWall start={[-8.8, 5.6]} end={[-4.8, 5.6]} height={wallH} mullions={2} showGlass={isInterior} />
            <GlassCurtainWall start={[-4.8, 5.6]} end={[-2.6, 5.6]} height={wallH} mullions={2} showGlass={isInterior} />
            <GlassCurtainWall start={[4.8, 5.6]} end={[10.8, 5.6]} height={wallH} mullions={3} showGlass={isInterior} />
            <GlassCurtainWall start={[10.8, -5.6]} end={[10.8, 5.6]} height={wallH} mullions={6} showGlass={isInterior} />
          </group>
          {/* Balcony glass railing + Duplex double-height ceiling slab when Cycles GI is ON */}
          <mesh position={[balconyCenterX, 0.56, 8.05]}>
            <boxGeometry args={[balconyWidth, 1.08, 0.03]} />
            <meshStandardMaterial color="#d9e5ed" transparent opacity={0.24} roughness={0.08} />
          </mesh>
          {isInterior && isDuplex && (
            <mesh position={[0, wallH + 0.04, 0]} receiveShadow>
              <boxGeometry args={[21.8, 0.12, 11.4]} />
              <meshStandardMaterial color="#f4f0e8" roughness={0.88} />
            </mesh>
          )}
          {/* 5BE2HK + WFH Double-Height Duplex Upper Mezzanine */}
          {isDuplex && (
            <DuplexUpperLevel
              textures={textures}
              woodFinish={woodFinish}
              isInterior={isInterior}
            />
          )}
        </>
      ) : (
        <>
          {/* Architectural Base Slab & Balanced Raamah Ellemento Floorplate (21.6m × 11.2m + 5A Big Balcony) */}
          <group>
            <mesh position={[0, -0.14, 0]} receiveShadow castShadow>
              <boxGeometry args={[21.8, 0.28, 11.4]} />
              <meshStandardMaterial color="#e7e3dc" roughness={0.85} />
            </mesh>
            <mesh position={[balconyCenterX, -0.14, 6.85]} receiveShadow castShadow>
              <boxGeometry args={[balconyWidth + 0.2, 0.28, 2.55]} />
              <meshStandardMaterial color="#e7e3dc" roughness={0.85} />
            </mesh>

            {isInvertedSkyGarden && (
              <group position={[-6.8, 0, 6.85]}>
                <mesh position={[0, -0.14, 0]} receiveShadow castShadow>
                  <boxGeometry args={[4.2, 0.28, 2.55]} />
                  <meshStandardMaterial color="#e7e3dc" roughness={0.85} />
                </mesh>
                <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                  <planeGeometry args={[4.0, 2.35]} />
                  <meshStandardMaterial color="#4a6b39" roughness={0.95} />
                </mesh>
                {[-1.0, 1.0].map((tx, i) => (
                  <group key={i} position={[tx, 0, 0.15]}>
                    <mesh position={[0, 1.3, 0]} castShadow>
                      <cylinderGeometry args={[0.06, 0.1, 2.6, 8]} />
                      <meshStandardMaterial color="#594331" roughness={0.88} />
                    </mesh>
                    <mesh position={[0, 2.95, 0]} castShadow>
                      <dodecahedronGeometry args={[0.96, 1]} />
                      <meshStandardMaterial color={i === 0 ? '#3f5f32' : '#4d703b'} roughness={0.84} />
                    </mesh>
                  </group>
                ))}
              </group>
            )}

            <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[21.6, 11.2]} />
              {flooringFinish === 'herringbone' ? (
                <meshStandardMaterial
                  map={photoMaps.oakDiff}
                  normalMap={photoMaps.oakNor}
                  normalScale={new THREE.Vector2(0.55, 0.55)}
                  roughnessMap={photoMaps.oakRough}
                  roughness={0.8}
                  metalness={0.05}
                  envMapIntensity={1.1}
                />
              ) : flooringFinish === 'sand-marble' ? (
                <meshStandardMaterial
                  map={textures.calacattaAlbedo}
                  roughnessMap={textures.calacattaRoughness}
                  roughness={0.32}
                  metalness={0.06}
                  envMapIntensity={1.2}
                />
              ) : (
                <meshStandardMaterial
                  map={textures.ivoryMarbleAlbedo}
                  roughnessMap={textures.ivoryMarbleRoughness}
                  roughness={0.42}
                  metalness={0.05}
                  envMapIntensity={1.1}
                />
              )}
            </mesh>

            <mesh position={[balconyCenterX, -0.012, 6.85]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[balconyWidth, 2.45]} />
              <meshStandardMaterial color="#9e9991" roughness={0.78} metalness={0.04} />
            </mesh>

            <mesh position={[balconyCenterX, 0.56, 8.05]}>
              <boxGeometry args={[balconyWidth, 1.08, 0.03]} />
              <meshStandardMaterial color="#d9e5ed" transparent opacity={0.22} roughness={0.08} metalness={0.2} />
            </mesh>
            <mesh position={[balconyCenterX, 1.11, 8.05]}>
              <boxGeometry args={[balconyWidth + 0.04, 0.04, 0.06]} />
              <meshStandardMaterial color="#2c2d30" metalness={0.72} roughness={0.3} />
            </mesh>
            <mesh position={[balconyCenterX - balconyWidth / 2, 0.56, 6.85]}>
              <boxGeometry args={[0.03, 1.08, 2.42]} />
              <meshStandardMaterial color="#d9e5ed" transparent opacity={0.22} roughness={0.08} />
            </mesh>
            <mesh position={[balconyCenterX + balconyWidth / 2, 0.56, 6.85]}>
              <boxGeometry args={[0.03, 1.08, 2.42]} />
              <meshStandardMaterial color="#d9e5ed" transparent opacity={0.22} roughness={0.08} />
            </mesh>
          </group>

          {isInterior && (
            <group>
              <mesh position={[0, wallH + 0.04, 0]} receiveShadow>
                <boxGeometry args={[21.8, 0.1, 11.4]} />
                <meshStandardMaterial color="#f4f0e8" map={photoMaps.plasterDiff} roughness={0.88} />
              </mesh>

              <mesh position={[balconyCenterX, Math.min(wallH, 3.45) + 0.04, 6.85]} receiveShadow>
                <boxGeometry args={[balconyWidth + 0.2, 0.14, 2.55]} />
                <meshStandardMaterial
                  map={textures.walnutFlutedAlbedo}
                  bumpMap={textures.walnutFlutedBump}
                  bumpScale={0.02}
                  roughness={0.55}
                />
              </mesh>

              <mesh position={[-4.65, wallH - 0.02, 3.1]}>
                <boxGeometry args={[0.06, 0.025, 4.6]} />
                <meshStandardMaterial
                  color="#fff4dd"
                  emissive="#ffd28a"
                  emissiveIntensity={timeOfDay === 'night' ? 2.4 : 1.1}
                />
              </mesh>
              <mesh position={[0.0, wallH - 0.02, 5.42]}>
                <boxGeometry args={[9.2, 0.025, 0.06]} />
                <meshStandardMaterial
                  color="#fff4dd"
                  emissive="#ffd28a"
                  emissiveIntensity={timeOfDay === 'night' ? 2.2 : 0.9}
                />
              </mesh>

              {[
                [-6.8, 3.0],
                [-2.4, 3.0],
                [2.0, 3.0],
                [-2.0, -1.9],
                [-6.1, -2.2],
                [2.8, -3.3],
                [8.8, 3.1],
                [5.8, 3.4],
                [8.8, -3.1],
              ].map(([lx, lz], i) => (
                <group key={i} position={[lx, wallH - 0.008, lz]}>
                  <mesh>
                    <cylinderGeometry args={[0.068, 0.068, 0.02, 16]} />
                    <meshStandardMaterial color="#23201e" roughness={0.5} />
                  </mesh>
                  <mesh position={[0, -0.006, 0]}>
                    <cylinderGeometry args={[0.045, 0.045, 0.015, 14]} />
                    <meshStandardMaterial
                      color="#fff5e0"
                      emissive="#ffd594"
                      emissiveIntensity={timeOfDay === 'night' ? 2.6 : timeOfDay === 'sunset' ? 1.4 : 0.45}
                    />
                  </mesh>
                </group>
              ))}
            </group>
          )}

          {/* ===================== BALANCED BROCHURE PAGE 24 WALLS (21.6m × 11.2m) ===================== */}
          <group>
            <ArchWall position={[0, lowerWallH / 2, -5.6]} size={[21.8, lowerWallH, 0.2]} textures={textures} photoMaps={photoMaps} />
            <ArchWall position={[-10.8, lowerWallH / 2, 0]} size={[0.2, lowerWallH, 11.2]} textures={textures} photoMaps={photoMaps} />

            {/* LEFT WING (04 Parent's Bed: balanced 4.0m × 5.2m suite!) */}
            <ArchWall position={[-4.8, lowerWallH / 2, 3.65]} size={[0.18, lowerWallH, 3.9]} textures={textures} photoMaps={photoMaps} />
            <ArchWall position={[-7.8, lowerWallH / 2, 0.4]} size={[6.0, lowerWallH, 0.18]} textures={textures} photoMaps={photoMaps} />
            <ArchWall position={[-8.8, lowerWallH / 2, 3.8]} size={[0.16, lowerWallH, 3.6]} travertine textures={textures} photoMaps={photoMaps} />
            <ArchWall position={[-7.4, lowerWallH / 2, -4.0]} size={[0.16, lowerWallH, 3.2]} textures={textures} photoMaps={photoMaps} />
            <ArchWall position={[-7.4, lowerWallH / 2, -0.3]} size={[0.16, lowerWallH, 1.4]} textures={textures} photoMaps={photoMaps} />
            <ArchWall position={[-4.8, lowerWallH / 2, -3.5]} size={[0.18, lowerWallH, 4.2]} textures={textures} photoMaps={photoMaps} />

            {/* CENTER CORE */}
            <ArchWall position={[-2.95, lowerWallH / 2, 0.4]} size={[3.7, lowerWallH, 0.18]} textures={textures} photoMaps={photoMaps} />
            <ArchWall position={[-3.35, lowerWallH / 2, -3.8]} size={[2.9, lowerWallH, 0.16]} textures={textures} photoMaps={photoMaps} />
            <ArchWall position={[0.1, lowerWallH / 2, -3.8]} size={[1.4, lowerWallH, 0.16]} textures={textures} photoMaps={photoMaps} />
            <ArchWall position={[0.8, lowerWallH / 2, -3.3]} size={[0.18, lowerWallH, 4.6]} textures={textures} photoMaps={photoMaps} />
            <ArchWall position={[2.7, lowerWallH / 2, -1.0]} size={[1.2, lowerWallH, 0.18]} textures={textures} photoMaps={photoMaps} />
            <ArchWall position={[4.8, lowerWallH / 2, -3.3]} size={[0.18, lowerWallH, 4.6]} travertine textures={textures} photoMaps={photoMaps} />

            {/* RIGHT WING (10 Master Bed & 11 Kid's Bed: balanced 4.0m × 5.0m suites!) */}
            <ArchWall position={[4.8, lowerWallH / 2, 3.4]} size={[0.18, lowerWallH, 4.4]} travertine textures={textures} photoMaps={photoMaps} />
            <ArchWall position={[6.8, lowerWallH / 2, 3.85]} size={[0.18, lowerWallH, 3.5]} travertine textures={textures} photoMaps={photoMaps} />
            <ArchWall position={[5.8, lowerWallH / 2, 1.2]} size={[2.0, lowerWallH, 0.18]} travertine textures={textures} photoMaps={photoMaps} />
            <ArchWall position={[9.5, lowerWallH / 2, 0.6]} size={[2.6, lowerWallH, 0.18]} textures={textures} photoMaps={photoMaps} />
            <ArchWall position={[9.5, lowerWallH / 2, -0.6]} size={[2.6, lowerWallH, 0.18]} textures={textures} photoMaps={photoMaps} />
            <ArchWall position={[6.8, lowerWallH / 2, -4.0]} size={[0.16, lowerWallH, 3.2]} travertine textures={textures} photoMaps={photoMaps} />
          </group>

          {/* ===================== LAKEFRONT & EAST WING FLOOR-TO-CEILING GLASS ===================== */}
          <group>
            <GlassCurtainWall start={[-8.8, 5.6]} end={[-4.8, 5.6]} height={wallH} mullions={2} showGlass={isInterior} />
            <GlassCurtainWall start={[-4.8, 5.6]} end={[-2.6, 5.6]} height={wallH} mullions={2} showGlass={isInterior} />
            <GlassCurtainWall start={[4.8, 5.6]} end={[10.8, 5.6]} height={wallH} mullions={3} showGlass={isInterior} />
            <GlassCurtainWall start={[10.8, -5.6]} end={[10.8, 5.6]} height={wallH} mullions={6} showGlass={isInterior} />
          </group>

          {/* ===================== CURATED ELLEMENTO FURNISHINGS ===================== */}
          <ApartmentFurniture
            textures={textures}
            isDuplex={isDuplex}
            ceilingHeight={wallH}
            woodFinish={woodFinish}
          />

          {/* ===================== 5BE2HK + WFH DOUBLE-HEIGHT DUPLEX UPPER LEVEL ===================== */}
          {isDuplex && (
            <DuplexUpperLevel
              textures={textures}
              woodFinish={woodFinish}
              isInterior={isInterior}
            />
          )}

          {/* Sleek Compact 3D "4K Render" Hotspots in Walkthrough Mode (only in Living / Dining / Balcony so they never bleed into Bedrooms!) */}
          {mode === 'walkthrough' && activeStopIndex <= 2 && onInspectRealRender && (
            <group>
              {[
                {
                  pos: [-2.8, 1.9, 3.5] as [number, number, number],
                  src: isDuplex ? '/ellemento/duplex-penthouse.jpg' : '/ellemento/lounge-lakeview.jpg',
                  title: isDuplex ? 'Double-Height Duplex Salon' : 'Formal Living · Real 4K Render',
                },
                {
                  pos: [2.2, 1.9, 3.6] as [number, number, number],
                  src:
                    floor.planType === 'combined'
                      ? '/ellemento/panoramic-salon.jpg'
                      : isDuplex
                        ? '/ellemento/duplex-penthouse.jpg'
                        : '/ellemento/living-dining.jpg',
                  title:
                    floor.planType === 'combined'
                      ? '6,180 SQFT Grand Dual Salon'
                      : 'Family Dining · Real 4K Render',
                },
                {
                  pos: [0.8, 1.7, 6.85] as [number, number, number],
                  src: '/ellemento/balcony-sunset.jpg',
                  title: '5A Sky Balcony · Sunset Render',
                },
              ].map((h) => (
                <Html key={h.title} position={h.pos} center zIndexRange={[8, 0]}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onInspectRealRender(h.src, h.title);
                    }}
                    className="group flex items-center gap-1.5 rounded-full bg-[#141210]/78 hover:bg-[#e3c07d] text-white hover:text-[#141210] px-3 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase backdrop-blur-md border border-[#e3c07d]/60 shadow-xl transition-all cursor-pointer whitespace-nowrap"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#e3c07d] group-hover:bg-[#141210]" />
                    4K Render
                  </button>
                </Html>
              ))}
            </group>
          )}
        </>
      )}

      {/* Dollhouse Studio Floor Shadow (baked once via frames={1} for 0ms per-frame cost!) */}
      {!isInterior && (
        <ContactShadows
          position={[0, -0.29, 0]}
          frames={1}
          resolution={512}
          opacity={0.34}
          scale={28}
          blur={2.2}
          far={8}
          color="#3a332a"
        />
      )}
      <DollhouseHotspots visible={!isInterior} onSelectStop={onSelectStop} />
    </group>
  );
}

/** Crisp architectural loading overlay while 3D residence GLB & HDRI download */
function SceneLoadingOverlay() {
  const { active, progress } = useProgress();
  if (!active && progress >= 100) return null;
  const pct = Math.min(100, Math.max(5, Math.round(progress)));
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-[#efece6]/88 backdrop-blur-sm transition-opacity">
      <div className="flex flex-col items-center gap-3 px-6 py-5 rounded-2xl bg-white/85 border border-[#d6c9b4]/60 shadow-xl">
        <span className="text-[10px] font-semibold tracking-[0.26em] uppercase text-[#a47c3e]">
          Raamah Ellemento · 3D Residence
        </span>
        <div className="w-52 h-1.5 rounded-full bg-[#e3ddd2] overflow-hidden">
          <div
            className="h-full bg-[#1d1915] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#5b5246]">
          Loading 3D Architecture · {pct}%
        </span>
      </div>
    </div>
  );
}

export const ApartmentScene: React.FC<ApartmentSceneProps> = React.memo(
  ({
    floor,
    mode,
    timeOfDay,
    weather,
    flooringFinish,
    woodFinish,
    activeStopIndex,
    duplexLevel = 'lower',
    onDuplexLevelChange,
    onSelectStop,
    onCameraUpdate,
    onPointerLockChange,
    fpvTeleportTarget,
    customGlbUrl,
    useCyclesBaked = false,
    onInspectRealRender,
  }) => {
    const floorStops = getStopsForFloor(floor);
    const activeStop = floorStops[activeStopIndex] ?? floorStops[0];
    const isInterior = mode === 'walkthrough' || mode === 'fpv';
    const timePreset = TIME_PRESETS[timeOfDay];

    return (
      <div className={`w-full h-full relative ${mode === 'fpv' ? 'cursor-grab active:cursor-grabbing' : ''}`}>
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{
            position: DOLLHOUSE_CAMERA.position,
            fov: mode === 'fpv' ? 54 : 40,
            near: 0.1,
            far: 120,
          }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: timePreset.exposure,
          }}
        >
          <color
            attach="background"
            args={[isInterior ? timePreset.bgInterior : timeOfDay === 'night' ? '#1c202a' : '#efece6']}
          />
          <React.Suspense fallback={null}>
            <ApartmentModel
              floor={floor}
              mode={mode}
              activeStopIndex={activeStopIndex}
              timeOfDay={timeOfDay}
              weather={weather}
              flooringFinish={flooringFinish}
              woodFinish={woodFinish}
              onSelectStop={onSelectStop}
              customGlbUrl={customGlbUrl}
              useCyclesBaked={useCyclesBaked}
              onInspectRealRender={onInspectRealRender}
            />
            <CameraRig
              mode={mode}
              activeStop={activeStop}
              isDuplex={floor.isDuplex}
              duplexLevel={duplexLevel}
              onDuplexLevelChange={onDuplexLevelChange}
              onCameraUpdate={onCameraUpdate}
              onPointerLockChange={onPointerLockChange}
              fpvTeleportTarget={fpvTeleportTarget}
            />
          </React.Suspense>
        </Canvas>
        <SceneLoadingOverlay />
      </div>
    );
  }
);

