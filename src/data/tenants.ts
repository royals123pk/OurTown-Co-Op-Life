import { AvatarConfig, RoomFurnitureItem, TenantProfile } from '../types/game';

export const ROOM_FURNITURE: RoomFurnitureItem[] = [
  { id: 'bed_cozy', name: 'Scandinavian Bed', slot: 'bed', cashCost: 350, diamondCost: 0, comfortBonus: 14, rentBonus: 55, icon: '🛏️' },
  { id: 'bed_luxury', name: 'Cloud King Suite Bed', slot: 'bed', cashCost: 900, diamondCost: 4, comfortBonus: 26, rentBonus: 130, icon: '👑' },
  { id: 'sofa_pastel', name: 'Pastel Lounge Sofa', slot: 'sofa', cashCost: 300, diamondCost: 0, comfortBonus: 12, rentBonus: 45, icon: '🛋️' },
  { id: 'kitchen_compact', name: 'Modern Kitchenette', slot: 'kitchen', cashCost: 480, diamondCost: 0, comfortBonus: 16, rentBonus: 70, icon: '🍳' },
  { id: 'desk_study', name: 'Creator Work Desk', slot: 'desk', cashCost: 400, diamondCost: 0, comfortBonus: 14, rentBonus: 60, icon: '💻' },
  { id: 'climate_ac', name: 'Smart Inverter AC', slot: 'climate', cashCost: 520, diamondCost: 0, comfortBonus: 18, rentBonus: 80, icon: '❄️' },
  { id: 'media_tv', name: '4K OLED Smart TV', slot: 'media', cashCost: 650, diamondCost: 0, comfortBonus: 16, rentBonus: 85, icon: '📺' },
  { id: 'balcony_garden', name: 'Balcony Herb Garden', slot: 'balcony', cashCost: 280, diamondCost: 0, comfortBonus: 10, rentBonus: 40, icon: '🪴' },
  { id: 'decor_neon', name: 'Designer Rug & Art', slot: 'decor', cashCost: 450, diamondCost: 3, comfortBonus: 15, rentBonus: 75, icon: '🖼️' }
];

export const FURNITURE_MAP: Record<string, RoomFurnitureItem> = Object.fromEntries(
  ROOM_FURNITURE.map((f) => [f.id, f])
);

const FIRST_NAMES = [
  'Aarav', 'Maya', 'Liam', 'Zoe', 'Noah', 'Sana', 'Leo', 'Priya', 'Ethan', 'Chloe',
  'Rohan', 'Elena', 'Marcus', 'Hana', 'Julian', 'Nadia', 'Lucas', 'Kiara', 'Daniel', 'Ivy'
];
const LAST_NAMES = [
  'Sharma', 'Lin', 'Carter', 'Patel', 'Kim', 'Rivera', 'Brooks', 'Tanaka', 'Mehta', 'Foster',
  'Chen', 'Vance', 'Kapoor', 'Silva', 'Wright', 'Park'
];

const OCCUPATIONS: TenantProfile['occupation'][] = [
  'Software Engineer',
  'College Student',
  'Pastry Chef',
  'Medical Resident',
  'UX Designer',
  'Film Director',
  'Fitness Coach',
  'Startup Founder',
  'Music Producer',
  'Architect'
];

const PERSONALITIES: TenantProfile['personality'][] = [
  'Neat Freak',
  'Night Owl',
  'Social Butterfly',
  'Bookworm',
  'Foodie',
  'Eco Minimalist'
];

const FAMILY_BACKGROUNDS = [
  'Moved from a coastal town for a fresh start.',
  'Lives with a golden retriever pup and calls mom every Sunday.',
  'First-generation university scholar building a career in the city.',
  'Grew up in a family of bakers and loves sharing warm croissants.',
  'Close-knit twin siblings who often visit on weekends.',
  'Quiet artist raised in a hillside studio.'
];

const LIFESTYLES = [
  'Morning jogs, iced matcha, and weekend farmers markets.',
  'Late-night coding sprints with lo-fi playlists.',
  'Hosts cozy board-game nights and cooks healthy meals.',
  'Commutes by metro and reads sci-fi novels in parks.',
  'Gym enthusiast who loves spotless minimalist spaces.',
  'Cinema buff who never misses Friday premieres.'
];

const SKIN_TONES = ['#f9d6b8', '#f0c097', '#d89b6c', '#b47448', '#7d4a2d', '#fde2cc'];
const HAIR_COLORS = ['#1e293b', '#451a03', '#92400e', '#d97706', '#ec4899', '#3b82f6'];
const OUTFIT_COLORS = ['#fb7185', '#38bdf8', '#34d399', '#a78bfa', '#f59e0b', '#f43f5e', '#14b8a6'];
const HAIR_STYLES: AvatarConfig['hairStyle'][] = ['crop', 'bob', 'ponytail', 'curly', 'buns', 'fade'];
const OUTFIT_STYLES: AvatarConfig['outfitStyle'][] = ['casual', 'business', 'sporty', 'hoodie', 'college'];
const ACCESSORIES: AvatarConfig['accessory'][] = ['none', 'glasses', 'cap', 'headphones'];

function pick<T>(arr: T[], seed: number): T {
  return arr[Math.abs(seed) % arr.length];
}

export function generateTenantProfile(seed: number, buildingTier = 1): TenantProfile {
  const first = pick(FIRST_NAMES, seed * 7 + 3);
  const last = pick(LAST_NAMES, seed * 13 + 5);
  const occupation = pick(OCCUPATIONS, seed * 11 + 2);
  const personality = pick(PERSONALITIES, seed * 17 + 1);
  const baseRent = 140 + buildingTier * 65 + (seed % 5) * 25;

  return {
    id: `tenant_${seed}_${Math.abs(seed * 31) % 9999}`,
    name: `${first} ${last}`,
    age: 21 + (seed % 16),
    occupation,
    personality,
    familyBackground: pick(FAMILY_BACKGROUNDS, seed * 5 + 1),
    lifestyle: pick(LIFESTYLES, seed * 3 + 2),
    maxRentBudget: Math.round(baseRent * 1.45),
    baseRentPerMin: baseRent,
    avatar: {
      skinTone: pick(SKIN_TONES, seed),
      hairStyle: pick(HAIR_STYLES, seed + 2),
      hairColor: pick(HAIR_COLORS, seed + 4),
      outfitStyle: pick(OUTFIT_STYLES, seed + 1),
      outfitColor: pick(OUTFIT_COLORS, seed + 3),
      pantsColor: seed % 2 === 0 ? '#1e293b' : '#334155',
      accessory: pick(ACCESSORIES, seed + 5)
    },
    bio: `${occupation} • ${personality}. Looking for a warm, well-maintained apartment in a lively neighbourhood.`
  };
}

export const TENANT_REQUEST_TEMPLATES = [
  {
    kind: 'request' as const,
    title: 'Upgrade Wi-Fi & Smart Lock',
    description: 'Requests fiber Wi-Fi router tuning for remote work calls.',
    rewardCash: 260,
    rewardDiamonds: 2,
    satisfactionImpact: 12
  },
  {
    kind: 'complaint' as const,
    title: 'Leaky Kitchen Faucet',
    description: 'Kitchen sink is dripping slightly—needs a quick plumbing fix.',
    rewardCash: 220,
    rewardDiamonds: 1,
    satisfactionImpact: 14
  },
  {
    kind: 'request' as const,
    title: 'Balcony Fairy Lights',
    description: 'Would love warm ambient lighting installed on the balcony railing.',
    rewardCash: 300,
    rewardDiamonds: 3,
    satisfactionImpact: 15
  },
  {
    kind: 'complaint' as const,
    title: 'AC Filter Servicing',
    description: 'Cooling feels weak during afternoon sun; clean and service the AC.',
    rewardCash: 240,
    rewardDiamonds: 2,
    satisfactionImpact: 13
  },
  {
    kind: 'request' as const,
    title: 'Package Locker Delivery',
    description: 'Help organize parcel drop-off at the lobby smart locker.',
    rewardCash: 190,
    rewardDiamonds: 1,
    satisfactionImpact: 10
  }
];
