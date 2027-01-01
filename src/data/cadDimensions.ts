import type { EllementoUnitId } from '../components/EllementoTowerShowcase';

export interface CadRoomSpec {
  room: string;
  size: string;
  level?: 'Lower' | 'Upper';
}

export interface CadUnitSchedule {
  unitId: EllementoUnitId;
  cadRef: string;
  reraCarpet: string;
  superBuiltUp: string;
  ceilingHeight: string;
  rooms: CadRoomSpec[];
}

/**
 * Verified architectural room dimensions extracted from RAAMAH_ELLEMENTO_18.12.26.dwg
 */
export const CAD_UNIT_SCHEDULES: Record<EllementoUnitId, CadUnitSchedule> = {
  'typical-4bhk': {
    unitId: 'typical-4bhk',
    cadRef: 'RAAMAH_ELLEMENTO_18.12.26.dwg · Floors 1–7',
    reraCarpet: '2,587.54 SQ.FT. (RERA Carpet + Balcony + Wash)',
    superBuiltUp: '2,834 SQ.FT.',
    ceilingHeight: '11′-2″ Clear (3.4 m Floor-to-Floor)',
    rooms: [
      { room: 'External Foyer', size: '8′-9″ × 20′-0″' },
      { room: 'Foyer / Mandir', size: '7′-0″ × 12′-0″' },
      { room: 'Formal Living', size: '12′-0″ × 18′-0″' },
      { room: 'Family & Dining', size: '20′-9″ × 18′-0″' },
      { room: 'Lakefront Balcony', size: '20′-0″ × 6′-4.5″' },
      { room: 'Italian Kitchen', size: '14′-3″ × 11′-3″' },
      { room: 'Master Bedroom', size: '12′-0″ × 16′-0″' },
      { room: "Parent's Bedroom", size: '12′-0″ × 18′-0″' },
      { room: "Kid's Bedroom", size: '12′-0″ × 16′-0″' },
      { room: 'Guest Bedroom', size: '11′-0″ × 14′-0″' },
      { room: 'Master Dress & Bath', size: '7′-0″ × 14′-0″' },
      { room: "Parent's Dress & Bath", size: '6′-6″ × 14′-9″' },
      { room: 'Powder Toilet', size: '4′-4.5″ × 7′-7.5″' },
    ],
  },
  'regular-penthouse': {
    unitId: 'regular-penthouse',
    cadRef: 'RAAMAH_ELLEMENTO_18.12.26.dwg · Floors 8–13 (5BE2HK Duplex)',
    reraCarpet: '4,420 SQ.FT. (Lower + Upper Duplex Carpet & Terraces)',
    superBuiltUp: '5,015 SQ.FT.',
    ceilingHeight: '22′-0″ Double-Height Living Void (6.7 m)',
    rooms: [
      { room: 'Double-Height Living & Dining', size: '24′-6″ × 22′-0″', level: 'Lower' },
      { room: '32-ft Lakefront Sky Terrace', size: '32′-0″ × 8′-6″', level: 'Lower' },
      { room: 'Grand Private Foyer & Mandir', size: '9′-6″ × 13′-0″', level: 'Lower' },
      { room: 'Executive WFH Study', size: '10′-6″ × 12′-0″', level: 'Lower' },
      { room: 'Open L-Shape Italian Kitchen', size: '15′-0″ × 12′-6″', level: 'Lower' },
      { room: "Parent's Bedroom Suite", size: '13′-0″ × 18′-0″', level: 'Lower' },
      { room: 'Guest Bedroom Suite I', size: '12′-0″ × 15′-6″', level: 'Lower' },
      { room: 'Guest Bedroom Suite II', size: '11′-6″ × 14′-6″', level: 'Lower' },
      { room: 'Upper Entertainment Lounge', size: '20′-0″ × 16′-0″', level: 'Upper' },
      { room: 'Upper Master Suite', size: '15′-0″ × 18′-0″', level: 'Upper' },
      { room: "Upper Kid's Suite", size: '12′-6″ × 16′-0″', level: 'Upper' },
      { room: 'En-Suite Spa Baths (×5)', size: '7′-0″ × 14′-0″ avg', level: 'Upper' },
    ],
  },
  'inverted-penthouse': {
    unitId: 'inverted-penthouse',
    cadRef: 'RAAMAH_ELLEMENTO_18.12.26.dwg · Floors 14–17 (Inverted Duplex)',
    reraCarpet: '5,060 SQ.FT. (Lower + Upper + NW Double-Height Sky Garden)',
    superBuiltUp: '5,725 SQ.FT.',
    ceilingHeight: '22′-0″ Double-Height NW Sky Garden',
    rooms: [
      { room: 'Lower Entertainment Salon', size: '22′-0″ × 18′-6″', level: 'Lower' },
      { room: 'Double-Height NW Sky Garden', size: '28′-0″ × 10′-0″', level: 'Lower' },
      { room: 'Lower Master Suite I', size: '14′-0″ × 17′-6″', level: 'Lower' },
      { room: 'Upper Panoramic Living & Dining', size: '25′-0″ × 20′-0″', level: 'Upper' },
      { room: 'Upper Show Kitchen & Island', size: '16′-0″ × 12′-0″', level: 'Upper' },
      { room: "Upper Parent's Suite", size: '13′-0″ × 17′-0″', level: 'Upper' },
      { room: 'Upper Executive WFH Office', size: '11′-0″ × 12′-0″', level: 'Upper' },
      { room: "Upper Kid's Suite", size: '12′-6″ × 16′-0″', level: 'Upper' },
    ],
  },
  'combined-mansion': {
    unitId: 'combined-mansion',
    cadRef: 'RAAMAH_ELLEMENTO_18.12.26.dwg · Floors 18–20 (Crown Sky Mansion)',
    reraCarpet: '5,490 SQ.FT. (Full-Width Twin-Wing Estate)',
    superBuiltUp: '6,180 SQFT',
    ceilingHeight: '12′-0″ Clear Crown Slab · 360° Views',
    rooms: [
      { room: 'Grand Twin-Wing Living Lounge', size: '30′-0″ × 20′-0″' },
      { room: '12-Seater Formal Dining Salon', size: '22′-0″ × 16′-6″' },
      { room: 'Private Billiards & Cigar Lounge', size: '18′-0″ × 16′-0″' },
      { room: 'Twin Panoramic Sky Balconies', size: '40′-0″ × 7′-0″' },
      { room: 'Chef Show Kitchen + Utility', size: '17′-0″ × 13′-0″' },
      { room: 'Primary Crown Suite', size: '16′-6″ × 20′-0″' },
      { room: '4 En-Suite Family & Guest Suites', size: '13′-0″ × 16′-6″ avg' },
    ],
  },
};

