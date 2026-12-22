import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Html,
  OrbitControls,
  useProgress,
  useTexture,
} from '@react-three/drei';
import {
  Bloom,
  EffectComposer,
  N8AO,
  ToneMapping,
  Vignette,
} from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  DOLLHOUSE_CAMERA,
  getStopsForFloor,
  ResidenceFloor,
  TourStop,
  TOWER_CAMERA,
} from '../data/residences';
import {
  TIME_PRESETS,
  TimeOfDay,
  WEATHER_MODIFIERS,
  WeatherMode,
} from '../data/atmosphere';
import { FlooringFinish, WoodFinish } from '../data/finishesAndUnits';
import { getProceduralTextures } from './textures';
import { EllementoTower3D } from './EllementoTower3D';
import { Residence4BHK } from './Residence4BHK';
import { Residence5BHKDuplex } from './Residence5BHKDuplex';
import { EllementoGlbResidence } from './EllementoGlbResidence';
import {
  collidesLower,
  collidesUpper,
  DUPLEX_UPPER_Y,
  EYE_HEIGHT,
} from './houseColliders';

export type ViewerMode = 'tower' | 'dollhouse' | 'walkthrough' | 'fpv';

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
  onSelectFloor?: (floor: ResidenceFloor) => void;
  onEnterFromTower?: (floor: ResidenceFloor) => void;
  onSelectStop: (index: number) => void;
  onCameraUpdate?: (x: number, z: number, angleDeg: number) => void;
  onPointerLockChange?: (locked: boolean) => void;
  fpvTeleportTarget?: { pos: [number, number, number]; target: [number, number, number]; seq: number } | null;
  mobileMoveRef?: React.MutableRefObject<{ forward: number; right: number }>;
  onInspectRealRender?: (src: string, title: string) => void;
}

/** Smooth Camera Rig handling 3D Exterior Tower Orbit, Dollhouse Cutaway, Guided Walkthrough & Climbable FPV */
function CameraRig({
  mode,
  activeStop,
  isDuplex,
  isInverted,
  duplexLevel = 'lower',
  onDuplexLevelChange,
  onCameraUpdate,
  onPointerLockChange,
  fpvTeleportTarget,
  mobileMoveRef,
}: {
  mode: ViewerMode;
  activeStop: TourStop;
  isDuplex: boolean;
  isInverted: boolean;
  duplexLevel?: 'lower' | 'upper';
  onDuplexLevelChange?: (lvl: 'lower' | 'upper') => void;
  onCameraUpdate?: (x: number, z: number, angleDeg: number) => void;
  onPointerLockChange?: (locked: boolean) => void;
  fpvTeleportTarget?: { pos: [number, number, number]; target: [number, number, number]; seq: number } | null;
  mobileMoveRef?: React.MutableRefObject<{ forward: number; right: number }>;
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

  useEffect(() => {
    const dom = gl.domElement;

    const onMouseMove = (e: MouseEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
      if (mode !== 'fpv') return;

      if (document.pointerLockElement === dom) {
        yawRef.current -= e.movementX * 0.0022;
        pitchRef.current = THREE.MathUtils.clamp(pitchRef.current - e.movementY * 0.0022, -1.15, 1.15);
      } else if (isDraggingLook.current) {
        const dx = e.clientX - lastMouse.current.x;
        const dy = e.clientY - lastMouse.current.y;
        lastMouse.current = { x: e.clientX, y: e.clientY };
        yawRef.current -= dx * 0.0045;
        pitchRef.current = THREE.MathUtils.clamp(pitchRef.current - dy * 0.0045, -1.15, 1.15);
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
    const onLockChange = () => onPointerLockChange?.(document.pointerLockElement === dom);
    const onKeyDown = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };

    // Single-finger touch drag-to-look on mobile/tablet in Free Walk
    let activeTouchId: number | null = null;
    const onTouchStart = (e: TouchEvent) => {
      if (mode !== 'fpv' || e.touches.length !== 1) return;
      const t = e.touches[0];
      activeTouchId = t.identifier;
      lastMouse.current = { x: t.clientX, y: t.clientY };
    };
    const onTouchMove = (e: TouchEvent) => {
      if (mode !== 'fpv' || activeTouchId === null) return;
      for (let i = 0; i < e.touches.length; i++) {
        const t = e.touches[i];
        if (t.identifier === activeTouchId) {
          const dx = t.clientX - lastMouse.current.x;
          const dy = t.clientY - lastMouse.current.y;
          lastMouse.current = { x: t.clientX, y: t.clientY };
          yawRef.current -= dx * 0.0055;
          pitchRef.current = THREE.MathUtils.clamp(pitchRef.current - dy * 0.005, -1.1, 1.1);
          break;
        }
      }
    };
    const onTouchEnd = () => {
      activeTouchId = null;
    };

    window.addEventListener('mousemove', onMouseMove);
    dom.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    dom.addEventListener('dblclick', onDoubleClick);
    document.addEventListener('pointerlockchange', onLockChange);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    dom.addEventListener('touchstart', onTouchStart, { passive: true });
    dom.addEventListener('touchmove', onTouchMove, { passive: true });
    dom.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      dom.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      dom.removeEventListener('dblclick', onDoubleClick);
      document.removeEventListener('pointerlockchange', onLockChange);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      dom.removeEventListener('touchstart', onTouchStart);
      dom.removeEventListener('touchmove', onTouchMove);
      dom.removeEventListener('touchend', onTouchEnd);
    };
  }, [gl.domElement, mode, onPointerLockChange]);

  // Mode transitions
  useEffect(() => {
    if (mode !== 'fpv' && document.pointerLockElement === gl.domElement) {
      document.exitPointerLock?.();
    }

    if (mode === 'tower') {
      desiredPos.current.set(...TOWER_CAMERA.position);
      desiredTarget.current.set(...TOWER_CAMERA.target);
      isTransitioning.current = true;
    } else if (mode === 'dollhouse') {
      desiredPos.current.set(...DOLLHOUSE_CAMERA.position);
      desiredTarget.current.set(...DOLLHOUSE_CAMERA.target);
      isTransitioning.current = true;
    } else if (mode === 'walkthrough') {
      desiredPos.current.set(...activeStop.cameraPos);
      desiredTarget.current.set(...activeStop.cameraTarget);
      isTransitioning.current = true;
    } else if (mode === 'fpv') {
      const safeX = isDuplex ? 0.15 : -0.65;
      const safeZ = 1.65;
      if (prevModeRef.current === 'dollhouse' || prevModeRef.current === 'tower') {
        floorHeightRef.current = 0;
        const spawn = new THREE.Vector3(safeX, EYE_HEIGHT, safeZ);
        const look = new THREE.Vector3(isDuplex ? 1.5 : 0.75, 1.4, 4.1);
        camera.position.copy(spawn);
        syncEulerFromLookAt(spawn, look);
      } else {
        const isUp = isDuplex && camera.position.y > 2.8;
        floorHeightRef.current = isUp ? DUPLEX_UPPER_Y : 0;
        let x = THREE.MathUtils.clamp(camera.position.x, -9.2, 9.2);
        let z = THREE.MathUtils.clamp(camera.position.z, -4.8, isUp ? 0.0 : 7.3);
        if (!isUp && collidesLower(x, z, isDuplex, isInverted)) {
          x = safeX;
          z = safeZ;
        } else if (isUp && collidesUpper(x, z)) {
          x = -1.4;
          z = -0.35;
        }
        camera.position.set(x, floorHeightRef.current + EYE_HEIGHT, z);
        syncEulerFromLookAt(
          camera.position,
          new THREE.Vector3(activeStop.cameraTarget[0], floorHeightRef.current + 1.35, activeStop.cameraTarget[2])
        );
      }
      isTransitioning.current = false;
    }
    prevModeRef.current = mode;
  }, [mode, activeStop, isDuplex, isInverted, camera, gl.domElement]);

  // HUD Lower <-> Upper Mezzanine switcher on Duplex floors
  useEffect(() => {
    if (duplexLevel === autoLevelSyncRef.current) return;
    autoLevelSyncRef.current = duplexLevel;
    if (mode !== 'fpv') return;
    if (duplexLevel === 'upper') {
      floorHeightRef.current = DUPLEX_UPPER_Y;
      const p = new THREE.Vector3(-1.4, DUPLEX_UPPER_Y + EYE_HEIGHT, -0.35);
      const t = new THREE.Vector3(1.2, 3.65, 3.0);
      camera.position.copy(p);
      syncEulerFromLookAt(p, t);
    } else if (camera.position.y > 2.4) {
      floorHeightRef.current = 0;
      const p = new THREE.Vector3(0.15, EYE_HEIGHT, 1.65);
      const t = new THREE.Vector3(1.5, 1.45, 4.1);
      camera.position.copy(p);
      syncEulerFromLookAt(p, t);
    }
  }, [duplexLevel, mode, camera]);

  // Teleport in FPV from Minimap click
  useEffect(() => {
    if (mode === 'fpv' && fpvTeleportTarget) {
      const targetFloor = isDuplex && fpvTeleportTarget.pos[1] > 3.0 ? DUPLEX_UPPER_Y : 0;
      floorHeightRef.current = targetFloor;
      autoLevelSyncRef.current = targetFloor > 2.0 ? 'upper' : 'lower';
      const p = new THREE.Vector3(fpvTeleportTarget.pos[0], targetFloor + EYE_HEIGHT, fpvTeleportTarget.pos[2]);
      const t = new THREE.Vector3(...fpvTeleportTarget.target);
      camera.position.copy(p);
      syncEulerFromLookAt(p, t);
    }
  }, [fpvTeleportTarget, mode, isDuplex, camera]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const lerpSpeed = mode === 'walkthrough' ? 3.4 : 4.2;
    const alpha = 1 - Math.exp(-lerpSpeed * dt);

    const persp = camera as THREE.PerspectiveCamera;
    const targetFov = mode === 'tower' ? 42 : mode === 'dollhouse' ? 44 : mode === 'fpv' ? 74 : 70;
    if (Math.abs(persp.fov - targetFov) > 0.08) {
      persp.fov = THREE.MathUtils.lerp(persp.fov, targetFov, 1 - Math.exp(-5 * dt));
      persp.updateProjectionMatrix();
    }

    if (mode === 'fpv') {
      camera.rotation.order = 'YXZ';
      camera.rotation.y = yawRef.current;
      camera.rotation.x = pitchRef.current;
      camera.rotation.z = 0;

      const forward = new THREE.Vector3(-Math.sin(yawRef.current), 0, -Math.cos(yawRef.current));
      const right = new THREE.Vector3(Math.cos(yawRef.current), 0, -Math.sin(yawRef.current));
      const move = new THREE.Vector3();
      if (keys.current['KeyW'] || keys.current['ArrowUp']) move.add(forward);
      if (keys.current['KeyS'] || keys.current['ArrowDown']) move.sub(forward);
      if (keys.current['KeyD'] || keys.current['ArrowRight']) move.add(right);
      if (keys.current['KeyA'] || keys.current['ArrowLeft']) move.sub(right);
      if (mobileMoveRef?.current) {
        if (mobileMoveRef.current.forward !== 0) move.addScaledVector(forward, mobileMoveRef.current.forward);
        if (mobileMoveRef.current.right !== 0) move.addScaledVector(right, mobileMoveRef.current.right);
      }

      const isMoving = move.lengthSq() > 0.0001;
      const curX = camera.position.x;
      const curZ = camera.position.z;

      // Brochure Page 25 Rear Core Staircase: x: 3.2..4.65, z: -0.65 (y=0) -> -4.55 (y=3.35)
      const onUpperDeck = isDuplex && floorHeightRef.current >= 2.85;
      const onMidStairs = isDuplex && floorHeightRef.current > 0.25 && floorHeightRef.current < 2.85;

      if (isMoving) {
        move.normalize();
        const speed = keys.current['ShiftLeft'] || keys.current['ShiftRight'] ? 4.2 : 2.4;
        const nextX = curX + move.x * speed * dt;
        const nextZ = curZ + move.z * speed * dt;

        if (onMidStairs) {
          camera.position.x = THREE.MathUtils.clamp(nextX, 3.45, 4.42);
          camera.position.z = THREE.MathUtils.clamp(nextZ, -5.1, -0.35);
        } else if (onUpperDeck) {
          const steppingDownRear = curZ <= -4.45 && nextX >= 3.35 && nextX <= 4.55 && nextZ > -4.55;
          if (steppingDownRear) {
            camera.position.x = THREE.MathUtils.clamp(nextX, 3.45, 4.42);
            camera.position.z = nextZ;
          } else {
            if (!collidesUpper(nextX, curZ)) camera.position.x = nextX;
            if (!collidesUpper(camera.position.x, nextZ)) camera.position.z = nextZ;
          }
        } else {
          const enteringStairsBottom =
            isDuplex && nextX >= 3.35 && nextX <= 4.55 && nextZ <= -0.55 && nextZ >= -4.65;
          if (enteringStairsBottom || !collidesLower(nextX, curZ, isDuplex, isInverted)) {
            camera.position.x = nextX;
          }
          if (enteringStairsBottom || !collidesLower(camera.position.x, nextZ, isDuplex, isInverted)) {
            camera.position.z = nextZ;
          }
        }
      }

      const finalX = camera.position.x;
      const finalZ = camera.position.z;
      const inStairShaft = isDuplex && finalX >= 3.25 && finalX <= 4.6 && finalZ <= -0.65 && finalZ >= -4.55;
      let targetFloorY = floorHeightRef.current;
      if (inStairShaft) {
        const stairT = THREE.MathUtils.clamp((-0.65 - finalZ) / 3.9, 0, 1);
        targetFloorY = stairT * DUPLEX_UPPER_Y;
      } else if (isDuplex && floorHeightRef.current >= 2.2) {
        targetFloorY = DUPLEX_UPPER_Y;
      } else {
        targetFloorY = 0;
      }
      floorHeightRef.current = THREE.MathUtils.lerp(floorHeightRef.current, targetFloorY, 1 - Math.exp(-14 * dt));

      if (isDuplex && onDuplexLevelChange) {
        const detected: 'lower' | 'upper' = floorHeightRef.current > 1.85 ? 'upper' : 'lower';
        if (detected !== autoLevelSyncRef.current) {
          autoLevelSyncRef.current = detected;
          onDuplexLevelChange(detected);
        }
      }

      const desiredEyeY = floorHeightRef.current + EYE_HEIGHT;
      if (isMoving) {
        bobPhase.current += dt * (keys.current['ShiftLeft'] ? 11.2 : 8.2);
        camera.position.y = desiredEyeY + Math.sin(bobPhase.current) * 0.02;
      } else {
        camera.position.y = THREE.MathUtils.lerp(camera.position.y, desiredEyeY, 1 - Math.exp(-10 * dt));
      }
    } else if (mode === 'walkthrough') {
      const parallaxTarget = desiredTarget.current.clone();
      parallaxTarget.x += pointer.current.x * 0.25;
      parallaxTarget.y -= pointer.current.y * 0.14;
      camera.position.lerp(desiredPos.current, alpha);
      currentTarget.current.lerp(parallaxTarget, alpha);
      camera.lookAt(currentTarget.current);
      if (controlsRef.current) controlsRef.current.target.copy(currentTarget.current);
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

    if (onCameraUpdate && mode !== 'tower') {
      const dir = new THREE.Vector3();
      camera.getWorldDirection(dir);
      const angleDeg = (Math.atan2(dir.z, dir.x) * 180) / Math.PI;
      onCameraUpdate(camera.position.x, camera.position.z, angleDeg);
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={mode === 'dollhouse' || mode === 'tower'}
      enableDamping
      dampingFactor={0.07}
      minDistance={mode === 'tower' ? 12 : 8.5}
      maxDistance={mode === 'tower' ? 46 : 29}
      maxPolarAngle={mode === 'tower' ? Math.PI / 2.08 : Math.PI / 2.22}
      minPolarAngle={0.22}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}

/** Horizon Panorama with sealed zenith cap (shifts vertically by floor height!) */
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

  useFrame((_, rawDelta) => {
    if (!groupRef.current) return;
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      offsetY,
      1 - Math.exp(-3.5 * Math.min(rawDelta, 0.05))
    );
  });

  if (!visible) return null;

  return (
    <group ref={groupRef} position={[0, offsetY, 0]} rotation={[0, Math.PI * 0.35, 0]}>
      <mesh>
        <cylinderGeometry args={[38, 38, 44, 48, 1, true]} />
        <meshBasicMaterial map={skyTex} color={tint} side={THREE.BackSide} toneMapped={false} />
      </mesh>
      <mesh position={[0, 21.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[38.5, 48]} />
        <meshBasicMaterial color={tint} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** GPU-friendly falling 3D exterior rain streaks */
function ExteriorRain({ visible }: { visible: boolean }) {
  const linesRef = useRef<THREE.LineSegments | null>(null);
  const { geometry, speeds } = useMemo(() => {
    const count = 420;
    const positions = new Float32Array(count * 6);
    const dropSpeeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 13.5 + Math.random() * 10;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      const y = -2 + Math.random() * 14;
      const len = 0.55 + Math.random() * 0.35;
      positions[i * 6] = x;
      positions[i * 6 + 1] = y;
      positions[i * 6 + 2] = z;
      positions[i * 6 + 3] = x - 0.08;
      positions[i * 6 + 4] = y - len;
      positions[i * 6 + 5] = z;
      dropSpeeds[i] = 12 + Math.random() * 6;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { geometry: g, speeds: dropSpeeds };
  }, []);

  useFrame((_, rawDelta) => {
    if (!visible || !linesRef.current) return;
    const dt = Math.min(rawDelta, 0.05);
    const pos = geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    for (let i = 0; i < speeds.length; i++) {
      const dy = speeds[i] * dt;
      arr[i * 6 + 1] -= dy;
      arr[i * 6 + 4] -= dy;
      if (arr[i * 6 + 1] < -2.5) {
        arr[i * 6 + 1] = 12;
        arr[i * 6 + 4] = 11.3;
      }
    }
    pos.needsUpdate = true;
  });

  if (!visible) return null;
  return (
    <lineSegments ref={linesRef} geometry={geometry}>
      <lineBasicMaterial color="#c8d8ea" transparent opacity={0.42} depthWrite={false} />
    </lineSegments>
  );
}

/** Minimal clean numbered room pins in 3D Floorplan (Dollhouse) mode — expand on hover without clutter! */
function DollhousePins({
  visible,
  stops,
  onSelectStop,
}: {
  visible: boolean;
  stops: TourStop[];
  onSelectStop: (index: number) => void;
}) {
  if (!visible) return null;
  return (
    <group>
      {stops.map((stop, idx) => (
        <Html
          key={stop.id}
          position={[stop.cameraTarget[0], stop.cameraTarget[1] > 3 ? 4.35 : 1.35, stop.cameraTarget[2]]}
          center
          zIndexRange={[8, 0]}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelectStop(idx);
            }}
            className="group flex items-center gap-1.5 rounded-full bg-[#141210]/85 hover:bg-[#e3c07d] text-white hover:text-[#141210] px-2.5 py-1 text-[9px] font-semibold tracking-[0.12em] uppercase border border-[#e3c07d]/60 backdrop-blur-md shadow-lg transition-all cursor-pointer whitespace-nowrap"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#e3c07d] group-hover:bg-[#141210]" />
            <span>{stop.shortLabel}</span>
          </button>
        </Html>
      ))}
    </group>
  );
}

/** Main 3D Scene Dispatcher: 3D Exterior Building Tower OR Separate 4B2HK Apartment OR Separate 5BE2HK Duplex */
function SceneContent({
  floor,
  mode,
  activeStopIndex,
  timeOfDay,
  weather,
  flooringFinish,
  woodFinish,
  onSelectFloor,
  onEnterFromTower,
  onSelectStop,
  onInspectRealRender,
  isMobile,
}: {
  floor: ResidenceFloor;
  mode: ViewerMode;
  activeStopIndex: number;
  timeOfDay: TimeOfDay;
  weather: WeatherMode;
  flooringFinish: FlooringFinish;
  woodFinish: WoodFinish;
  onSelectFloor?: (f: ResidenceFloor) => void;
  onEnterFromTower?: (f: ResidenceFloor) => void;
  onSelectStop: (idx: number) => void;
  onInspectRealRender?: (src: string, title: string) => void;
  isMobile: boolean;
}) {
  const textures = useMemo(() => getProceduralTextures(), []);
  const rawPhotoMaps = useTexture({
    oakDiff: '/textures/herringbone/diff.jpg',
    oakNor: '/textures/herringbone/nor.jpg',
    oakRough: '/textures/herringbone/rough.jpg',
    plasterDiff: '/textures/plaster/diff.jpg',
    plasterNor: '/textures/plaster/nor.jpg',
    plasterRough: '/textures/plaster/rough.jpg',
    marbleDiff: '/textures/marble/diff.jpg',
    marbleNor: '/textures/marble/nor.jpg',
    marbleRough: '/textures/marble/rough.jpg',
    walnutDiff: '/textures/walnut/diff.jpg',
    walnutNor: '/textures/walnut/nor.jpg',
    walnutRough: '/textures/walnut/rough.jpg',
    concreteDiff: '/textures/concrete/diff.jpg',
    concreteNor: '/textures/concrete/nor.jpg',
    concreteRough: '/textures/concrete/rough.jpg',
  });

  const photoMaps = useMemo(() => {
    const setup = (tex: THREE.Texture, rx: number, ry: number, isColor: boolean) => {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(rx, ry);
      tex.anisotropy = isMobile ? 4 : 8;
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
      marbleDiff: setup(rawPhotoMaps.marbleDiff, 7.5, 4.2, true),
      marbleNor: setup(rawPhotoMaps.marbleNor, 7.5, 4.2, false),
      marbleRough: setup(rawPhotoMaps.marbleRough, 7.5, 4.2, false),
      walnutDiff: setup(rawPhotoMaps.walnutDiff, 2.2, 1.6, true),
      walnutNor: setup(rawPhotoMaps.walnutNor, 2.2, 1.6, false),
      walnutRough: setup(rawPhotoMaps.walnutRough, 2.2, 1.6, false),
      concreteDiff: setup(rawPhotoMaps.concreteDiff, 3.0, 2.0, true),
      concreteNor: setup(rawPhotoMaps.concreteNor, 3.0, 2.0, false),
      concreteRough: setup(rawPhotoMaps.concreteRough, 3.0, 2.0, false),
    };
  }, [rawPhotoMaps]);

  const isTower = mode === 'tower';
  const isInterior = mode === 'walkthrough' || mode === 'fpv';
  const stops = getStopsForFloor(floor);

  const timePreset = TIME_PRESETS[timeOfDay];
  const weatherMod = WEATHER_MODIFIERS[weather];
  const sunIntensity = timePreset.sunIntensity * weatherMod.sunMultiplier;
  const hemiIntensity = timePreset.hemiIntensity * weatherMod.hemiMultiplier;
  const lampIntensity = timePreset.interiorLampIntensity * weatherMod.lampBoost;
  const computedSkyTint = useMemo(() => {
    const base = new THREE.Color(timePreset.skyTint);
    if (weatherMod.skyMixAmount > 0) {
      base.lerp(new THREE.Color(weatherMod.skyMixColor), weatherMod.skyMixAmount);
    }
    return `#${base.getHexString()}`;
  }, [timePreset.skyTint, weatherMod.skyMixColor, weatherMod.skyMixAmount]);

  return (
    <group>
      {(isInterior || isTower) && (
        <fog attach="fog" args={[timePreset.fogColor, isTower ? 35 : weatherMod.fogNear, isTower ? 95 : weatherMod.fogFar]} />
      )}

      <SunsetSkylinePanorama visible={isInterior} tint={computedSkyTint} offsetY={floor.panoramaOffsetY} />
      <ExteriorRain visible={(isInterior || isTower) && weatherMod.showRain} />

      <hemisphereLight args={[timePreset.hemiSky, timePreset.hemiGround, hemiIntensity]} />
      <directionalLight
        position={isTower ? [24, 28, 22] : timePreset.sunPos}
        intensity={sunIntensity}
        color={timePreset.sunColor}
        castShadow
        shadow-mapSize={isMobile ? [1024, 1024] : [2048, 2048]}
        shadow-camera-left={isTower ? -22 : -12}
        shadow-camera-right={isTower ? 22 : 12}
        shadow-camera-top={isTower ? 22 : 10}
        shadow-camera-bottom={isTower ? -14 : -10}
        shadow-bias={-0.0003}
        shadow-normalBias={0.025}
      />
      <directionalLight position={[12, 9, -10]} intensity={timeOfDay === 'night' ? 0.24 : 0.44} color="#c4daf5" />

      {!isTower && (
        <>
          <pointLight position={[0.0, 2.8, 3.2]} intensity={lampIntensity * 1.1} distance={16} decay={1.8} color="#fff0dc" />
          <pointLight position={[-6.8, 2.7, 3.0]} intensity={lampIntensity * 0.9} distance={12} decay={1.8} color="#fff1df" />
          <pointLight position={[8.2, 2.7, 2.8]} intensity={lampIntensity * 0.9} distance={12} decay={1.8} color="#fff1df" />
          <pointLight position={[-1.8, 2.65, -2.5]} intensity={lampIntensity * 0.85} distance={12} decay={1.8} color="#ffefd8" />
        </>
      )}

      <Environment
        files="/hdri/sunset_1k.hdr"
        environmentIntensity={timeOfDay === 'night' ? 0.24 : weather === 'rain' ? 0.44 : weather === 'overcast' ? 0.56 : 0.78}
      />

      {isTower ? (
        <EllementoTower3D
          selectedFloor={floor}
          timeOfDay={timeOfDay}
          photoMaps={photoMaps}
          onSelectFloor={(f) => onSelectFloor?.(f)}
          onEnterFloor={(f) => onEnterFromTower?.(f)}
        />
      ) : floor.isDuplex ? (
        <Residence5BHKDuplex
          floor={floor}
          textures={textures}
          photoMaps={photoMaps}
          flooringFinish={flooringFinish}
          woodFinish={woodFinish}
          timeOfDay={timeOfDay}
          isInterior={isInterior}
        />
      ) : floor.planType === 'typical' ? (
        <EllementoGlbResidence isInterior={isInterior} timeOfDay={timeOfDay} />
      ) : (
        <Residence4BHK
          floor={floor}
          textures={textures}
          photoMaps={photoMaps}
          flooringFinish={flooringFinish}
          woodFinish={woodFinish}
          timeOfDay={timeOfDay}
          isInterior={isInterior}
        />
      )}

      {/* Clean 4K Render Comparison Pin in Salon/Balcony Walkthrough stops only */}
      {mode === 'walkthrough' && activeStopIndex <= 2 && onInspectRealRender && (
        <Html position={[floor.isDuplex ? 1.85 : 0.75, 2.05, 4.1]} center zIndexRange={[8, 0]}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onInspectRealRender(
                floor.isDuplex ? '/ellemento/duplex-penthouse.jpg' : '/ellemento/living-dining.jpg',
                floor.isDuplex ? '5BE2HK Double-Height Duplex · Real 4K Render' : '4B2HK Living & Dining · Real 4K Render'
              );
            }}
            className="group flex items-center gap-1.5 rounded-full bg-[#141210]/82 hover:bg-[#e3c07d] text-white hover:text-[#141210] px-3 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase backdrop-blur-md border border-[#e3c07d]/60 shadow-xl transition-all cursor-pointer whitespace-nowrap"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#e3c07d] group-hover:bg-[#141210]" />
            Compare 4K Render
          </button>
        </Html>
      )}

      {mode === 'dollhouse' && (
        <ContactShadows position={[0, -0.29, 0]} frames={1} resolution={512} opacity={0.34} scale={28} blur={2.2} far={8} color="#3a332a" />
      )}
      <DollhousePins visible={mode === 'dollhouse'} stops={stops} onSelectStop={onSelectStop} />

      {/* Adaptive ArchViz Post-Processing: halfRes N8AO on Desktop (3x faster, silky smooth), lightweight Bloom+ACES on Mobile */}
      {isMobile ? (
        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            luminanceThreshold={1.15}
            intensity={timeOfDay === 'night' ? 0.45 : 0.28}
            radius={0.55}
          />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      ) : (
        <EffectComposer multisampling={2}>
          <N8AO
            halfRes
            aoSamples={12}
            denoiseSamples={4}
            aoRadius={isTower ? 1.5 : 0.85}
            intensity={isTower ? 1.45 : 1.75}
            distanceFalloff={0.85}
            color="#211b15"
          />
          <Bloom
            mipmapBlur
            luminanceThreshold={1.12}
            intensity={timeOfDay === 'night' ? 0.52 : 0.34}
            radius={0.62}
          />
          <Vignette eskil={false} offset={0.22} darkness={0.24} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      )}
    </group>
  );
}

/** Crisp architectural loading overlay while textures & HDRI initialize */
function SceneLoadingOverlay() {
  const { active, progress } = useProgress();
  if (!active && progress >= 100) return null;
  const pct = Math.min(100, Math.max(8, Math.round(progress)));
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-[#efece6]/88 backdrop-blur-sm transition-opacity">
      <div className="flex flex-col items-center gap-3 px-6 py-5 rounded-2xl bg-white/88 border border-[#d6c9b4]/60 shadow-xl">
        <span className="text-[10px] font-semibold tracking-[0.26em] uppercase text-[#a47c3e]">
          Raamah Ellemento · 3D Architecture
        </span>
        <div className="w-52 h-1.5 rounded-full bg-[#e3ddd2] overflow-hidden">
          <div className="h-full bg-[#1d1915] transition-all duration-300" style={{ width: `${pct}%` }} />
        </div>
        <span className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#5b5246]">
          Preparing 3D Space · {pct}%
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
    onSelectFloor,
    onEnterFromTower,
    onSelectStop,
    onCameraUpdate,
    onPointerLockChange,
    fpvTeleportTarget,
    mobileMoveRef,
    onInspectRealRender,
  }) => {
    const isMobile = useMemo(() => {
      if (typeof window === 'undefined') return false;
      return window.innerWidth < 768 || (navigator.maxTouchPoints > 0 && window.innerWidth < 1024);
    }, []);
    const floorStops = getStopsForFloor(floor);
    const activeStop = floorStops[activeStopIndex] ?? floorStops[0];
    const isInterior = mode === 'walkthrough' || mode === 'fpv';
    const isTower = mode === 'tower';
    const timePreset = TIME_PRESETS[timeOfDay];

    const bgColor = isTower
      ? timeOfDay === 'night'
        ? '#0f1624'
        : timeOfDay === 'sunset'
          ? '#d8b496'
          : '#c7d9ea'
      : isInterior
        ? timePreset.bgInterior
        : timeOfDay === 'night'
          ? '#1c202a'
          : '#efece6';

    return (
      <div className={`w-full h-full relative ${mode === 'fpv' ? 'cursor-grab active:cursor-grabbing touch-none' : ''}`}>
        <Canvas
          shadows
          dpr={isMobile ? [1, 1.35] : [1, 1.75]}
          camera={{ position: DOLLHOUSE_CAMERA.position, fov: 44, near: 0.1, far: 160 }}
          gl={{
            antialias: false,
            powerPreference: 'high-performance',
            toneMapping: THREE.NoToneMapping,
            toneMappingExposure: timePreset.exposure,
          }}
        >
          <color attach="background" args={[bgColor]} />
          <React.Suspense fallback={null}>
            <SceneContent
              floor={floor}
              mode={mode}
              activeStopIndex={activeStopIndex}
              timeOfDay={timeOfDay}
              weather={weather}
              flooringFinish={flooringFinish}
              woodFinish={woodFinish}
              onSelectFloor={onSelectFloor}
              onEnterFromTower={onEnterFromTower}
              onSelectStop={onSelectStop}
              onInspectRealRender={onInspectRealRender}
              isMobile={isMobile}
            />
            <CameraRig
              mode={mode}
              activeStop={activeStop}
              isDuplex={floor.isDuplex}
              isInverted={floor.planType === 'inverted-duplex'}
              duplexLevel={duplexLevel}
              onDuplexLevelChange={onDuplexLevelChange}
              onCameraUpdate={onCameraUpdate}
              onPointerLockChange={onPointerLockChange}
              fpvTeleportTarget={fpvTeleportTarget}
              mobileMoveRef={mobileMoveRef}
            />
          </React.Suspense>
        </Canvas>
        <SceneLoadingOverlay />
      </div>
    );
  }
);
