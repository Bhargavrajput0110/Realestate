/**
 * Per-House-Type Architectural Wall & Furniture Colliders [minX, maxX, minZ, maxZ]
 * Mathematically matched 1:1 to:
 *  - Residence4BHK (Brochure Page 24: Typical 4B2HK Flat, 21.6m x 11.2m + 5A Big Balcony)
 *  - Residence5BHKDuplex Lower & Upper (Brochure Pages 25–26: Regular & Inverted 5BE2HK + WFH Duplex)
 */

import { CAD_BOUNDS_4BHK, CAD_COLLIDERS_4BHK } from './cadColliders4BHK';

export type AABB2D = [number, number, number, number];

export const PLAYER_RADIUS = 0.32;
export const EYE_HEIGHT = 1.48;
export const DUPLEX_UPPER_Y = 3.35;

/** 4B2HK Typical Flat Colliders (Brochure Page 24) */
export const COLLIDERS_4BHK: AABB2D[] = [
  // Left Wing: 04 Parent's Bed & 4A Dress/Toilet + 01 External / 02 Foyer
  [-4.9, -4.7, 1.75, 5.6],       // Wall between 04 Parent's Bed & 03 Formal Living (doorway z: 0.4..1.75)
  [-10.8, -4.8, 0.3, 0.5],       // Wall between 04 Parent's Bed & 02 Foyer
  [-8.9, -8.7, 2.0, 5.6],        // 4A Dress/Toilet partition (doorway z: 0.5..2.0)
  [-7.5, -7.3, -5.6, -2.5],      // 01 External Foyer / 02 Foyer partition (entry door z: -2.5..-1.0)
  [-7.5, -7.3, -1.0, 0.4],
  [-4.9, -4.7, -5.6, -1.5],      // 02 Foyer / 06 Kitchen wall (open passage z: -1.5..+0.4)

  // Center Core: 06 Kitchen, 07 Domestic Help, 09 Guest Bed, 9A Toilet
  [-4.8, -1.2, 0.3, 0.5],        // Kitchen / Formal Living partial wall (wide kitchen portal x: -1.2..+0.8)
  [-4.8, -1.9, -3.9, -3.7],      // Kitchen rear utility wall
  [-0.6, 0.8, -3.9, -3.7],
  [0.7, 0.9, -5.6, -1.0],        // Kitchen / 09 Guest Bed wall
  [2.1, 3.6, -1.1, -0.9],        // 09 Guest Bed north wall (wide open doorway x: 0.9..2.1!)
  [4.7, 4.9, -5.6, -1.0],        // 09 Guest Bed / 11A Bath wall

  // Right Wing: 08 Powder, 10A Master Bath, 10 Master Bed, 11 Kid's Bed, 11A Bath
  [4.7, 4.9, 1.25, 5.6],         // 05 Family Dining / 10A Master Bath wall
  [6.7, 6.9, 2.1, 5.6],          // 10A Master Bath / 10 Master Bed partition (doorway z: 1.3..2.1)
  [4.8, 6.8, 1.1, 1.3],          // 10A Master Bath south wall
  [8.2, 10.8, 0.5, 0.7],         // 10 Master Bed / East Hall wall (doorway x: 6.9..8.2)
  [8.2, 10.8, -0.7, -0.5],       // 11 Kid's Bed / East Hall wall (doorway x: 6.9..8.2)
  [6.7, 6.9, -5.6, -2.2],        // 11A Bath / 11 Kid's Bed partition (doorway z: -2.2..-0.7)

  // 4B2HK Furniture Colliders (aligned to Video 1:37-1:47 layout: Formal Living Left, Dining Center, Family Right)
  [-4.35, -3.15, 2.35, 5.15],    // 03 Formal Living L-Sectional
  [-1.95, -1.35, 2.45, 4.75],    // Freestanding low charcoal TV console divider
  [-0.35, 1.85, 3.35, 4.75],     // Center Dining Table & terracotta chairs
  [3.35, 4.45, 2.15, 5.05],      // 05 Family Sitting L-Sectional
  [-4.75, -4.05, -3.45, -0.45],  // Kitchen left counter
];

/** 5BE2HK + WFH Duplex Lower Level Colliders (Brochure Pages 25–26) */
export const COLLIDERS_5BHK_LOWER: AABB2D[] = [
  // Left Wing: 06 Parent's Bed (or Carved Sky Garden on Inverted) + 02 Foyer + 03 WFH Office
  [-4.9, -4.7, 1.85, 5.6],       // Wall between Left Wing & Double-Height Salon
  [-10.8, -4.8, 0.3, 0.5],       // Foyer / Parent's Bed divider
  [-8.9, -8.7, 2.0, 5.6],        // 6A Dress/Toilet partition
  [-7.5, -7.3, -5.6, -2.5],      // 01 External Foyer / 02 Foyer
  [-7.5, -7.3, -1.0, 0.4],
  [-4.9, -4.7, -5.6, -2.8],      // 02 Foyer / 03 WFH Office wall (doorway z: -2.8..-1.1)
  [-2.5, -2.3, -5.6, -0.6],      // 03 WFH Office / 07 Kitchen solid divider (flush to back wall!)
  [-4.8, -2.4, -0.7, -0.5],      // 03 WFH Office front glass screen (doorway x: -2.4..-1.2)

  // Center Core: 07 Open Kitchen + Rear Stairwell Shaft (x: 3.35..4.65, z: -0.65..-4.55)
  [2.9, 3.1, -5.6, -0.65],       // Left wall of Stairwell Shaft (separates Kitchen from Stairs)
  [4.7, 4.9, -5.6, -0.65],       // Right wall of Stairwell Shaft (separates Stairs from 11A Bath)

  // Right Wing: 09 Powder, 10A Bath, 10 Guest Bed, 11 Guest Bed, 11A Bath
  [4.7, 4.9, 1.25, 5.6],         // Double-Height Salon / 10A Bath wall
  [6.7, 6.9, 2.1, 5.6],          // 10A Bath / 10 Bed partition
  [4.8, 6.8, 1.1, 1.3],
  [8.2, 10.8, 0.5, 0.7],         // 10 Bed doorway x: 6.9..8.2
  [8.2, 10.8, -0.7, -0.5],       // 11 Bed doorway x: 6.9..8.2
  [6.7, 6.9, -5.6, -2.2],

  // 5BE2HK Duplex Lower Furniture Colliders (aligned to Video 1:35 & duplex-penthouse.jpg)
  [-3.85, -1.35, 3.85, 4.95],    // Foreground warm greige sectional sofa
  [-3.2, -1.8, 2.35, 3.35],      // Sculptural tiered travertine & walnut coffee table
  [0.75, 2.95, 2.65, 4.25],      // Oval walnut dining table + 6 aqua velvet chairs
  [-1.95, 2.45, -5.55, -4.75],   // Kitchen back counter (flush against back wall)
  [-1.55, 1.65, -2.9, -2.05],    // Kitchen quartz breakfast island
];

/** 5BE2HK + WFH Duplex Upper Mezzanine Colliders (y = 3.35m, Brochure Page 25 Upper) */
export const COLLIDERS_5BHK_UPPER: AABB2D[] = [
  // Left Wing: 03 Upper Kid's Bedroom (x: -10.8..-6.0) with doorway at x=-6.0, z: -2.0..-0.6
  [-6.1, -5.9, -5.6, -2.05],
  [-6.1, -5.9, -0.55, 0.45],
  [-8.9, -8.7, -5.6, -2.0],      // 3A Bath partition

  // Right Wing: 05 Upper Master Suite (x: +6.0..+10.8) with doorway at x=+6.0, z: -1.4..+0.25
  [5.9, 6.1, -5.6, -1.45],

  // Rear Stairwell Glass Safety Guardrails (blocks falling into stairwell from left/right/front; open at rear z <= -4.55!)
  [3.05, 3.25, -4.55, -0.55],    // Left stairwell glass rail
  [4.65, 4.85, -4.55, -0.55],    // Right stairwell glass rail
  [3.15, 4.75, -0.75, -0.55],    // Front stairwell glass rail

  // Entertainment Room Furniture
  [-3.1, 0.3, -1.85, -0.85],     // Entertainment modular sofa
  [-2.1, -0.7, -3.45, -2.45],    // Round marble cocktail table
];

export function collidesLower(x: number, z: number, isDuplex: boolean, isInverted: boolean): boolean {
  if (!isDuplex) {
    // 100% Exact AutoCAD (.dwg) Unit A Wall Colliders & Bounds!
    if (
      x < CAD_BOUNDS_4BHK.minX ||
      x > CAD_BOUNDS_4BHK.maxX ||
      z < CAD_BOUNDS_4BHK.minZ ||
      z > CAD_BOUNDS_4BHK.maxZ
    ) {
      return true;
    }
    const r = 0.24;
    for (const [minX, maxX, minZ, maxZ] of CAD_COLLIDERS_4BHK) {
      if (x + r > minX && x - r < maxX && z + r > minZ && z - r < maxZ) {
        return true;
      }
    }
    return false;
  }

  // Perimeter bounds (5BE2HK Duplex)
  const maxBalconyZ = 7.85;
  if (x < -10.45 || x > 10.45 || z < -5.28 || z > maxBalconyZ) return true;

  // Cantilevered 5A Balcony width (wider 8.8m on Duplex, 6.8m on Typical 4BHK)
  const balMinX = isDuplex ? -4.2 : -2.4;
  const balMaxX = isDuplex ? 4.5 : 4.3;
  if (z > 5.45 && (x < balMinX || x > balMaxX)) return true;

  // Front glass sliding wall at z = 5.6 (wide open sliding portal onto 5A Balcony)
  if (z + PLAYER_RADIUS > 5.5 && z - PLAYER_RADIUS < 5.7) {
    const portalMin = isDuplex ? -3.8 : -2.2;
    const portalMax = isDuplex ? 4.1 : 3.9;
    if (x < portalMin || x > portalMax) return true;
  }

  // On Inverted Duplex (L14/L16), left wing x: -10.8..-4.8, z: 0.4..5.6 is the open Double-Height Sky Garden
  // Remove Parent's Bed interior bath collider so buyer can walk freely across the Sky Garden!
  const colliders = isDuplex ? COLLIDERS_5BHK_LOWER : COLLIDERS_4BHK;
  for (const [minX, maxX, minZ, maxZ] of colliders) {
    if (isInverted && minX === -8.9 && maxX === -8.7) continue;
    if (isInverted && minX === -4.9 && maxX === -4.7 && minZ === 1.85) {
      // Wide open Sky Garden glass slider doorway at z: 1.5..4.2!
      if (z > 1.5 && z < 4.2) continue;
    }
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

export function collidesUpper(x: number, z: number): boolean {
  if (x < -10.45 || x > 10.45 || z < -5.28 || z > 0.14) return true;
  for (const [minX, maxX, minZ, maxZ] of COLLIDERS_5BHK_UPPER) {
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

