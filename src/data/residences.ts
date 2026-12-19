export type FloorPlanType = 'typical' | 'regular-duplex' | 'inverted-duplex' | 'combined';

export interface ResidenceFloor {
  id: string;
  level: number;
  levelLabel: string;
  floorRange: string;
  planType: FloorPlanType;
  name: string;
  configBadge: string;
  subtitle: string;
  totalSqft: string;
  reraCarpetSqft: string;
  balconySqft: string;
  areaSqm: number;
  bedrooms: number;
  bathrooms: number;
  exposure: string;
  ceilingHeight: string;
  carParking: string;
  priceEur: string;
  status: 'Available' | 'Last Unit' | 'Private Release';
  isDuplex: boolean;
  /** Normalized top % on tower-front.jpg (0-100) */
  bandTopPct: number;
  /** Normalized height % on tower-front.jpg */
  bandHeightPct: number;
  skyTint: string;
  panoramaOffsetY: number;
  ceilingMeters: number;
  keyRooms: { name: string; dims: string }[];
  /** Matching real 4K client hero interior render for this exact floor plan */
  signatureRenderSrc: string;
  signatureRenderTitle: string;
}

export interface TourStop {
  id: string;
  index: number;
  shortLabel: string;
  category: string;
  title: string;
  description: string;
  specs: string[];
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  mapX: number;
  mapY: number;
  mapAngleDeg: number;
  /** Optional matching real 4K V-Ray client render for instant 3D <-> Photo cross-fade */
  realRenderSrc?: string;
  realRenderLabel?: string;
  duplexRenderSrc?: string;
}

export const RESIDENCE_FLOORS: ResidenceFloor[] = [
  {
    id: 'level-05',
    level: 5,
    levelLabel: '05',
    floorRange: '1st – 7th Floor',
    planType: 'typical',
    name: 'Typical Residence (A & B)',
    configBadge: '4B2HK · Big Balcony',
    subtitle:
      'Lake-facing 4B2HK residence featuring Formal Living, Family Dining, 20-ft deep balcony, and dedicated domestic help suite.',
    totalSqft: '2,834 SQFT',
    reraCarpetSqft: '2,290 SQFT',
    balconySqft: '241 SQFT',
    areaSqm: 263,
    bedrooms: 4,
    bathrooms: 4.5,
    exposure: 'Lake Side (A & B)',
    ceilingHeight: '3.25 m',
    carParking: '3 Allotted Cars',
    priceEur: 'On Request',
    status: 'Available',
    isDuplex: false,
    bandTopPct: 68.2,
    bandHeightPct: 3.4,
    skyTint: '#e9c8a8',
    panoramaOffsetY: 5.2,
    ceilingMeters: 3.25,
    keyRooms: [
      { name: 'Formal Living', dims: "12'-0\" × 18'-0\"" },
      { name: 'Family Sitting / Dining', dims: "20'-9\" × 18'-0\"" },
      { name: 'Lakeview Balcony', dims: "20'-0\" × 8'-0\"" },
      { name: 'Kitchen + Utility', dims: "14'-7.5\" × 12'-0\"" },
      { name: 'Master Bedroom', dims: "12'-0\" × 16'-0\"" },
    ],
    signatureRenderSrc: '/ellemento/living-dining.jpg',
    signatureRenderTitle: '4B2HK Living & Dining Salon',
  },
  {
    id: 'level-08',
    level: 8,
    levelLabel: '08',
    floorRange: '8th – 9th Floor',
    planType: 'regular-duplex',
    name: 'Regular Penthouse Duplex',
    configBadge: '5BE2HK + WFH · Duplex',
    subtitle:
      'Two-level sanctuary with 32-ft Double-Height Balcony, dedicated WFH Office, Private Lift provision, and upper Entertainment Room.',
    totalSqft: '5,015 SQFT',
    reraCarpetSqft: '3,975 SQFT',
    balconySqft: '648 SQFT',
    areaSqm: 466,
    bedrooms: 5,
    bathrooms: 6,
    exposure: 'Lake & 24m Road',
    ceilingHeight: 'Double-Height Void',
    carParking: '4 Allotted Cars',
    priceEur: 'On Request',
    status: 'Available',
    isDuplex: true,
    bandTopPct: 57.4,
    bandHeightPct: 4.8,
    skyTint: '#f0cdb2',
    panoramaOffsetY: 3.4,
    ceilingMeters: 3.4,
    keyRooms: [
      { name: 'Double-Ht. Balcony', dims: "32'-9\" × 8'-0\"" },
      { name: 'Entertainment Room', dims: "30'-4.5\" × 14'-0\"" },
      { name: 'Family Sitting / Dining', dims: "20'-9\" × 18'-0\"" },
      { name: 'Master Bedroom (Upper)', dims: "12'-0\" × 20'-0\"" },
      { name: 'Office (WFH)', dims: "8'-0\" × 11'-3\"" },
    ],
    signatureRenderSrc: '/ellemento/duplex-penthouse.jpg',
    signatureRenderTitle: 'Double-Height Penthouse Salon',
  },
  {
    id: 'level-12',
    level: 12,
    levelLabel: '12',
    floorRange: '12th – 13th Floor',
    planType: 'regular-duplex',
    name: 'Regular Penthouse Duplex',
    configBadge: '5BE2HK + WFH · Duplex',
    subtitle:
      'Elevated duplex penthouse with soaring double-height living & balcony volume, upper sky terrace, and private lift shaft.',
    totalSqft: '5,015 SQFT',
    reraCarpetSqft: '3,975 SQFT',
    balconySqft: '648 SQFT',
    areaSqm: 466,
    bedrooms: 5,
    bathrooms: 6,
    exposure: 'Lake & Sky Vista',
    ceilingHeight: 'Double-Height Void',
    carParking: '4 Allotted Cars',
    priceEur: 'On Request',
    status: 'Last Unit',
    isDuplex: true,
    bandTopPct: 46.8,
    bandHeightPct: 4.8,
    skyTint: '#f4d3bc',
    panoramaOffsetY: 2.0,
    ceilingMeters: 3.45,
    keyRooms: [
      { name: 'Double-Ht. Balcony', dims: "32'-9\" × 8'-0\"" },
      { name: 'Entertainment Room', dims: "30'-4.5\" × 14'-0\"" },
      { name: 'Upper Open Terrace', dims: "12'-4.5\" × 12'-0\"" },
      { name: 'Master Bedroom', dims: "12'-0\" × 20'-0\"" },
      { name: 'Office (WFH)', dims: "8'-0\" × 11'-3\"" },
    ],
    signatureRenderSrc: '/ellemento/duplex-penthouse.jpg',
    signatureRenderTitle: 'Double-Height Penthouse Salon',
  },
  {
    id: 'level-14',
    level: 14,
    levelLabel: '14',
    floorRange: '14th – 15th Floor',
    planType: 'inverted-duplex',
    name: 'Inverted Penthouse Duplex',
    configBadge: '5BE2HK + WFH · Sky Garden',
    subtitle:
      'Signature carved double-height Sky Garden Terrace (18\'×25\') with expansive 32-ft Entertainment Salon and dual Master Suites.',
    totalSqft: '5,725 SQFT',
    reraCarpetSqft: '4,556 SQFT',
    balconySqft: '923 SQFT',
    areaSqm: 532,
    bedrooms: 5,
    bathrooms: 6,
    exposure: 'Sky Garden · Lake',
    ceilingHeight: 'Double-Height Void',
    carParking: '4 Allotted Cars',
    priceEur: 'On Request',
    status: 'Available',
    isDuplex: true,
    bandTopPct: 39.2,
    bandHeightPct: 5.2,
    skyTint: '#f8dbc6',
    panoramaOffsetY: 0.8,
    ceilingMeters: 3.5,
    keyRooms: [
      { name: 'Double-Ht. Sky Terrace', dims: "18'-10.5\" × 25'-1.5\"" },
      { name: 'Entertainment Room', dims: "32'-9\" × 20'-0\"" },
      { name: 'Formal Living', dims: "12'-0\" × 20'-0\"" },
      { name: 'Family Sitting / Dining', dims: "20'-9\" × 20'-0\"" },
      { name: 'Master Bedroom 1', dims: "16'-0\" × 20'-0\"" },
    ],
    signatureRenderSrc: '/ellemento/duplex-penthouse.jpg',
    signatureRenderTitle: 'Inverted Sky Garden Duplex',
  },
  {
    id: 'level-16',
    level: 16,
    levelLabel: '16',
    floorRange: '16th – 17th Floor',
    planType: 'inverted-duplex',
    name: 'Inverted Penthouse Duplex',
    configBadge: '5BE2HK + WFH · Upper Sky Garden',
    subtitle:
      'Upper carved double-height sky garden duplex crowned with 923 SQFT of outdoor balconies, mezzanine gallery, and sunset horizon.',
    totalSqft: '5,725 SQFT',
    reraCarpetSqft: '4,556 SQFT',
    balconySqft: '923 SQFT',
    areaSqm: 532,
    bedrooms: 5,
    bathrooms: 6,
    exposure: '360° Sky & Lake',
    ceilingHeight: 'Double-Height Void',
    carParking: '4 Allotted Cars',
    priceEur: 'On Request',
    status: 'Private Release',
    isDuplex: true,
    bandTopPct: 32.0,
    bandHeightPct: 5.2,
    skyTint: '#ebd1cb',
    panoramaOffsetY: -0.6,
    ceilingMeters: 3.6,
    keyRooms: [
      { name: 'Double-Ht. Sky Terrace', dims: "18'-10.5\" × 25'-1.5\"" },
      { name: 'Entertainment Room', dims: "32'-9\" × 20'-0\"" },
      { name: 'Balcony (Upper)', dims: "32'-9\" × 6'-0\"" },
      { name: 'Master Bedroom 1', dims: "16'-0\" × 20'-0\"" },
      { name: 'Office (WFH)', dims: "8'-0\" × 11'-3\"" },
    ],
    signatureRenderSrc: '/ellemento/duplex-penthouse.jpg',
    signatureRenderTitle: 'Upper Sky Garden Duplex',
  },
  {
    id: 'level-20',
    level: 20,
    levelLabel: '20',
    floorRange: '18th, 19th & 20th Floor',
    planType: 'combined',
    name: 'Combined Full-Wing Residence',
    configBadge: 'AB & CD · 6,180 SQFT Mansion',
    subtitle:
      'Palatial single-level sky mansion spanning the full wing with 33-ft Formal Living, Outdoor Kitchen, Home Office, and Dual Masters.',
    totalSqft: '6,180 SQFT',
    reraCarpetSqft: '4,985 SQFT',
    balconySqft: '728 SQFT',
    areaSqm: 574,
    bedrooms: 5,
    bathrooms: 6.5,
    exposure: 'Full-Wing Panorama',
    ceilingHeight: '3.65 m',
    carParking: '5 Allotted Cars',
    priceEur: 'On Request',
    status: 'Private Release',
    isDuplex: false,
    bandTopPct: 21.8,
    bandHeightPct: 4.4,
    skyTint: '#f5d4cf',
    panoramaOffsetY: -2.4,
    ceilingMeters: 3.7,
    keyRooms: [
      { name: 'Formal Living', dims: "33'-9\" × 18'-0\"" },
      { name: 'Family Sitting / Dining', dims: "25'-0\" × 18'-0\"" },
      { name: 'Entertainment Lounge', dims: "16'-0\" × 17'-3\"" },
      { name: 'Master Bedroom 1', dims: "19'-4.5\" × 18'-0\"" },
      { name: 'Kitchen + Outdoor Kitchen', dims: "19'-0\" × 12'-0\"" },
    ],
    signatureRenderSrc: '/ellemento/panoramic-salon.jpg',
    signatureRenderTitle: '6,180 SQFT Grand Dual Salon',
  },
];

export const DOLLHOUSE_CAMERA = {
  position: [13.2, 14.2, 13.8] as [number, number, number],
  target: [0, -0.4, 0.8] as [number, number, number],
};

/** Exact camera stops mapped to true-scale Raamah Ellemento Brochure Page 24 (20.4m × 12.8m + 5A Big Balcony) */
export const TOUR_STOPS: TourStop[] = [
  {
    id: 'formal-living',
    index: 1,
    shortLabel: 'Formal Living',
    category: '03 · FORMAL LIVING',
    title: 'Geometric oak, travertine and soft linen',
    description:
      'Directly off the Foyer & Mandir, Formal Living (12\'-0" × 18\'-0") pairs Ellemento’s chevron-grooved oak feature wall with channel-tufted seating and full-height lakefront glazing.',
    specs: ["12'-0\" × 18'-0\"", 'Vitrified Travertine', 'Geometric Oak'],
    cameraPos: [0.35, 1.44, 5.25],
    cameraTarget: [-3.95, 1.25, 2.85],
    mapX: 51,
    mapY: 71,
    mapAngleDeg: -148,
    realRenderSrc: '/ellemento/lounge-lakeview.jpg',
    realRenderLabel: 'Real V-Ray Render · Formal Living',
    duplexRenderSrc: '/ellemento/duplex-penthouse.jpg',
  },
  {
    id: 'balcony',
    index: 2,
    shortLabel: 'Big Balcony',
    category: '5A · BIG BALCONY (LAKE SIDE)',
    title: 'Timber soffits and lakefront sunsets',
    description:
      'Step out from Formal Living & Family Dining onto the 20\'-0" × 8\'-0" cantilevered sky balcony with warm timber soffits, built-in greenery planters, and frameless glass railings.',
    specs: ["20'-0\" × 8'-0\"", 'Timber Soffit', 'Lakefront Vista'],
    cameraPos: [-2.4, 1.56, 6.85],
    cameraTarget: [2.8, 1.32, 6.7],
    mapX: 39,
    mapY: 91,
    mapAngleDeg: -2,
    realRenderSrc: '/ellemento/balcony-sunset.jpg',
    realRenderLabel: 'Real V-Ray Render · Sunset Balcony',
  },
  {
    id: 'family-dining',
    index: 3,
    shortLabel: 'Family Dining',
    category: '05 · FAMILY SITTING & DINING',
    title: 'Velvet seating beneath glowing opal globes',
    description:
      'An expansive 20\'-9" × 18\'-0" Family Sitting & Dining salon uniting the sculpted walnut dining table, curved velvet chairs, multi-globe brass chandelier (or Duplex cloud pendants), and lake terrace.',
    specs: ["20'-9\" × 18'-0\"", 'Globe Chandelier', 'Open To Balcony'],
    cameraPos: [-1.85, 1.56, 1.4],
    cameraTarget: [2.45, 1.28, 4.35],
    mapX: 41,
    mapY: 48,
    mapAngleDeg: 35,
    realRenderSrc: '/ellemento/living-dining.jpg',
    realRenderLabel: 'Real V-Ray Render · Living & Dining',
    duplexRenderSrc: '/ellemento/duplex-penthouse.jpg',
  },
  {
    id: 'kitchen',
    index: 4,
    shortLabel: 'Kitchen',
    category: '06 · KITCHEN + UTILITY & STORE',
    title: 'Quartz stone, walnut and backlit shelving',
    description:
      'Positioned right behind the Dining Salon (14\'-7.5" × 12\'-0") with premium quartz counters, fluted walnut millwork, dedicated 6A Wash/Utility, and 6B Store.',
    specs: ["14'-7.5\" × 12'-0\"", '6A Wash / Utility', '6B Store'],
    cameraPos: [0.3, 1.56, -0.3],
    cameraTarget: [-3.1, 1.18, -3.55],
    mapX: 51,
    mapY: 38,
    mapAngleDeg: -135,
  },
  {
    id: 'foyer',
    index: 5,
    shortLabel: 'Foyer / Mandir',
    category: '02 · FOYER & MANDIR',
    title: 'Arrive through a private lift vestibule',
    description:
      'High-speed lifts open into the 01 External Foyer (8\'-9" × 20\'-0") and serene 02 Foyer/Mandir (7\'-0" × 12\'-0") finished in honed travertine and warm walnut cabinetry.',
    specs: ["7'-0\" × 12'-0\"", '01 External Foyer', 'High-Speed Lifts'],
    cameraPos: [-5.1, 1.56, -0.75],
    cameraTarget: [-7.0, 1.28, -2.95],
    mapX: 25,
    mapY: 35,
    mapAngleDeg: -130,
  },
  {
    id: 'parents-suite',
    index: 6,
    shortLabel: "Parent's Bed",
    category: "04 · PARENT'S BEDROOM",
    title: 'Tranquil lake-facing corner suite',
    description:
      'Occupying the quiet left wing (12\'-0" × 18\'-0") with uninterrupted lake views, upholstered king bed, lounge chair, and private 4A Dress & Toilet (6\'-6" × 14\'-9").',
    specs: ["12'-0\" × 18'-0\"", '4A Dress / Toilet', 'Lakefront Window'],
    cameraPos: [-8.35, 1.44, 1.15],
    cameraTarget: [-5.8, 1.15, 3.25],
    mapX: 16,
    mapY: 47,
    mapAngleDeg: 42,
  },
  {
    id: 'master-suite',
    index: 7,
    shortLabel: 'Master Bed',
    category: '10 · MASTER BEDROOM',
    title: 'Corner sanctuary in the private east wing',
    description:
      'Set in the quiet front-right corner (12\'-0" × 16\'-0") overlooking the lake canopy, featuring a channel-tufted king bed, travertine side tables, and 10A Walk-In Dress & Bath.',
    specs: ["12'-0\" × 16'-0\"", '10A Dress / Toilet', 'Lakefront Corner'],
    cameraPos: [10.3, 1.44, 1.25],
    cameraTarget: [7.6, 1.15, 3.25],
    mapX: 95,
    mapY: 48,
    mapAngleDeg: 138,
  },
  {
    id: 'master-bath',
    index: 8,
    shortLabel: 'Master Bath',
    category: '10A · MASTER DRESS & BATH',
    title: 'Travertine, brass and Grohe / Duravit luxury',
    description:
      'Floor-to-ceiling Roman travertine (7\'-0" × 14\'-0") enveloping a freestanding soaking tub, backlit floating double vanity, and frameless brushed-brass rain shower.',
    specs: ["7'-0\" × 14'-0\"", 'Grohe / Duravit', 'Freestanding Tub'],
    cameraPos: [5.8, 1.56, 5.15],
    cameraTarget: [5.8, 0.96, 2.0],
    mapX: 77,
    mapY: 75,
    mapAngleDeg: -90,
  },
];

/** Additional tour stops unlocked on all 5BE2HK + WFH Double-Height Duplex Penthouses (L08, L12, L14, L16) */
export const DUPLEX_EXTRA_STOPS: TourStop[] = [
  {
    id: 'wfh-office',
    index: 9,
    shortLabel: 'WFH Office',
    category: '03 · OFFICE (WFH) · LOWER LEVEL',
    title: 'Glass-enclosed executive work sanctuary',
    description:
      'Dedicated 8\'-0" × 11\'-3" work-from-home office positioned cleanly off the Foyer & Salon with walnut desk, ultrawide workstation, and acoustic glass partition.',
    specs: ["8'-0\" × 11'-3\"", 'Acoustic Glass', 'Lower Level'],
    cameraPos: [-1.45, 1.44, 0.65],
    cameraTarget: [-3.35, 1.05, -0.65],
    mapX: 38,
    mapY: 42,
    mapAngleDeg: -145,
  },
  {
    id: 'upper-mezzanine',
    index: 10,
    shortLabel: 'Upper Duplex',
    category: '01 · UPPER MEZZANINE & ENTERTAINMENT',
    title: 'Elevated lounge overlooking the double-height void',
    description:
      'Ascend the floating walnut & glass staircase to the 30\'-4.5" × 14\'-0" Entertainment Room, Upper Master Suite, and Sky Terrace overlooking the soaring 5.6m living void and cloud pendants.',
    specs: ["30'-4.5\" × 14'-0\"", 'Double-Ht. Overlook', 'Upper Level'],
    cameraPos: [-2.8, 4.62, -2.95],
    cameraTarget: [1.6, 3.35, 2.95],
    mapX: 36,
    mapY: 28,
    mapAngleDeg: 52,
    realRenderSrc: '/ellemento/duplex-penthouse.jpg',
    realRenderLabel: 'Real V-Ray 4K Render · Double-Height Duplex',
  },
];

export function getStopsForFloor(floor: ResidenceFloor): TourStop[] {
  return floor.isDuplex ? [...TOUR_STOPS, ...DUPLEX_EXTRA_STOPS] : TOUR_STOPS;
}
