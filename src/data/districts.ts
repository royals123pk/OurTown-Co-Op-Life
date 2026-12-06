import { CityPlot, DistrictId } from '../types/game';

export interface DistrictDefinition {
  id: DistrictId;
  name: string;
  subtitle: string;
  unlockLevel: number;
  unlockCashCost: number;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  color: string;
  description: string;
}

export const DISTRICTS: DistrictDefinition[] = [
  {
    id: 'blossom_lane',
    name: 'Blossom Lane',
    subtitle: 'Starter Couple Neighbourhood',
    unlockLevel: 1,
    unlockCashCost: 0,
    bounds: { minX: -42, maxX: 0, minZ: -42, maxZ: 0 },
    color: '#fb7185',
    description:
      'Your cozy tree-lined residential neighbourhood featuring your gifted Dream Villa, first apartments, cafe, and park.'
  },
  {
    id: 'harmony_square',
    name: 'Harmony Square',
    subtitle: 'Civic, School & Transit Hub',
    unlockLevel: 3,
    unlockCashCost: 2500,
    bounds: { minX: 0, maxX: 44, minZ: -42, maxZ: 0 },
    color: '#34d399',
    description:
      'A lively community square with supermarkets, school, hospital, police station, fire station, and electric bus terminal.'
  },
  {
    id: 'midtown_market',
    name: 'Midtown Market',
    subtitle: 'Shopping Mall & Entertainment District',
    unlockLevel: 5,
    unlockCashCost: 6500,
    bounds: { minX: -42, maxX: 0, minZ: 0, maxZ: 44 },
    color: '#f59e0b',
    description:
      'Bustling retail avenue with Metro Grand Mall, Starlight Multiplex, food courts, commercial plazas, and emerald villas.'
  },
  {
    id: 'university_heights',
    name: 'University Heights',
    subtitle: 'College Campus & Central Park',
    unlockLevel: 6,
    unlockCashCost: 10500,
    bounds: { minX: 0, maxX: 44, minZ: 0, maxZ: 44 },
    color: '#60a5fa',
    description:
      'Home to Metro Tech University, student clubs, festival grounds, and Central Metropolitan Park.'
  },
  {
    id: 'nexus_corporate',
    name: 'Nexus Corporate Mile',
    subtitle: 'IT Parks & Skyscraper Skyline',
    unlockLevel: 8,
    unlockCashCost: 16000,
    bounds: { minX: -42, maxX: 0, minZ: 44, maxZ: 88 },
    color: '#818cf8',
    description:
      'High-rise corporate district with Nexus Tech IT Park, Apex Global Tower, and Skyline Penthouse residences.'
  },
  {
    id: 'skyport_bay',
    name: 'Skyport Waterfront',
    subtitle: 'Resorts, Fine Dining & Airport',
    unlockLevel: 8,
    unlockCashCost: 20000,
    bounds: { minX: 0, maxX: 44, minZ: 44, maxZ: 88 },
    color: '#38bdf8',
    description:
      'Scenic coastal gateway featuring Grand Azure Resort, CloudNine Rooftop Bistro, and Skyport International Airport.'
  }
];

export const DISTRICT_MAP: Record<DistrictId, DistrictDefinition> = Object.fromEntries(
  DISTRICTS.map((d) => [d.id, d])
) as Record<DistrictId, DistrictDefinition>;

/**
 * Curated urban plots aligned cleanly along the 3D metropolitan avenue & cross-street grid.
 * Main avenues run at X = 0, Z = 0, Z = 44, and secondary streets at X = +/-22, Z = +/-22, Z = 66.
 */
export const CITY_PLOTS: CityPlot[] = [
  // BLOSSOM LANE (minX -42..0, minZ -42..0)
  {
    id: 'plot_blossom_villa',
    district: 'blossom_lane',
    x: -11,
    z: -11,
    width: 8,
    depth: 8,
    rotation: 0,
    label: 'Dream Villa Plot',
    suggestedCategory: 'residential'
  },
  {
    id: 'plot_blossom_apt_1',
    district: 'blossom_lane',
    x: -31,
    z: -11,
    width: 8,
    depth: 7,
    rotation: 0,
    label: 'Blossom Apt Lot A',
    suggestedCategory: 'residential'
  },
  {
    id: 'plot_blossom_cafe',
    district: 'blossom_lane',
    x: -11,
    z: -31,
    width: 7,
    depth: 6,
    rotation: 0,
    label: 'Corner Cafe Lot',
    suggestedCategory: 'food'
  },
  {
    id: 'plot_blossom_park',
    district: 'blossom_lane',
    x: -31,
    z: -31,
    width: 8,
    depth: 7,
    rotation: 0,
    label: 'Blossom Park Lot',
    suggestedCategory: 'entertainment'
  },
  {
    id: 'plot_blossom_civic',
    district: 'blossom_lane',
    x: -21,
    z: -11,
    width: 7,
    depth: 6,
    rotation: 0,
    label: 'Neighbourhood Hub Lot',
    suggestedCategory: 'civic'
  },
  {
    id: 'plot_blossom_clinic',
    district: 'blossom_lane',
    x: -21,
    z: -31,
    width: 7,
    depth: 6,
    rotation: 0,
    label: 'Wellness Clinic Lot',
    suggestedCategory: 'healthcare'
  },

  // HARMONY SQUARE (minX 0..44, minZ -42..0)
  {
    id: 'plot_harmony_market',
    district: 'harmony_square',
    x: 11,
    z: -11,
    width: 9,
    depth: 7,
    rotation: 0,
    label: 'Harmony Retail Lot',
    suggestedCategory: 'commercial'
  },
  {
    id: 'plot_harmony_school',
    district: 'harmony_square',
    x: 32,
    z: -11,
    width: 9,
    depth: 8,
    rotation: 0,
    label: 'Academy Campus Lot',
    suggestedCategory: 'education'
  },
  {
    id: 'plot_harmony_hospital',
    district: 'harmony_square',
    x: 11,
    z: -31,
    width: 9,
    depth: 8,
    rotation: 0,
    label: 'Metro Hospital Lot',
    suggestedCategory: 'healthcare'
  },
  {
    id: 'plot_harmony_lofts',
    district: 'harmony_square',
    x: 32,
    z: -31,
    width: 9,
    depth: 7,
    rotation: 0,
    label: 'Sunset Lofts Lot',
    suggestedCategory: 'residential'
  },
  {
    id: 'plot_harmony_police',
    district: 'harmony_square',
    x: 21,
    z: -11,
    width: 7,
    depth: 6,
    rotation: 0,
    label: 'Safety HQ Lot',
    suggestedCategory: 'civic'
  },
  {
    id: 'plot_harmony_transit',
    district: 'harmony_square',
    x: 21,
    z: -31,
    width: 8,
    depth: 6,
    rotation: 0,
    label: 'Bus Terminal Lot',
    suggestedCategory: 'transit'
  },

  // MIDTOWN MARKET (minX -42..0, minZ 0..44)
  {
    id: 'plot_midtown_mall',
    district: 'midtown_market',
    x: -12,
    z: 12,
    width: 11,
    depth: 10,
    rotation: 0,
    label: 'Grand Mall Plaza',
    suggestedCategory: 'commercial'
  },
  {
    id: 'plot_midtown_cinema',
    district: 'midtown_market',
    x: -32,
    z: 12,
    width: 9,
    depth: 8,
    rotation: 0,
    label: 'Multiplex Cinema Lot',
    suggestedCategory: 'entertainment'
  },
  {
    id: 'plot_midtown_food',
    district: 'midtown_market',
    x: -12,
    z: 33,
    width: 9,
    depth: 7,
    rotation: 0,
    label: 'Food Court Plaza',
    suggestedCategory: 'food'
  },
  {
    id: 'plot_midtown_villas',
    district: 'midtown_market',
    x: -32,
    z: 33,
    width: 10,
    depth: 9,
    rotation: 0,
    label: 'Emerald Villas Estate',
    suggestedCategory: 'residential'
  },
  {
    id: 'plot_midtown_metro',
    district: 'midtown_market',
    x: -22,
    z: 22,
    width: 9,
    depth: 8,
    rotation: 0,
    label: 'Central Metro Hub',
    suggestedCategory: 'transit'
  },

  // UNIVERSITY HEIGHTS (minX 0..44, minZ 0..44)
  {
    id: 'plot_uni_campus',
    district: 'university_heights',
    x: 15,
    z: 14,
    width: 12,
    depth: 11,
    rotation: 0,
    label: 'University Main Quad',
    suggestedCategory: 'education'
  },
  {
    id: 'plot_uni_park',
    district: 'university_heights',
    x: 33,
    z: 14,
    width: 10,
    depth: 9,
    rotation: 0,
    label: 'Central Metro Park',
    suggestedCategory: 'entertainment'
  },
  {
    id: 'plot_uni_dorm_lofts',
    district: 'university_heights',
    x: 14,
    z: 34,
    width: 9,
    depth: 8,
    rotation: 0,
    label: 'Campus Residences',
    suggestedCategory: 'residential'
  },
  {
    id: 'plot_uni_fire',
    district: 'university_heights',
    x: 33,
    z: 34,
    width: 8,
    depth: 7,
    rotation: 0,
    label: 'North Civic Lot',
    suggestedCategory: 'civic'
  },

  // NEXUS CORPORATE MILE (minX -42..0, minZ 44..88)
  {
    id: 'plot_nexus_it',
    district: 'nexus_corporate',
    x: -13,
    z: 56,
    width: 11,
    depth: 9,
    rotation: 0,
    label: 'Nexus IT Campus',
    suggestedCategory: 'corporate'
  },
  {
    id: 'plot_nexus_apex',
    district: 'nexus_corporate',
    x: -32,
    z: 56,
    width: 10,
    depth: 10,
    rotation: 0,
    label: 'Apex Tower Lot',
    suggestedCategory: 'corporate'
  },
  {
    id: 'plot_nexus_penthouse',
    district: 'nexus_corporate',
    x: -13,
    z: 76,
    width: 10,
    depth: 10,
    rotation: 0,
    label: 'Skyline Penthouse Lot',
    suggestedCategory: 'residential'
  },
  {
    id: 'plot_nexus_plaza',
    district: 'nexus_corporate',
    x: -32,
    z: 76,
    width: 9,
    depth: 9,
    rotation: 0,
    label: 'Corporate Plaza Lot',
    suggestedCategory: 'commercial'
  },

  // SKYPORT WATERFRONT (minX 0..44, minZ 44..88)
  {
    id: 'plot_skyport_hotel',
    district: 'skyport_bay',
    x: 12,
    z: 56,
    width: 10,
    depth: 9,
    rotation: 0,
    label: 'Azure Resort Lot',
    suggestedCategory: 'entertainment'
  },
  {
    id: 'plot_skyport_bistro',
    district: 'skyport_bay',
    x: 32,
    z: 56,
    width: 8,
    depth: 8,
    rotation: 0,
    label: 'Bay Bistro Lot',
    suggestedCategory: 'food'
  },
  {
    id: 'plot_skyport_airport',
    district: 'skyport_bay',
    x: 22,
    z: 76,
    width: 13,
    depth: 11,
    rotation: 0,
    label: 'International Airport Terminal',
    suggestedCategory: 'transit'
  }
];

export const PLOT_MAP: Record<string, CityPlot> = Object.fromEntries(CITY_PLOTS.map((p) => [p.id, p]));
