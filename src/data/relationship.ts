import { CoupleGift, RelationshipTask } from '../types/game';

export const RELATIONSHIP_TASKS: RelationshipTask[] = [
  {
    id: 'task_breakfast',
    title: 'Prepare Breakfast Together',
    description: 'Cook pancakes, brew fresh espresso, and share morning plans in your Dream Villa.',
    category: 'cooking',
    bondXp: 35,
    rewardCash: 320,
    rewardDiamonds: 4,
    minBondLevel: 1,
    cooldownSec: 45,
    icon: '🥞'
  },
  {
    id: 'task_decorate_living',
    title: 'Decorate the Living Room',
    description: 'Arrange warm fairy lights, plush cushions, and photo frames together.',
    category: 'decor',
    bondXp: 45,
    rewardCash: 420,
    rewardDiamonds: 5,
    minBondLevel: 1,
    cooldownSec: 60,
    icon: '🛋️'
  },
  {
    id: 'task_cafe_date',
    title: 'Cozy Cafe Date',
    description: 'Sip iced lattes and sketch city expansion dreams at Bean & Bloom Cafe.',
    category: 'date',
    bondXp: 50,
    rewardCash: 480,
    rewardDiamonds: 6,
    minBondLevel: 1,
    cooldownSec: 60,
    icon: '☕'
  },
  {
    id: 'task_help_neighbour',
    title: 'Help a Neighbour',
    description: 'Deliver groceries and welcome new Blossom Lane tenants as a team.',
    category: 'community',
    bondXp: 40,
    rewardCash: 380,
    rewardDiamonds: 5,
    minBondLevel: 1,
    cooldownSec: 50,
    icon: '🤝'
  },
  {
    id: 'task_park_stroll',
    title: 'Evening Park Stroll',
    description: 'Walk hand-in-hand beneath the cherry blossoms and park lanterns.',
    category: 'date',
    bondXp: 55,
    rewardCash: 520,
    rewardDiamonds: 6,
    minBondLevel: 2,
    cooldownSec: 70,
    icon: '🌸'
  },
  {
    id: 'task_shopping_mall',
    title: 'Visit Shopping Mall Together',
    description: 'Browse fashion boutiques and pick out home accessories at Metro Grand Mall.',
    category: 'shopping',
    bondXp: 65,
    rewardCash: 650,
    rewardDiamonds: 8,
    minBondLevel: 2,
    cooldownSec: 80,
    icon: '🛍️'
  },
  {
    id: 'task_movie_night',
    title: 'Organise a Movie Night',
    description: 'Reserve VIP couple seats with caramel popcorn at Starlight Multiplex.',
    category: 'movie',
    bondXp: 70,
    rewardCash: 700,
    rewardDiamonds: 9,
    minBondLevel: 2,
    cooldownSec: 90,
    icon: '🎬'
  },
  {
    id: 'task_city_project',
    title: 'Complete a City Project Together',
    description: 'Co-lead an urban beautification drive with planters and solar streetlights.',
    category: 'community',
    bondXp: 80,
    rewardCash: 850,
    rewardDiamonds: 10,
    minBondLevel: 3,
    cooldownSec: 90,
    icon: '🏙️'
  },
  {
    id: 'task_birthday_bash',
    title: 'Celebrate Partner Birthday',
    description: 'Throw a surprise rooftop cake celebration with sparkles and heartfelt wishes.',
    category: 'celebration',
    bondXp: 110,
    rewardCash: 1200,
    rewardDiamonds: 15,
    minBondLevel: 3,
    cooldownSec: 120,
    icon: '🎂'
  },
  {
    id: 'task_sky_dinner',
    title: 'Candlelight Rooftop Dinner',
    description: 'Toast your growing metropolitan skyline at CloudNine Bistro.',
    category: 'date',
    bondXp: 130,
    rewardCash: 1500,
    rewardDiamonds: 18,
    minBondLevel: 4,
    cooldownSec: 120,
    icon: '🥂'
  }
];

export const COUPLE_GIFTS: CoupleGift[] = [
  {
    id: 'gift_bouquet',
    name: 'Blossom Rose Bouquet',
    icon: '💐',
    cashCost: 250,
    diamondCost: 0,
    bondXp: 30,
    message: 'Sent fresh cherry-rose blooms for our Dream Villa!'
  },
  {
    id: 'gift_matcha',
    name: 'Artisan Matcha & Macarons',
    icon: '🧁',
    cashCost: 400,
    diamondCost: 0,
    bondXp: 42,
    message: 'Brought sweet treats for a mid-day break together!'
  },
  {
    id: 'gift_watch',
    name: 'Couple Smartwatches',
    icon: '⌚',
    cashCost: 850,
    diamondCost: 4,
    bondXp: 75,
    message: 'Matching watches to stay in sync across the city!'
  },
  {
    id: 'gift_ring',
    name: 'Starlight Promise Ring',
    icon: '💍',
    cashCost: 1500,
    diamondCost: 12,
    bondXp: 140,
    message: 'A sparkling promise as we build our dream metropolis together!'
  }
];

export const BOND_UNLOCKS: Array<{ level: number; reward: string; interaction: string }> = [
  { level: 1, reward: 'Wave & Heart Bubble unlocked', interaction: 'wave' },
  { level: 2, reward: 'Warm Hug animation & Couple Cafe Date unlocked', interaction: 'hug' },
  { level: 3, reward: 'High-Five Celebration & Villa Garden String Lights', interaction: 'highfive' },
  { level: 4, reward: 'Synchronized Couple Dance & Sky Bistro Dates', interaction: 'dance' },
  { level: 5, reward: 'Fireworks Celebration & Golden Couple Crest', interaction: 'celebrate' }
];
