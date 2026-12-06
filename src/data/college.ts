export interface CollegeFacilityDef {
  key: 'classrooms' | 'library' | 'laboratories' | 'cafeteria' | 'sportsGround' | 'hostels';
  name: string;
  icon: string;
  description: string;
  baseUpgradeCost: number;
  studentBoost: number;
  ratingBoost: number;
}

export const COLLEGE_FACILITIES: CollegeFacilityDef[] = [
  {
    key: 'classrooms',
    name: 'Smart Lecture Classrooms',
    icon: '🎓',
    description: 'Interactive amphitheatre classrooms with digital boards & collaborative pods.',
    baseUpgradeCost: 1600,
    studentBoost: 24,
    ratingBoost: 8
  },
  {
    key: 'library',
    name: 'Grand Glass Library',
    icon: '📚',
    description: '24/7 sunlit reading hall, digital archives, and quiet study booths.',
    baseUpgradeCost: 1800,
    studentBoost: 18,
    ratingBoost: 10
  },
  {
    key: 'laboratories',
    name: 'Robotics & Bio Labs',
    icon: '🔬',
    description: 'Cutting-edge research laboratories driving innovation across Nexus IT Park.',
    baseUpgradeCost: 2200,
    studentBoost: 20,
    ratingBoost: 12
  },
  {
    key: 'cafeteria',
    name: 'Campus Hub Cafeteria',
    icon: '🍔',
    description: 'Boba bar, artisan sandwiches, and outdoor student hangout courtyard.',
    baseUpgradeCost: 1400,
    studentBoost: 16,
    ratingBoost: 7
  },
  {
    key: 'sportsGround',
    name: 'Varsity Sports Grounds',
    icon: '⚽',
    description: 'Floodlit football pitch, basketball court, and athletics track.',
    baseUpgradeCost: 1900,
    studentBoost: 22,
    ratingBoost: 9
  },
  {
    key: 'hostels',
    name: 'Student Residence Hostels',
    icon: '🏘️',
    description: 'Vibrant student dorms welcoming scholars from across the region.',
    baseUpgradeCost: 2100,
    studentBoost: 35,
    ratingBoost: 8
  }
];

export const STUDENT_CLUBS = [
  { id: 'club_robotics', name: 'AI & Robotics Society', icon: '🤖', costCash: 900, ratingBoost: 6 },
  { id: 'club_music', name: 'Metro Indie Band Club', icon: '🎸', costCash: 750, ratingBoost: 5 },
  { id: 'club_drama', name: 'Starlight Theatre Guild', icon: '🎭', costCash: 800, ratingBoost: 5 },
  { id: 'club_eco', name: 'Green Campus Collective', icon: '🌿', costCash: 700, ratingBoost: 6 },
  { id: 'club_esports', name: 'Varsity Esports Arena', icon: '🎮', costCash: 1100, ratingBoost: 7 },
  { id: 'club_photo', name: 'Urban Photography Club', icon: '📸', costCash: 650, ratingBoost: 4 }
];

export const CAMPUS_FESTIVALS = [
  { id: 'fest_spring', name: 'Spring Blossom Cultural Fest', icon: '🌸', costCash: 1500, boostMultiplier: 1.5, durationSec: 120 },
  { id: 'fest_tech', name: 'Metro Tech Hackathon', icon: '🚀', costCash: 2200, boostMultiplier: 1.75, durationSec: 150 },
  { id: 'fest_music', name: 'Lantern Music & Food Carnival', icon: '🎆', costCash: 2800, boostMultiplier: 2.0, durationSec: 180 }
];
