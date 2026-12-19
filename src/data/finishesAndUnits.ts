export type FlooringFinish = 'travertine' | 'herringbone' | 'sand-marble';
export type WoodFinish = 'natural-oak' | 'dark-walnut';

export interface FinishOption<T extends string> {
  id: T;
  label: string;
  subtitle: string;
  swatch: string;
}

export const FLOORING_OPTIONS: FinishOption<FlooringFinish>[] = [
  {
    id: 'travertine',
    label: 'Ivory Travertine',
    subtitle: 'Italian large-format vitrified stone',
    swatch: 'linear-gradient(135deg, #eee7db 0%, #d8cdbc 100%)',
  },
  {
    id: 'herringbone',
    label: 'Herringbone Oak',
    subtitle: 'European satin parquet flooring',
    swatch: 'linear-gradient(135deg, #c79e72 0%, #8f6841 100%)',
  },
  {
    id: 'sand-marble',
    label: 'Warm Sand Marble',
    subtitle: 'Book-matched honed Calacatta',
    swatch: 'linear-gradient(135deg, #f8f5ef 0%, #cfc6b8 100%)',
  },
];

export const WOOD_OPTIONS: FinishOption<WoodFinish>[] = [
  {
    id: 'natural-oak',
    label: 'Natural Oak',
    subtitle: 'Ellemento signature chevron oak',
    swatch: 'linear-gradient(135deg, #cfa982 0%, #9b7752 100%)',
  },
  {
    id: 'dark-walnut',
    label: 'Smoked Walnut',
    subtitle: 'Deep fluted American walnut',
    swatch: 'linear-gradient(135deg, #694730 0%, #362115 100%)',
  },
];

export type UnitCode = 'A' | 'B' | 'C' | 'D' | 'AB' | 'CD';
export type UnitStatus = 'Available' | 'Reserved' | 'Sold';

export interface FloorUnitInfo {
  code: UnitCode;
  wing: 'Lake Side' | '24m Road Side';
  status: UnitStatus;
  totalSqft: string;
  reraCarpetSqft: string;
  parking: string;
}

/** Realistic Unit A/B/C/D availability matrix across selectable floors (Brochure Pages 15 & 24–27) */
export const FLOOR_UNIT_INVENTORY: Record<string, FloorUnitInfo[]> = {
  'level-05': [
    { code: 'A', wing: 'Lake Side', status: 'Available', totalSqft: '2,834 SQFT', reraCarpetSqft: '2,290 SQFT', parking: '3 Cars' },
    { code: 'B', wing: 'Lake Side', status: 'Reserved', totalSqft: '2,834 SQFT', reraCarpetSqft: '2,290 SQFT', parking: '3 Cars' },
    { code: 'C', wing: '24m Road Side', status: 'Available', totalSqft: '2,792 SQFT', reraCarpetSqft: '2,290 SQFT', parking: '3 Cars' },
    { code: 'D', wing: '24m Road Side', status: 'Sold', totalSqft: '2,792 SQFT', reraCarpetSqft: '2,290 SQFT', parking: '3 Cars' },
  ],
  'level-08': [
    { code: 'A', wing: 'Lake Side', status: 'Available', totalSqft: '5,015 SQFT', reraCarpetSqft: '3,975 SQFT', parking: '4 Cars' },
    { code: 'B', wing: 'Lake Side', status: 'Sold', totalSqft: '5,015 SQFT', reraCarpetSqft: '3,975 SQFT', parking: '4 Cars' },
    { code: 'C', wing: '24m Road Side', status: 'Available', totalSqft: '5,015 SQFT', reraCarpetSqft: '3,975 SQFT', parking: '4 Cars' },
    { code: 'D', wing: '24m Road Side', status: 'Reserved', totalSqft: '5,015 SQFT', reraCarpetSqft: '3,975 SQFT', parking: '4 Cars' },
  ],
  'level-12': [
    { code: 'A', wing: 'Lake Side', status: 'Reserved', totalSqft: '5,015 SQFT', reraCarpetSqft: '3,975 SQFT', parking: '4 Cars' },
    { code: 'B', wing: 'Lake Side', status: 'Sold', totalSqft: '5,015 SQFT', reraCarpetSqft: '3,975 SQFT', parking: '4 Cars' },
    { code: 'C', wing: '24m Road Side', status: 'Available', totalSqft: '5,015 SQFT', reraCarpetSqft: '3,975 SQFT', parking: '4 Cars' },
    { code: 'D', wing: '24m Road Side', status: 'Sold', totalSqft: '5,015 SQFT', reraCarpetSqft: '3,975 SQFT', parking: '4 Cars' },
  ],
  'level-14': [
    { code: 'A', wing: 'Lake Side', status: 'Available', totalSqft: '5,725 SQFT', reraCarpetSqft: '4,556 SQFT', parking: '4 Cars' },
    { code: 'B', wing: 'Lake Side', status: 'Available', totalSqft: '5,725 SQFT', reraCarpetSqft: '4,556 SQFT', parking: '4 Cars' },
    { code: 'C', wing: '24m Road Side', status: 'Reserved', totalSqft: '5,725 SQFT', reraCarpetSqft: '4,556 SQFT', parking: '4 Cars' },
    { code: 'D', wing: '24m Road Side', status: 'Sold', totalSqft: '5,725 SQFT', reraCarpetSqft: '4,556 SQFT', parking: '4 Cars' },
  ],
  'level-16': [
    { code: 'A', wing: 'Lake Side', status: 'Reserved', totalSqft: '5,725 SQFT', reraCarpetSqft: '4,556 SQFT', parking: '4 Cars' },
    { code: 'B', wing: 'Lake Side', status: 'Available', totalSqft: '5,725 SQFT', reraCarpetSqft: '4,556 SQFT', parking: '4 Cars' },
    { code: 'C', wing: '24m Road Side', status: 'Sold', totalSqft: '5,725 SQFT', reraCarpetSqft: '4,556 SQFT', parking: '4 Cars' },
    { code: 'D', wing: '24m Road Side', status: 'Available', totalSqft: '5,725 SQFT', reraCarpetSqft: '4,556 SQFT', parking: '4 Cars' },
  ],
  'level-20': [
    { code: 'AB', wing: 'Lake Side', status: 'Available', totalSqft: '6,180 SQFT', reraCarpetSqft: '4,985 SQFT', parking: '5 Cars' },
    { code: 'CD', wing: '24m Road Side', status: 'Reserved', totalSqft: '6,180 SQFT', reraCarpetSqft: '4,985 SQFT', parking: '5 Cars' },
  ],
};

export type LandmarkCategory = 'all' | 'education' | 'healthcare' | 'lifestyle' | 'transit';

export interface SevasiLandmark {
  id: string;
  name: string;
  category: Exclude<LandmarkCategory, 'all'>;
  driveTime: string;
  distance: string;
  note: string;
  /** SVG coordinates (0..100, 0..64) matching Brochure Page 30 Key Plan */
  x: number;
  y: number;
}

export const SEVASI_LANDMARKS: SevasiLandmark[] = [
  {
    id: 'nalanda',
    name: 'Nalanda International School',
    category: 'education',
    driveTime: '2 min',
    distance: '0.9 km',
    note: 'Premier K–12 campus right off Sevasi main avenue.',
    x: 22,
    y: 26,
  },
  {
    id: 'decathlon',
    name: 'Decathlon Sports Sevasi',
    category: 'lifestyle',
    driveTime: '3 min',
    distance: '1.4 km',
    note: 'Flagship outdoor sports & fitness destination.',
    x: 29,
    y: 15,
  },
  {
    id: 'global-discovery',
    name: 'Global Discovery School',
    category: 'education',
    driveTime: '4 min',
    distance: '1.8 km',
    note: 'International curriculum school in Sevasi.',
    x: 11,
    y: 23,
  },
  {
    id: 'navrachana',
    name: 'Navrachana University',
    category: 'education',
    driveTime: '6 min',
    distance: '3.2 km',
    note: 'Leading private university along Vasna–Bhayli road.',
    x: 36,
    y: 48,
  },
  {
    id: 'gotri-circle',
    name: 'Gotri Circle',
    category: 'transit',
    driveTime: '7 min',
    distance: '3.6 km',
    note: 'Primary arterial junction connecting West Vadodara.',
    x: 56,
    y: 22,
  },
  {
    id: 'vardaan',
    name: 'Vardaan Hospital',
    category: 'healthcare',
    driveTime: '7 min',
    distance: '3.8 km',
    note: 'Multi-specialty healthcare along Gotri–Sevasi corridor.',
    x: 53,
    y: 35,
  },
  {
    id: 'sterling',
    name: 'Sterling Hospital',
    category: 'healthcare',
    driveTime: '9 min',
    distance: '4.6 km',
    note: 'Tertiary multi-specialty hospital near Race Course.',
    x: 75,
    y: 28,
  },
  {
    id: 'inox',
    name: 'INOX Race Course & Chakli Circle',
    category: 'lifestyle',
    driveTime: '12 min',
    distance: '5.8 km',
    note: 'Fine dining, cinema, and central Vadodara business hub.',
    x: 84,
    y: 25,
  },
];

