import { MissionDefinition } from '../types/game';
import { BUILDINGS } from './buildings';

/**
 * Core Level 1 - Level 10 Metropolitan Progression Milestones
 */
export const MILESTONE_MISSIONS: MissionDefinition[] = [
  {
    id: 'ms_lvl_1',
    title: 'Level 1: Build Your First Home',
    description: 'Construct Blossom Modern Apartments in Blossom Lane.',
    kind: 'milestone',
    levelRequired: 1,
    targetType: 'build_def',
    targetKey: 'blossom_apartments',
    targetCount: 1,
    rewardCash: 1400,
    rewardDiamonds: 15,
    rewardXp: 220
  },
  {
    id: 'ms_lvl_2',
    title: 'Level 2: Welcome the First Tenants',
    description: 'Approve rental applications and welcome 2 tenants into your apartments.',
    kind: 'milestone',
    levelRequired: 2,
    targetType: 'tenant_count',
    targetCount: 2,
    rewardCash: 1800,
    rewardDiamonds: 18,
    rewardXp: 280
  },
  {
    id: 'ms_lvl_3',
    title: 'Level 3: Build a Small Neighbourhood',
    description: 'Grow Blossom Lane with 4 total buildings including a Cafe or Park.',
    kind: 'milestone',
    levelRequired: 3,
    targetType: 'build_any',
    targetCount: 4,
    rewardCash: 2600,
    rewardDiamonds: 22,
    rewardXp: 380
  },
  {
    id: 'ms_lvl_4',
    title: 'Level 4: Open a Supermarket',
    description: 'Unlock Harmony Square and open FreshMart Supermarket for your citizens.',
    kind: 'milestone',
    levelRequired: 4,
    targetType: 'build_def',
    targetKey: 'freshmart_supermarket',
    targetCount: 1,
    rewardCash: 3500,
    rewardDiamonds: 25,
    rewardXp: 460
  },
  {
    id: 'ms_lvl_5',
    title: 'Level 5: Construct a School',
    description: 'Build BrightFuture Academy to educate young families across the city.',
    kind: 'milestone',
    levelRequired: 5,
    targetType: 'build_def',
    targetKey: 'brightfuture_school',
    targetCount: 1,
    rewardCash: 4600,
    rewardDiamonds: 30,
    rewardXp: 580
  },
  {
    id: 'ms_lvl_6',
    title: 'Level 6: Build a Hospital',
    description: 'Establish VitalCare Metro Hospital to keep your city healthy and thriving.',
    kind: 'milestone',
    levelRequired: 6,
    targetType: 'build_def',
    targetKey: 'vitalcare_hospital',
    targetCount: 1,
    rewardCash: 6000,
    rewardDiamonds: 35,
    rewardXp: 700
  },
  {
    id: 'ms_lvl_7',
    title: 'Level 7: Open a Shopping Mall',
    description: 'Unlock Midtown Market and construct Metro Grand Shopping Mall.',
    kind: 'milestone',
    levelRequired: 7,
    targetType: 'build_def',
    targetKey: 'metro_grand_mall',
    targetCount: 1,
    rewardCash: 8200,
    rewardDiamonds: 45,
    rewardXp: 880
  },
  {
    id: 'ms_lvl_8',
    title: 'Level 8: Build a College',
    description: 'Construct Metro Tech University Campus and spark student campus life.',
    kind: 'milestone',
    levelRequired: 8,
    targetType: 'build_def',
    targetKey: 'metro_tech_university',
    targetCount: 1,
    rewardCash: 11000,
    rewardDiamonds: 60,
    rewardXp: 1150
  },
  {
    id: 'ms_lvl_9',
    title: 'Level 9: Develop Commercial Districts',
    description: 'Build Nexus Tech IT Park or Apex Global Tower in the corporate skyline.',
    kind: 'milestone',
    levelRequired: 9,
    targetType: 'build_category',
    targetKey: 'corporate',
    targetCount: 1,
    rewardCash: 15000,
    rewardDiamonds: 80,
    rewardXp: 1500
  },
  {
    id: 'ms_lvl_10',
    title: 'Level 10: Complete Metropolitan City',
    description: 'Reach 400+ citizens, 14+ buildings, and 5 unlocked districts together!',
    kind: 'milestone',
    levelRequired: 10,
    targetType: 'population',
    targetCount: 400,
    rewardCash: 25000,
    rewardDiamonds: 150,
    rewardXp: 2500
  }
];

function generateAdditionalMissions(): MissionDefinition[] {
  const list: MissionDefinition[] = [];

  // 1. Building-specific city projects (one for every constructible building)
  BUILDINGS.filter((b) => !b.isCoupleHome).forEach((b, idx) => {
    list.push({
      id: `proj_build_${b.id}`,
      title: `City Project: ${b.name}`,
      description: `Construct ${b.name} to expand your modern metropolitan skyline.`,
      kind: 'project',
      levelRequired: b.unlockLevel,
      targetType: 'build_def',
      targetKey: b.id,
      targetCount: 1,
      rewardCash: Math.max(800, Math.round(b.cashCost * 0.35)),
      rewardDiamonds: 8 + (idx % 6) * 3,
      rewardXp: b.xpReward
    });
  });

  // 2. Rent collection & landlord tiers (15 missions)
  const rentTargets = [500, 1200, 2500, 5000, 8000, 12000, 18000, 25000, 35000, 50000, 75000, 100000, 140000, 190000, 250000];
  rentTargets.forEach((target, i) => {
    list.push({
      id: `landlord_rent_${i + 1}`,
      title: `Landlord Mastery Tier ${i + 1}`,
      description: `Collect a total of $${target.toLocaleString()} in apartment rent.`,
      kind: i % 3 === 0 ? 'daily' : 'achievement',
      levelRequired: Math.min(10, 1 + Math.floor(i / 2)),
      targetType: 'collect_rent',
      targetCount: target,
      rewardCash: 450 + i * 350,
      rewardDiamonds: 5 + i * 2,
      rewardXp: 120 + i * 50
    });
  });

  // 3. Upgrade missions (15 missions)
  const upgradeTargets = [1, 2, 4, 6, 9, 12, 16, 20, 25, 30, 36, 42, 50, 60, 75];
  upgradeTargets.forEach((target, i) => {
    list.push({
      id: `upgrade_tier_${i + 1}`,
      title: `Modern Architecture Tier ${i + 1}`,
      description: `Complete ${target} building upgrades across your metropolitan districts.`,
      kind: i % 4 === 0 ? 'weekly' : 'achievement',
      levelRequired: Math.min(10, 1 + Math.floor(i / 2)),
      targetType: 'upgrade_count',
      targetCount: target,
      rewardCash: 500 + i * 400,
      rewardDiamonds: 6 + i * 2,
      rewardXp: 140 + i * 60
    });
  });

  // 4. Tenant occupancy & interior furnishing (24 missions)
  const tenantTargets = [1, 3, 5, 7, 10, 12, 15, 18, 22, 26, 30, 35];
  tenantTargets.forEach((target, i) => {
    list.push({
      id: `tenants_tier_${i + 1}`,
      title: `Community Landlord ${i + 1}`,
      description: `Maintain ${target} happy tenants living across your rental apartments.`,
      kind: 'achievement',
      levelRequired: Math.min(10, 1 + Math.floor(i / 2)),
      targetType: 'tenant_count',
      targetCount: target,
      rewardCash: 600 + i * 450,
      rewardDiamonds: 6 + i * 3,
      rewardXp: 160 + i * 70
    });
  });

  const furnitureTargets = [2, 4, 8, 12, 18, 24, 32, 40, 50, 65, 80, 100];
  furnitureTargets.forEach((target, i) => {
    list.push({
      id: `decor_tier_${i + 1}`,
      title: `Interior Stylist Tier ${i + 1}`,
      description: `Furnish ${target} room appliances or luxury decor pieces in apartments.`,
      kind: i % 2 === 0 ? 'daily' : 'project',
      levelRequired: Math.min(10, 1 + Math.floor(i / 2)),
      targetType: 'furniture_count',
      targetCount: target,
      rewardCash: 400 + i * 300,
      rewardDiamonds: 5 + i * 2,
      rewardXp: 110 + i * 45
    });
  });

  // 5. Relationship & Couple Life tasks (16 missions)
  const relTargets = [1, 2, 4, 6, 9, 12, 16, 20, 25, 32, 40, 50];
  relTargets.forEach((target, i) => {
    list.push({
      id: `couple_life_${i + 1}`,
      title: `Couple Synergy Tier ${i + 1}`,
      description: `Complete ${target} relationship activities, dates, or couple tasks together.`,
      kind: i % 3 === 0 ? 'weekly' : 'achievement',
      levelRequired: 1,
      targetType: 'relationship_task',
      targetCount: target,
      rewardCash: 550 + i * 350,
      rewardDiamonds: 8 + i * 3,
      rewardXp: 140 + i * 50
    });
  });

  [2, 3, 4, 5].forEach((bondLvl) => {
    list.push({
      id: `bond_milestone_${bondLvl}`,
      title: `Heart-to-Heart Bond Lv.${bondLvl}`,
      description: `Reach Relationship Bond Level ${bondLvl} with your partner.`,
      kind: 'achievement',
      levelRequired: 1,
      targetType: 'bond_level',
      targetCount: bondLvl,
      rewardCash: 900 * bondLvl,
      rewardDiamonds: 15 * bondLvl,
      rewardXp: 240 * bondLvl
    });
  });

  // 6. Tenant requests & Campus & Population & Districts (25+ missions)
  const reqTargets = [1, 3, 6, 10, 15, 22, 30, 40, 55, 75];
  reqTargets.forEach((target, i) => {
    list.push({
      id: `tenant_care_${i + 1}`,
      title: `Five-Star Host Tier ${i + 1}`,
      description: `Resolve ${target} tenant requests and apartment maintenance tickets.`,
      kind: i % 2 === 0 ? 'daily' : 'achievement',
      levelRequired: 1,
      targetType: 'solve_requests',
      targetCount: target,
      rewardCash: 420 + i * 280,
      rewardDiamonds: 4 + i * 2,
      rewardXp: 100 + i * 45
    });
  });

  const campusTargets = [1, 3, 6, 10, 14, 18, 24, 30];
  campusTargets.forEach((target, i) => {
    list.push({
      id: `campus_dean_${i + 1}`,
      title: `University Dean Tier ${i + 1}`,
      description: `Upgrade Metro Tech University facilities ${target} times.`,
      kind: 'project',
      levelRequired: 7,
      targetType: 'campus_upgrade',
      targetCount: target,
      rewardCash: 1200 + i * 650,
      rewardDiamonds: 10 + i * 4,
      rewardXp: 250 + i * 80
    });
  });

  const popTargets = [30, 60, 100, 150, 220, 300, 400, 550, 750, 1000];
  popTargets.forEach((target, i) => {
    list.push({
      id: `metro_pop_${i + 1}`,
      title: `Booming Metropolis: ${target} Citizens`,
      description: `Grow your city population to ${target} active citizens and commuters.`,
      kind: 'achievement',
      levelRequired: Math.min(10, 1 + i),
      targetType: 'population',
      targetCount: target,
      rewardCash: 700 + i * 600,
      rewardDiamonds: 10 + i * 4,
      rewardXp: 180 + i * 90
    });
  });

  [2, 3, 4, 5, 6].forEach((distCount) => {
    list.push({
      id: `district_expand_${distCount}`,
      title: `District Pioneer (${distCount}/6)`,
      description: `Unlock ${distCount} metropolitan districts on the city map.`,
      kind: 'project',
      levelRequired: Math.min(9, distCount + 1),
      targetType: 'districts_unlocked',
      targetCount: distCount,
      rewardCash: 1500 * distCount,
      rewardDiamonds: 12 * distCount,
      rewardXp: 300 * distCount
    });
  });

  return list;
}

export const ADDITIONAL_MISSIONS: MissionDefinition[] = generateAdditionalMissions();
export const ALL_MISSIONS: MissionDefinition[] = [...MILESTONE_MISSIONS, ...ADDITIONAL_MISSIONS];
