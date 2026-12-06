export type CurrencyType = 'cash' | 'diamonds';

export type BuildingCategory =
  | 'residential'
  | 'commercial'
  | 'food'
  | 'education'
  | 'healthcare'
  | 'entertainment'
  | 'civic'
  | 'transit'
  | 'corporate';

export type DistrictId =
  | 'blossom_lane'
  | 'harmony_square'
  | 'midtown_market'
  | 'university_heights'
  | 'nexus_corporate'
  | 'skyport_bay';

export type GraphicsQuality = 'low' | 'medium' | 'high';

export type ExpressionType = 'happy' | 'excited' | 'love' | 'sad' | 'angry' | 'neutral';

export type CharacterAnimState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'sit'
  | 'eat'
  | 'shop'
  | 'work'
  | 'wave'
  | 'hug'
  | 'highfive'
  | 'dance'
  | 'celebrate';

export interface AvatarConfig {
  skinTone: string;
  hairStyle: 'crop' | 'bob' | 'ponytail' | 'curly' | 'buns' | 'fade';
  hairColor: string;
  outfitStyle: 'casual' | 'business' | 'sporty' | 'hoodie' | 'college' | 'evening';
  outfitColor: string;
  pantsColor: string;
  accessory: 'none' | 'glasses' | 'cap' | 'headphones';
}

export interface PlayerProfile {
  uid: string;
  name: string;
  birthday?: string; // MM-DD
  avatar: AvatarConfig;
  role: 'host' | 'partner';
  joinedAt: number;
  lastSeen: number;
}

export interface LivePlayerState {
  uid: string;
  name: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  anim: CharacterAnimState;
  expression: ExpressionType;
  avatar: AvatarConfig;
  bubbleText?: string;
  bubbleUntil?: number;
  updatedAt: number;
}

export interface RoomFurnitureItem {
  id: string;
  name: string;
  slot: 'bed' | 'sofa' | 'kitchen' | 'desk' | 'climate' | 'media' | 'balcony' | 'decor';
  cashCost: number;
  diamondCost: number;
  comfortBonus: number;
  rentBonus: number;
  icon: string;
}

export interface TenantProfile {
  id: string;
  name: string;
  age: number;
  occupation:
    | 'Software Engineer'
    | 'College Student'
    | 'Pastry Chef'
    | 'Medical Resident'
    | 'UX Designer'
    | 'Film Director'
    | 'Fitness Coach'
    | 'Startup Founder'
    | 'Music Producer'
    | 'Architect';
  personality: 'Neat Freak' | 'Night Owl' | 'Social Butterfly' | 'Bookworm' | 'Foodie' | 'Eco Minimalist';
  familyBackground: string;
  lifestyle: string;
  maxRentBudget: number;
  baseRentPerMin: number;
  avatar: AvatarConfig;
  bio: string;
}

export interface TenantRequest {
  id: string;
  buildingInstanceId: string;
  unitIndex: number;
  tenantName: string;
  kind: 'complaint' | 'request';
  title: string;
  description: string;
  rewardCash: number;
  rewardDiamonds: number;
  satisfactionImpact: number;
  createdAt: number;
}

export interface RentalUnit {
  unitIndex: number;
  roomName: string;
  rentPrice: number;
  comfortScore: number;
  furnitureIds: string[];
  tenant: TenantProfile | null;
  satisfaction: number; // 0-100
  pendingRent: number;
  lastRentTick: number;
}

export interface RentalApplication {
  id: string;
  buildingInstanceId: string;
  unitIndex: number;
  tenant: TenantProfile;
  offeredRent: number;
  message: string;
  createdAt: number;
}

export interface BuildingDefinition {
  id: string;
  name: string;
  category: BuildingCategory;
  district: DistrictId;
  unlockLevel: number;
  cashCost: number;
  diamondCost: number;
  width: number;
  depth: number;
  maxLevel: number;
  baseIncomePerMin: number;
  populationBoost: number;
  xpReward: number;
  isRental: boolean;
  unitCount: number;
  isCoupleHome?: boolean;
  isCollege?: boolean;
  description: string;
  upgradeNotes: string[];
  accentColor: string;
}

export interface PlacedBuilding {
  instanceId: string;
  defId: string;
  plotId: string;
  x: number;
  z: number;
  rotation: number;
  level: number;
  condition: number; // 0-100 facility maintenance
  uncollectedIncome: number;
  lastCollectedAt: number;
  builtByUid: string;
  builtAt: number;
  units: RentalUnit[];
  decorations: string[];
}

export interface CityPlot {
  id: string;
  district: DistrictId;
  x: number;
  z: number;
  width: number;
  depth: number;
  rotation: number;
  label: string;
  suggestedCategory?: BuildingCategory;
}

export interface RelationshipTask {
  id: string;
  title: string;
  description: string;
  category: 'cooking' | 'decor' | 'date' | 'shopping' | 'community' | 'movie' | 'celebration';
  bondXp: number;
  rewardCash: number;
  rewardDiamonds: number;
  minBondLevel: number;
  cooldownSec: number;
  icon: string;
}

export interface RelationshipState {
  bondXp: number;
  bondLevel: number;
  understandingScore: number; // 0-100
  datesCompleted: number;
  giftsSent: number;
  tasksCompleted: number;
  unlockedInteractions: string[];
  taskCooldowns: Record<string, number>;
  recentMemories: Array<{
    id: string;
    title: string;
    timestamp: number;
    actorName: string;
  }>;
}

export interface CollegeCampusState {
  unlocked: boolean;
  studentCount: number;
  campusRating: number; // 0-100
  facilities: {
    classrooms: number;
    library: number;
    laboratories: number;
    cafeteria: number;
    sportsGround: number;
    hostels: number;
  };
  activeClubs: string[];
  activeFestival: {
    name: string;
    endsAt: number;
    boostMultiplier: number;
  } | null;
}

export interface MissionDefinition {
  id: string;
  title: string;
  description: string;
  kind: 'milestone' | 'daily' | 'weekly' | 'project' | 'achievement';
  levelRequired: number;
  targetType:
    | 'build_any'
    | 'build_category'
    | 'build_def'
    | 'upgrade_count'
    | 'tenant_count'
    | 'collect_rent'
    | 'relationship_task'
    | 'bond_level'
    | 'campus_upgrade'
    | 'population'
    | 'cash_earned'
    | 'furniture_count'
    | 'solve_requests'
    | 'districts_unlocked';
  targetKey?: string;
  targetCount: number;
  rewardCash: number;
  rewardDiamonds: number;
  rewardXp: number;
}

export interface MissionProgressState {
  completedIds: string[];
  claimedIds: string[];
  stats: {
    totalBuilt: number;
    totalUpgraded: number;
    totalRentCollected: number;
    totalCashEarned: number;
    totalFurniturePlaced: number;
    totalRequestsSolved: number;
    totalCampusUpgrades: number;
    totalRelationshipTasks: number;
  };
}

export interface ChatMessage {
  id: string;
  senderUid: string;
  senderName: string;
  text: string;
  kind: 'chat' | 'gift' | 'system' | 'celebration';
  timestamp: number;
}

export interface CoupleGift {
  id: string;
  name: string;
  icon: string;
  cashCost: number;
  diamondCost: number;
  bondXp: number;
  message: string;
}

export interface CityEvent {
  id: string;
  title: string;
  description: string;
  icon: string;
  incomeMultiplier: number;
  startedAt: number;
  endsAt: number;
}

export interface CityRoomState {
  roomCode: string;
  cityName: string;
  hostId: string;
  partnerId: string | null;
  memberIds: string[];
  members: Record<string, PlayerProfile>;
  cash: number;
  diamonds: number;
  level: number;
  xp: number;
  population: number;
  unlockedDistricts: DistrictId[];
  coupleWelcomeClaimed: boolean;
  coupleWelcomeShownTo: string[];
  buildings: PlacedBuilding[];
  applications: RentalApplication[];
  requests: TenantRequest[];
  relationship: RelationshipState;
  college: CollegeCampusState;
  missions: MissionProgressState;
  activeEvent: CityEvent | null;
  lastDailyRewardByUid: Record<string, number>;
  dailyStreakByUid: Record<string, number>;
  inventory: string[];
  updatedAt: number;
  version: number;
}

export type NpcRole =
  | 'resident'
  | 'student'
  | 'worker'
  | 'shopper'
  | 'doctor'
  | 'police'
  | 'commuter';

export interface NpcSnapshot {
  id: string;
  name: string;
  role: NpcRole;
  occupation: string;
  personality: string;
  activity: string;
  mood: ExpressionType;
  destinationName: string;
  x: number;
  z: number;
  vehicle: 'walk' | 'car' | 'bike';
}

export interface MultiplayerInteractionEvent {
  id: string;
  fromUid: string;
  fromName: string;
  toUid: string;
  kind: 'wave' | 'hug' | 'highfive' | 'dance' | 'gift' | 'celebrate' | 'date';
  payload?: string;
  timestamp: number;
}

export type ConnectionMode = 'firebase' | 'websocket' | 'offline';
export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting' | 'error';

export interface FirebaseCustomConfig {
  apiKey: string;
  authDomain: string;
  databaseURL: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}
