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

export const TOWER_CAMERA = {
  position: [23.5, 13.5, 29.5] as [number, number, number],
  target: [0, 2.2, 2.0] as [number, number, number],
};

export const DOLLHOUSE_CAMERA = {
  position: [13.2, 14.2, 13.8] as [number, number, number],
  target: [0, -0.4, 0.8] as [number, number, number],
};

/** Curated Tour Stops for 4B2HK Typical Apartment (Brochure Page 24 + Video 1:37–1:55) */
export const TOUR_STOPS: TourStop[] = [
  {
    id: 'formal-living',
    index: 1,
    shortLabel: 'Formal Living',
    category: '03 · FORMAL LIVING (4B2HK)',
    title: 'Chevron oak, travertine pedestals & olive accents',
    description:
      'Formal Living (12\'-0" × 18\'-0") pairs geometric chevron oak paneling, cream modular L-seating with olive pillows, twin travertine pedestal tables, and a freestanding charcoal TV divider.',
    specs: ["12'-0\" × 18'-0\"", 'Chevron Oak Wall', 'Freestanding TV Divider'],
    cameraPos: [-2.15, 1.55, -1.65],
    cameraTarget: [0.60, 1.35, -1.70],
    mapX: 46,
    mapY: 48,
    mapAngleDeg: 135,
    realRenderSrc: '/ellemento/panoramic-salon.jpg',
    realRenderLabel: 'Real V-Ray Render · 4B2HK Grand Salon',
  },
  {
    id: 'family-dining',
    index: 2,
    shortLabel: 'Dining & Family',
    category: '05 · FAMILY SITTING & DINING (4B2HK)',
    title: 'Terracotta velvet beneath 16 glowing opal globes',
    description:
      'A continuous 32\'-9" × 18\'-0" grand hall uniting the beveled walnut dining table, 6 terracotta velvet chairs, 16-orb linear brass chandelier, and family lounge with smoked-glass table.',
    specs: ["20'-9\" × 18'-0\"", '16-Orb Brass Chandelier', '2 White Designer Fans'],
    cameraPos: [-0.55, 1.54, 1.45],
    cameraTarget: [2.25, 1.25, 4.05],
    mapX: 47,
    mapY: 49,
    mapAngleDeg: 42,
    realRenderSrc: '/ellemento/living-dining.jpg',
    realRenderLabel: 'Real V-Ray Render · 4B2HK Living & Dining',
  },
  {
    id: 'balcony',
    index: 3,
    shortLabel: 'Big Balcony',
    category: '5A · BIG BALCONY (20\'-0" × 8\'-0")',
    title: 'Teak soffits and panoramic Sevasi lake views',
    description:
      'Step through multi-track sliding doors onto the slate-tiled cantilevered balcony with warm teak-wood plank ceiling soffits, woven rattan lounge seating, and frameless glass railings.',
    specs: ["20'-0\" × 8'-0\"", 'Teak Plank Soffit', 'Sevasi Lake Vista'],
    cameraPos: [-1.85, 1.54, 6.85],
    cameraTarget: [2.85, 1.28, 6.8],
    mapX: 41,
    mapY: 91,
    mapAngleDeg: -2,
    realRenderSrc: '/ellemento/balcony-sunset.jpg',
    realRenderLabel: 'Real V-Ray Render · Sunset Balcony',
  },
  {
    id: 'kitchen',
    index: 4,
    shortLabel: 'Kitchen',
    category: '06 · MODULAR KITCHEN (14\'-7.5" × 12\'-0")',
    title: 'Handleless walnut, quartz & white mosaic tile',
    description:
      'Sleek vertical-grain walnut cabinetry with matte white quartz U-counters, off-white square tile backsplash with warm under-cabinet LED strips, plus 6A Wash/Utility and 6B Store.',
    specs: ["14'-7.5\" × 12'-0\"", '6A Wash / Utility', '6B Store'],
    cameraPos: [0.25, 1.54, -0.35],
    cameraTarget: [-2.85, 1.18, -3.55],
    mapX: 51,
    mapY: 38,
    mapAngleDeg: -135,
  },
  {
    id: 'foyer',
    index: 5,
    shortLabel: 'Foyer / Lift',
    category: '01 & 02 · PRIVATE LIFT FOYER & MANDIR',
    title: 'Private residential lift vestibule',
    description:
      'Dedicated residential lift opens directly into 01 External Foyer (8\'-9" × 20\'-0") and serene 02 Foyer/Mandir (7\'-0" × 12\'-0") with walnut credenza and separate service entrance.',
    specs: ["8'-9\" × 20'-0\"", 'Private Lift', '07 Domestic Help'],
    cameraPos: [-5.15, 1.54, -0.85],
    cameraTarget: [-7.0, 1.25, -2.95],
    mapX: 25,
    mapY: 35,
    mapAngleDeg: -130,
  },
  {
    id: 'parents-suite',
    index: 6,
    shortLabel: "Parent's Bed",
    category: "04 · PARENT'S BEDROOM (12'-0\" × 18'-0\")",
    title: 'Tranquil lake-facing corner suite',
    description:
      'Occupying the serene west wing with lake views, upholstered king bed, full-height wardrobe, and private 4A Walk-In Dress & Toilet (6\'-6" × 14\'-9").',
    specs: ["12'-0\" × 18'-0\"", '4A Dress / Toilet', 'Lakefront Corner'],
    cameraPos: [-8.25, 1.48, 1.25],
    cameraTarget: [-5.95, 1.15, 3.25],
    mapX: 16,
    mapY: 47,
    mapAngleDeg: 42,
  },
  {
    id: 'guest-suite',
    index: 7,
    shortLabel: 'Guest Bed',
    category: '09 · GUEST BEDROOM (11\'-0" × 14\'-0")',
    title: 'Private central-core guest sanctuary',
    description:
      'Entered cleanly off the central dining corridor (11\'-0" × 14\'-0") with upholstered bed, woven rug, and private 9A Attached Toilet (5\'-0" × 8\'-0").',
    specs: ["11'-0\" × 14'-0\"", '9A Attached Bath', 'Corridor Access'],
    cameraPos: [1.55, 1.48, -1.25],
    cameraTarget: [2.85, 1.1, -4.15],
    mapX: 57,
    mapY: 31,
    mapAngleDeg: -65,
  },
  {
    id: 'master-suite',
    index: 8,
    shortLabel: 'Master Bed',
    category: '10 · MASTER BEDROOM (12\'-0" × 16\'-0")',
    title: 'Private east-wing lakefront suite',
    description:
      'Set in the quiet front-right corner overlooking Sevasi Lake with upholstered king bed, twin travertine nightstands, lounge chair, and partitioned 10A Master Dress & Bath.',
    specs: ["12'-0\" × 16'-0\"", '10A Dress / Bath', 'East Lake View'],
    cameraPos: [10.15, 1.48, 1.35],
    cameraTarget: [7.75, 1.15, 3.25],
    mapX: 94,
    mapY: 48,
    mapAngleDeg: 138,
  },
];

/** Completely Distinct Curated Tour Stops for 5BE2HK + WFH Double-Height Duplex Penthouse (Brochure Pages 25–26 + Video 1:27–1:35, 1:57) */
export const TOUR_STOPS_5BHK_DUPLEX: TourStop[] = [
  {
    id: 'duplex-salon',
    index: 1,
    shortLabel: '2-Ht. Salon',
    category: '04 & 05 · DOUBLE-HEIGHT LIVING & DINING (5.85m)',
    title: 'Floating cloud pendants, sculpted teak & aqua velvet',
    description:
      'Soaring 5.85m double-height void with 2-storey sculpted vertical teak slats, 6 suspended organic teardrop pendants, greige sectional with royal-blue pillows, tiered travertine/marble coffee table, and oval walnut dining with 6 aqua velvet chairs.',
    specs: ['5.85m Double-Ht.', '6 Teardrop Pendants', 'Aqua Velvet Dining'],
    cameraPos: [-3.95, 1.62, 1.35],
    cameraTarget: [1.85, 1.95, 3.65],
    mapX: 32,
    mapY: 48,
    mapAngleDeg: 22,
    realRenderSrc: '/ellemento/duplex-penthouse.jpg',
    realRenderLabel: 'Real V-Ray Render · 5BE2HK Double-Height Duplex',
  },
  {
    id: 'duplex-sky-terrace',
    index: 2,
    shortLabel: 'Sky Terrace',
    category: '5A · DOUBLE-HEIGHT SKY TERRACE (32\'-9" × 8\'-0")',
    title: 'Two-storey ornamental trees & teak outdoor lounge',
    description:
      'Cantilevered 32\'-9" wide double-height sky terrace framed by full-height multi-trunk ornamental trees in bronze planters, teak outdoor sofa & woven armchairs, and panoramic sunset views.',
    specs: ["32'-9\" × 8'-0\"", '2-Storey Trees', 'Teak Lounge Deck'],
    cameraPos: [-3.15, 1.56, 6.85],
    cameraTarget: [2.85, 1.55, 6.8],
    mapX: 36,
    mapY: 91,
    mapAngleDeg: -2,
    realRenderSrc: '/ellemento/balcony-sunset.jpg',
    realRenderLabel: 'Real V-Ray Render · Duplex Sky Terrace',
  },
  {
    id: 'duplex-kitchen',
    index: 3,
    shortLabel: 'Open Kitchen',
    category: '07 · DUPLEX OPEN KITCHEN (14\'-7.5" × 11\'-7.5")',
    title: 'Walnut cabinetry tucked beneath the teak mezzanine soffit',
    description:
      'Handleless walnut kitchen with vertical fluted white tile backsplash, backlit display shelving, and white quartz breakfast island opening cleanly toward the double-height dining hall.',
    specs: ["14'-7.5\" × 11'-7.5\"", 'Quartz Island', 'Teak Mezzanine Soffit'],
    cameraPos: [2.35, 1.52, -0.45],
    cameraTarget: [-0.35, 1.15, -3.75],
    mapX: 60,
    mapY: 37,
    mapAngleDeg: -128,
  },
  {
    id: 'duplex-wfh',
    index: 4,
    shortLabel: 'WFH Office',
    category: '03 · OFFICE (WFH) · LOWER LEVEL (8\'-0" × 11\'-3")',
    title: 'Glass-enclosed executive work sanctuary',
    description:
      'Positioned per Brochure Page 25 right between the Foyer & Open Kitchen, featuring acoustic glass partitions, custom walnut executive desk, ultrawide monitor, and private internal lift access.',
    specs: ["8'-0\" × 11'-3\"", 'Acoustic Glass', '12 Lift Provision'],
    cameraPos: [-3.45, 1.52, 0.2],
    cameraTarget: [-3.55, 1.02, -2.55],
    mapX: 34,
    mapY: 41,
    mapAngleDeg: -90,
  },
  {
    id: 'duplex-stairs',
    index: 5,
    shortLabel: 'Staircase',
    category: 'INTERNAL FLOATING WALNUT STAIRCASE',
    title: 'Tucked cleanly inside the rear architectural core',
    description:
      'Dual steel stringers with 13 floating solid walnut treads rising smoothly from the rear corridor up to the Upper Mezzanine—leaving the entire double-height living/dining salon completely unobstructed.',
    specs: ['13 Walnut Treads', 'Rear Core Shaft', 'Climbable in Free Walk'],
    cameraPos: [3.92, 1.55, 0.35],
    cameraTarget: [3.92, 2.25, -3.55],
    mapX: 68,
    mapY: 42,
    mapAngleDeg: -90,
  },
  {
    id: 'upper-mezzanine',
    index: 6,
    shortLabel: 'Upper Lounge',
    category: '01 · UPPER MEZZANINE & ENTERTAINMENT (30\'-4.5" × 14\'-0")',
    title: 'Cantilevered glass gallery overlooking the 5.85m void',
    description:
      'Walk along the 4\'-9" frameless glass mezzanine overlook with bronze top rail, looking straight down across the 6 floating teardrop pendants, or relax in the 85" cinema entertainment lounge.',
    specs: ["30'-4.5\" × 14'-0\"", 'Glass Overlook', '85" Home Theatre'],
    cameraPos: [-2.45, 4.82, -1.95],
    cameraTarget: [1.65, 3.65, 3.15],
    mapX: 39,
    mapY: 28,
    mapAngleDeg: 52,
    realRenderSrc: '/ellemento/duplex-penthouse.jpg',
    realRenderLabel: 'Real V-Ray Render · Mezzanine Overlook',
  },
  {
    id: 'upper-master',
    index: 7,
    shortLabel: 'Upper Master',
    category: '05 · UPPER MASTER SUITE (12\'-0" × 20\'-0")',
    title: 'Elevated penthouse master suite & private bath',
    description:
      'Expansive upper-level primary sanctuary in the quiet east wing featuring aqua & boucle palette, private 5A Walk-In Dress/Toilet, and seamless access to the mezzanine gallery.',
    specs: ["12'-0\" × 20'-0\"", '5A Dress / Toilet', 'Upper Level'],
    cameraPos: [6.45, 4.82, -0.75],
    cameraTarget: [8.65, 4.25, -3.15],
    mapX: 79,
    mapY: 36,
    mapAngleDeg: -45,
  },
  {
    id: 'upper-kids',
    index: 8,
    shortLabel: "Upper Kid's",
    category: "03 · UPPER KID'S SUITE (12'-0\" × 18'-0\")",
    title: 'Backlit horizontal headboard niche & serene views',
    description:
      'Inspired by the official sunset elevation render: crisp white backlit headboard niche, modern coastal palette, and attached 3A Dress & Toilet.',
    specs: ["12'-0\" × 18'-0\"", 'Backlit Niche', '3A Dress / Bath'],
    cameraPos: [-6.45, 4.82, -1.25],
    cameraTarget: [-8.55, 4.25, -3.35],
    mapX: 20,
    mapY: 32,
    mapAngleDeg: -135,
  },
];

export function getStopsForFloor(floor: ResidenceFloor): TourStop[] {
  return floor.isDuplex ? TOUR_STOPS_5BHK_DUPLEX : TOUR_STOPS;
}
