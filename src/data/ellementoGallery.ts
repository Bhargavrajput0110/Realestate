export type RenderCategory = 'all' | 'interiors' | 'architecture' | 'amenities';

export interface ClientRenderItem {
  id: string;
  src: string;
  category: Exclude<RenderCategory, 'all'>;
  eyebrow: string;
  title: string;
  description: string;
  specs: string[];
}

export const ELLEMENTO_RENDERS: ClientRenderItem[] = [
  {
    id: 'duplex-penthouse',
    src: '/ellemento/duplex-penthouse.jpg',
    category: 'interiors',
    eyebrow: 'LEVEL 16 · SKY DUPLEX',
    title: 'Double-height sanctuary above the horizon',
    description:
      'A soaring two-story living volume crowned by sculptural cloud pendants, a full-height geometric oak feature wall, mezzanine gallery, and wraparound sunset deck.',
    specs: ['Double-Height', 'Mezzanine Gallery', 'Private Sky Deck'],
  },
  {
    id: 'living-dining',
    src: '/ellemento/living-dining.jpg',
    category: 'interiors',
    eyebrow: 'RESIDENCE INTERIORS',
    title: 'Fluted oak, travertine and warm globe light',
    description:
      'Seamless open-plan living and dining framed by architectural wood slat paneling, recessed ceiling coves, a sculptural globe chandelier, and an integrated gourmet kitchen.',
    specs: ['Open-Plan Living', 'Geometric Woodwork', 'Park & Lake Views'],
  },
  {
    id: 'panoramic-salon',
    src: '/ellemento/panoramic-salon.jpg',
    category: 'interiors',
    eyebrow: 'GRAND SALON',
    title: 'Dual lounges facing the lake and park',
    description:
      'An expansive symmetrical floorplate offering formal and informal seating zones separated by a central dining table, bathed in floor-to-ceiling natural light.',
    specs: ['Dual Aspect', 'Full-Width Glazing', 'Italian Stone Floors'],
  },
  {
    id: 'lounge-lakeview',
    src: '/ellemento/lounge-lakeview.jpg',
    category: 'interiors',
    eyebrow: 'PRIVATE TERRACE LOUNGE',
    title: 'Where the living room meets the water',
    description:
      'Channel-tufted linen seating opens directly through sliding glass onto a wood-soffit sky deck overlooking the serene lake and lush tree canopy.',
    specs: ['Lakefront Vista', 'Deep Sky Terrace', 'Wood-Clad Soffits'],
  },
  {
    id: 'balcony-sunset',
    src: '/ellemento/balcony-sunset.jpg',
    category: 'architecture',
    eyebrow: 'SKY DECKS · GOLDEN HOUR',
    title: 'Cantilevered terraces bathed in sunset light',
    description:
      'Generous private balconies with frameless glass balustrades, warm timber ceilings, and integrated planters frame unobstructed sunset panoramas.',
    specs: ['Frameless Glass', 'Timber Soffits', 'Sunset Exposure'],
  },
  {
    id: 'tower-lake',
    src: '/ellemento/tower-lake.jpg',
    category: 'architecture',
    eyebrow: 'LAKEFRONT ARCHITECTURE',
    title: 'Reflected in still water and greenery',
    description:
      'Rising serenely behind a dense green buffer along the water’s edge, Ellemento pairs timeless architectural geometry with tranquil lakeside living.',
    specs: ['18 Stories', 'Waterfront Setting', 'Green Buffer'],
  },
  {
    id: 'tower-front',
    src: '/ellemento/tower-front.jpg',
    category: 'architecture',
    eyebrow: 'SIGNATURE ELEVATION',
    title: 'Sculpted facade with carved sky gardens',
    description:
      'A crisp contemporary grid punctuated by double-height landscaped sky pockets, deep shaded verandas, and a crowned rooftop pergola.',
    specs: ['Sky Gardens', 'Grand Arrival Plaza', 'Rooftop Pergola'],
  },
  {
    id: 'podium-sports',
    src: '/ellemento/podium-sports.jpg',
    category: 'amenities',
    eyebrow: 'LANDSCAPED PODIUM',
    title: 'Palm-lined courts, lawns and family play',
    description:
      'An elevated car-free lifestyle podium featuring a dedicated multi-sport court, manicured event lawn, children’s play park, and illuminated colonnade pergolas.',
    specs: ['Multi-Sport Court', 'Kids Play Park', 'Palm Colonnade'],
  },
  {
    id: 'club-games',
    src: '/ellemento/club-games.jpg',
    category: 'amenities',
    eyebrow: 'RESIDENTS’ CLUBHOUSE',
    title: 'Indoor games lounge & social retreat',
    description:
      'Clad in warm fluted timber slats with custom graphic art panels, the residents’ lounge features air hockey, table tennis, foosball, and relaxed sofa seating.',
    specs: ['Table Tennis', 'Air Hockey', 'Social Lounge'],
  },
  {
    id: 'yoga-studio',
    src: '/ellemento/yoga-studio.jpg',
    category: 'amenities',
    eyebrow: 'SKY WELLNESS',
    title: 'Yoga pavilion opening onto a garden terrace',
    description:
      'A serene wellness and mindfulness studio framed by full-height glazing and louvered blinds that open directly onto a lush landscaped terrace lawn.',
    specs: ['Yoga & Pilates', 'Garden Terrace', 'Natural Ventilation'],
  },
];

