import { BUILDING_MAP } from '../data/buildings';
import { CAMPUS_FESTIVALS, COLLEGE_FACILITIES, STUDENT_CLUBS } from '../data/college';
import { DISTRICT_MAP, PLOT_MAP } from '../data/districts';
import { ALL_MISSIONS } from '../data/missions';
import { BOND_UNLOCKS, COUPLE_GIFTS, RELATIONSHIP_TASKS } from '../data/relationship';
import { FURNITURE_MAP, TENANT_REQUEST_TEMPLATES, generateTenantProfile } from '../data/tenants';
import {
  CityRoomState,
  DistrictId,
  MissionDefinition,
  PlacedBuilding,
  PlayerProfile,
  RentalApplication,
  RentalUnit,
  TenantRequest
} from '../types/game';

export const MAX_CITY_LEVEL = 10;

export function xpForLevel(level: number): number {
  const table = [0, 0, 320, 780, 1450, 2400, 3700, 5400, 7600, 10400, 14000];
  return table[level] ?? 14000 + (level - 10) * 4000;
}

export function computeLevelFromXp(xp: number): number {
  let lvl = 1;
  for (let i = 2; i <= MAX_CITY_LEVEL; i++) {
    if (xp >= xpForLevel(i)) lvl = i;
  }
  return lvl;
}

export function computeBondLevel(bondXp: number): number {
  if (bondXp >= 900) return 5;
  if (bondXp >= 520) return 4;
  if (bondXp >= 260) return 3;
  if (bondXp >= 100) return 2;
  return 1;
}

export function calculateUnitRentPerMin(unit: RentalUnit, buildingLevel: number, citySafetyBonus = 0): number {
  if (!unit.tenant) return 0;
  const furnitureBonus = unit.furnitureIds.reduce((sum, id) => sum + (FURNITURE_MAP[id]?.rentBonus ?? 0), 0);
  const levelMultiplier = 1 + (buildingLevel - 1) * 0.16;
  const satisfactionFactor = 0.65 + (unit.satisfaction / 100) * 0.45;
  const raw = (unit.rentPrice + furnitureBonus * 0.5) * levelMultiplier * satisfactionFactor * (1 + citySafetyBonus);
  return Math.max(40, Math.round(raw));
}

export function createRentalUnits(defId: string, unitCount: number, now: number): RentalUnit[] {
  const units: RentalUnit[] = [];
  for (let i = 0; i < unitCount; i++) {
    units.push({
      unitIndex: i,
      roomName: defId === 'emerald_villas' ? `Villa Residence ${i + 1}` : `Suite ${101 + i}`,
      rentPrice: defId === 'emerald_villas' ? 380 : defId === 'skyline_penthouse_tower' ? 460 : 180,
      comfortScore: 40,
      furnitureIds: [],
      tenant: null,
      satisfaction: 82,
      pendingRent: 0,
      lastRentTick: now
    });
  }
  return units;
}

export function createInitialCityRoomState(roomCode: string, host: PlayerProfile, cityName?: string): CityRoomState {
  const now = Date.now();
  const starterPlot = PLOT_MAP['plot_blossom_villa'];
  const starterVilla: PlacedBuilding = {
    instanceId: 'bld_couple_villa_starter',
    defId: 'couple_dream_villa',
    plotId: starterPlot.id,
    x: starterPlot.x,
    z: starterPlot.z,
    rotation: starterPlot.rotation,
    level: 1,
    condition: 100,
    uncollectedIncome: 150,
    lastCollectedAt: now,
    builtByUid: host.uid,
    builtAt: now,
    units: [],
    decorations: ['Fairy Garden Lights']
  };

  return {
    roomCode,
    cityName: cityName?.trim() || `${host.name}'s Metro`,
    hostId: host.uid,
    partnerId: null,
    memberIds: [host.uid],
    members: { [host.uid]: host },
    cash: 4500,
    diamonds: 35,
    level: 1,
    xp: 0,
    population: 12,
    unlockedDistricts: ['blossom_lane'],
    coupleWelcomeClaimed: false,
    coupleWelcomeShownTo: [],
    buildings: [starterVilla],
    applications: [],
    requests: [],
    relationship: {
      bondXp: 20,
      bondLevel: 1,
      understandingScore: 68,
      datesCompleted: 0,
      giftsSent: 0,
      tasksCompleted: 0,
      unlockedInteractions: ['wave'],
      taskCooldowns: {},
      recentMemories: [
        {
          id: 'mem_founded',
          title: 'Founded Blossom Lane & Received Dream Villa',
          timestamp: now,
          actorName: host.name
        }
      ]
    },
    college: {
      unlocked: false,
      studentCount: 0,
      campusRating: 45,
      facilities: {
        classrooms: 1,
        library: 1,
        laboratories: 1,
        cafeteria: 1,
        sportsGround: 1,
        hostels: 1
      },
      activeClubs: [],
      activeFestival: null
    },
    missions: {
      completedIds: [],
      claimedIds: [],
      stats: {
        totalBuilt: 1,
        totalUpgraded: 0,
        totalRentCollected: 0,
        totalCashEarned: 0,
        totalFurniturePlaced: 0,
        totalRequestsSolved: 0,
        totalCampusUpgrades: 0,
        totalRelationshipTasks: 0
      }
    },
    activeEvent: null,
    lastDailyRewardByUid: {},
    dailyStreakByUid: {},
    inventory: ['Starter Couple Key', 'Dream Villa Deed'],
    updatedAt: now,
    version: 1
  };
}

export function recalculateCityMetrics(state: CityRoomState): CityRoomState {
  let pop = 10;
  let hasCollege = false;
  for (const b of state.buildings) {
    const def = BUILDING_MAP[b.defId];
    if (!def) continue;
    pop += Math.round(def.populationBoost * (1 + (b.level - 1) * 0.25));
    const occupiedUnits = b.units.filter((u) => u.tenant !== null).length;
    pop += occupiedUnits * 4;
    if (def.isCollege) hasCollege = true;
  }

  const collegeStudents = hasCollege
    ? Object.entries(state.college.facilities).reduce((sum, [key, lvl]) => {
        const fac = COLLEGE_FACILITIES.find((f) => f.key === key);
        return sum + (fac ? fac.studentBoost * lvl : 0);
      }, 40)
    : 0;

  pop += Math.round(collegeStudents * 0.6);

  const nextLevel = computeLevelFromXp(state.xp);
  return {
    ...state,
    level: Math.max(state.level, nextLevel),
    population: pop,
    college: {
      ...state.college,
      unlocked: hasCollege,
      studentCount: collegeStudents
    }
  };
}

export function applyPartnerJoinWelcome(state: CityRoomState, partner: PlayerProfile): CityRoomState {
  const now = Date.now();
  const isFirstCoupleConnection = !state.coupleWelcomeClaimed;
  const members = { ...state.members, [partner.uid]: partner };
  const memberIds = state.memberIds.includes(partner.uid) ? state.memberIds : [...state.memberIds, partner.uid];

  if (!isFirstCoupleConnection) {
    return {
      ...state,
      partnerId: partner.uid,
      memberIds,
      members,
      updatedAt: now,
      version: state.version + 1
    };
  }

  const hostName = state.members[state.hostId]?.name || 'Partner';
  return recalculateCityMetrics({
    ...state,
    cityName: `${hostName} & ${partner.name}'s Metro`,
    partnerId: partner.uid,
    memberIds,
    members,
    cash: state.cash + 3500,
    diamonds: state.diamonds + 45,
    xp: state.xp + 160,
    coupleWelcomeClaimed: true,
    inventory: [...state.inventory, 'Couple Welcome Ribbon', 'Rose Garden Planter'],
    relationship: {
      ...state.relationship,
      bondXp: state.relationship.bondXp + 40,
      bondLevel: computeBondLevel(state.relationship.bondXp + 40),
      understandingScore: Math.min(100, state.relationship.understandingScore + 8),
      recentMemories: [
        {
          id: `mem_couple_${now}`,
          title: `${hostName} & ${partner.name} moved into Couple's Dream Villa!`,
          timestamp: now,
          actorName: partner.name
        },
        ...state.relationship.recentMemories
      ].slice(0, 18)
    },
    updatedAt: now,
    version: state.version + 1
  });
}

export function constructBuilding(
  state: CityRoomState,
  defId: string,
  plotId: string,
  actorUid: string
): { state: CityRoomState; error?: string } {
  const def = BUILDING_MAP[defId];
  const plot = PLOT_MAP[plotId];
  if (!def || !plot) return { state, error: 'Invalid building or plot.' };
  if (!state.unlockedDistricts.includes(plot.district)) {
    return { state, error: `Unlock ${DISTRICT_MAP[plot.district].name} first.` };
  }
  if (state.level < def.unlockLevel) {
    return { state, error: `Requires City Level ${def.unlockLevel}.` };
  }
  if (state.buildings.some((b) => b.plotId === plotId)) {
    return { state, error: 'This plot already has a building.' };
  }
  if (state.cash < def.cashCost) {
    return { state, error: `Need $${def.cashCost.toLocaleString()} Cash.` };
  }
  if (state.diamonds < def.diamondCost) {
    return { state, error: `Need ${def.diamondCost} Diamonds.` };
  }

  const now = Date.now();
  const newBuilding: PlacedBuilding = {
    instanceId: `bld_${defId}_${now}_${Math.floor(Math.random() * 999)}`,
    defId,
    plotId,
    x: plot.x,
    z: plot.z,
    rotation: plot.rotation,
    level: 1,
    condition: 100,
    uncollectedIncome: 0,
    lastCollectedAt: now,
    builtByUid: actorUid,
    builtAt: now,
    units: def.isRental ? createRentalUnits(defId, def.unitCount, now) : [],
    decorations: []
  };

  // Generate instant rental applications if rental property built
  const extraApps: RentalApplication[] = [];
  if (def.isRental) {
    for (let i = 0; i < Math.min(2, def.unitCount); i++) {
      const tenant = generateTenantProfile(now + i * 97, def.unlockLevel);
      extraApps.push({
        id: `app_${now}_${i}`,
        buildingInstanceId: newBuilding.instanceId,
        unitIndex: i,
        tenant,
        offeredRent: Math.min(tenant.maxRentBudget, newBuilding.units[i].rentPrice + 25),
        message: `Hi landlords! I love ${def.name} and would be thrilled to rent ${newBuilding.units[i].roomName}.`,
        createdAt: now
      });
    }
  }

  const updated = recalculateCityMetrics({
    ...state,
    cash: state.cash - def.cashCost + Math.round(def.xpReward * 1.2), // construction reward bonus
    diamonds: state.diamonds - def.diamondCost,
    xp: state.xp + def.xpReward,
    buildings: [...state.buildings, newBuilding],
    applications: [...extraApps, ...state.applications].slice(0, 12),
    missions: {
      ...state.missions,
      stats: {
        ...state.missions.stats,
        totalBuilt: state.missions.stats.totalBuilt + 1
      }
    },
    updatedAt: now,
    version: state.version + 1
  });

  return { state: updated };
}

export function getUpgradeCost(defId: string, currentLevel: number): { cash: number; diamonds: number } {
  const def = BUILDING_MAP[defId];
  if (!def) return { cash: 999999, diamonds: 0 };
  const base = def.cashCost > 0 ? def.cashCost : 1500;
  return {
    cash: Math.round(base * (0.65 + currentLevel * 0.45)),
    diamonds: currentLevel >= 4 ? 3 : 0
  };
}

export function upgradeBuilding(state: CityRoomState, instanceId: string): { state: CityRoomState; error?: string } {
  const target = state.buildings.find((b) => b.instanceId === instanceId);
  if (!target) return { state, error: 'Building not found.' };
  const def = BUILDING_MAP[target.defId];
  if (!def) return { state, error: 'Building definition missing.' };
  if (target.level >= def.maxLevel) return { state, error: 'Already at max level.' };

  const cost = getUpgradeCost(target.defId, target.level);
  if (state.cash < cost.cash) return { state, error: `Need $${cost.cash.toLocaleString()} Cash.` };
  if (state.diamonds < cost.diamonds) return { state, error: `Need ${cost.diamonds} Diamonds.` };

  const now = Date.now();
  const nextLevel = target.level + 1;
  const buildings = state.buildings.map((b) => {
    if (b.instanceId !== instanceId) return b;
    let units = b.units;
    // Blossom apartments gain penthouse units at level 5
    if (b.defId === 'blossom_apartments' && nextLevel === 5 && units.length < 6) {
      units = [...units, ...createRentalUnits(b.defId, 2, now).map((u, idx) => ({ ...u, unitIndex: units.length + idx, roomName: `Penthouse ${units.length + idx + 1}` }))];
    }
    return {
      ...b,
      level: nextLevel,
      condition: 100,
      units
    };
  });

  return {
    state: recalculateCityMetrics({
      ...state,
      cash: state.cash - cost.cash,
      diamonds: state.diamonds - cost.diamonds,
      xp: state.xp + Math.round(def.xpReward * 0.65),
      buildings,
      missions: {
        ...state.missions,
        stats: {
          ...state.missions.stats,
          totalUpgraded: state.missions.stats.totalUpgraded + 1
        }
      },
      updatedAt: now,
      version: state.version + 1
    })
  };
}

export function repairBuilding(state: CityRoomState, instanceId: string): { state: CityRoomState; error?: string } {
  const target = state.buildings.find((b) => b.instanceId === instanceId);
  if (!target) return { state, error: 'Building not found.' };
  const cost = Math.max(80, Math.round((100 - target.condition) * 4));
  if (state.cash < cost) return { state, error: `Need $${cost} Cash to maintain facility.` };

  const now = Date.now();
  return {
    state: {
      ...state,
      cash: state.cash - cost,
      xp: state.xp + 30,
      buildings: state.buildings.map((b) => (b.instanceId === instanceId ? { ...b, condition: 100 } : b)),
      updatedAt: now,
      version: state.version + 1
    }
  };
}

export function collectBuildingIncome(state: CityRoomState, instanceId: string): { state: CityRoomState; collected: number } {
  const target = state.buildings.find((b) => b.instanceId === instanceId);
  if (!target) return { state, collected: 0 };

  const rentSum = target.units.reduce((sum, u) => sum + u.pendingRent, 0);
  const total = Math.round(target.uncollectedIncome + rentSum);
  if (total <= 0) return { state, collected: 0 };

  const now = Date.now();
  const buildings = state.buildings.map((b) =>
    b.instanceId !== instanceId
      ? b
      : {
          ...b,
          uncollectedIncome: 0,
          lastCollectedAt: now,
          units: b.units.map((u) => ({ ...u, pendingRent: 0, lastRentTick: now }))
        }
  );

  return {
    collected: total,
    state: recalculateCityMetrics({
      ...state,
      cash: state.cash + total,
      xp: state.xp + Math.max(12, Math.round(total * 0.05)),
      buildings,
      missions: {
        ...state.missions,
        stats: {
          ...state.missions.stats,
          totalRentCollected: state.missions.stats.totalRentCollected + Math.round(rentSum),
          totalCashEarned: state.missions.stats.totalCashEarned + total
        }
      },
      updatedAt: now,
      version: state.version + 1
    })
  };
}

export function collectAllIncome(state: CityRoomState): { state: CityRoomState; collected: number } {
  let totalCash = 0;
  let totalRent = 0;
  const now = Date.now();

  const buildings = state.buildings.map((b) => {
    const rent = b.units.reduce((sum, u) => sum + u.pendingRent, 0);
    const biz = b.uncollectedIncome;
    if (rent + biz <= 0) return b;
    totalRent += rent;
    totalCash += rent + biz;
    return {
      ...b,
      uncollectedIncome: 0,
      lastCollectedAt: now,
      units: b.units.map((u) => ({ ...u, pendingRent: 0, lastRentTick: now }))
    };
  });

  totalCash = Math.round(totalCash);
  if (totalCash <= 0) return { state, collected: 0 };

  return {
    collected: totalCash,
    state: recalculateCityMetrics({
      ...state,
      cash: state.cash + totalCash,
      xp: state.xp + Math.max(20, Math.round(totalCash * 0.05)),
      buildings,
      missions: {
        ...state.missions,
        stats: {
          ...state.missions.stats,
          totalRentCollected: state.missions.stats.totalRentCollected + Math.round(totalRent),
          totalCashEarned: state.missions.stats.totalCashEarned + totalCash
        }
      },
      updatedAt: now,
      version: state.version + 1
    })
  };
}

export function furnishRentalUnit(
  state: CityRoomState,
  buildingInstanceId: string,
  unitIndex: number,
  furnitureId: string
): { state: CityRoomState; error?: string } {
  const item = FURNITURE_MAP[furnitureId];
  if (!item) return { state, error: 'Furniture not found.' };
  const b = state.buildings.find((itemB) => itemB.instanceId === buildingInstanceId);
  if (!b) return { state, error: 'Apartment not found.' };
  const unit = b.units[unitIndex];
  if (!unit) return { state, error: 'Unit not found.' };
  if (unit.furnitureIds.includes(furnitureId)) return { state, error: 'Already placed in this room.' };
  if (state.cash < item.cashCost) return { state, error: `Need $${item.cashCost} Cash.` };
  if (state.diamonds < item.diamondCost) return { state, error: `Need ${item.diamondCost} Diamonds.` };

  const now = Date.now();
  const buildings = state.buildings.map((itemB) => {
    if (itemB.instanceId !== buildingInstanceId) return itemB;
    return {
      ...itemB,
      units: itemB.units.map((u) =>
        u.unitIndex !== unitIndex
          ? u
          : {
              ...u,
              furnitureIds: [...u.furnitureIds, furnitureId],
              comfortScore: Math.min(100, u.comfortScore + item.comfortBonus),
              rentPrice: u.rentPrice + item.rentBonus,
              satisfaction: Math.min(100, u.satisfaction + 8)
            }
      )
    };
  });

  return {
    state: recalculateCityMetrics({
      ...state,
      cash: state.cash - item.cashCost,
      diamonds: state.diamonds - item.diamondCost,
      xp: state.xp + 45,
      buildings,
      missions: {
        ...state.missions,
        stats: {
          ...state.missions.stats,
          totalFurniturePlaced: state.missions.stats.totalFurniturePlaced + 1
        }
      },
      updatedAt: now,
      version: state.version + 1
    })
  };
}

export function setUnitRentPrice(
  state: CityRoomState,
  buildingInstanceId: string,
  unitIndex: number,
  newRentPrice: number
): CityRoomState {
  const clamped = Math.max(80, Math.min(1200, Math.round(newRentPrice)));
  const now = Date.now();
  return {
    ...state,
    buildings: state.buildings.map((b) =>
      b.instanceId !== buildingInstanceId
        ? b
        : {
            ...b,
            units: b.units.map((u) => {
              if (u.unitIndex !== unitIndex) return u;
              const budgetDiff = u.tenant ? u.tenant.maxRentBudget - clamped : 100;
              const satDelta = budgetDiff < 0 ? -6 : 2;
              return {
                ...u,
                rentPrice: clamped,
                satisfaction: Math.max(25, Math.min(100, u.satisfaction + satDelta))
              };
            })
          }
    ),
    updatedAt: now,
    version: state.version + 1
  };
}

export function approveRentalApplication(
  state: CityRoomState,
  applicationId: string
): { state: CityRoomState; error?: string } {
  const app = state.applications.find((a) => a.id === applicationId);
  if (!app) return { state, error: 'Application no longer available.' };

  const b = state.buildings.find((item) => item.instanceId === app.buildingInstanceId);
  if (!b) return { state, error: 'Building not found.' };

  // Find target unit or first vacant unit
  const vacantUnit =
    b.units[app.unitIndex] && !b.units[app.unitIndex].tenant
      ? b.units[app.unitIndex]
      : b.units.find((u) => !u.tenant);

  if (!vacantUnit) {
    return { state, error: 'All units in this building are currently occupied.' };
  }

  const now = Date.now();
  const buildings = state.buildings.map((item) =>
    item.instanceId !== b.instanceId
      ? item
      : {
          ...item,
          units: item.units.map((u) =>
            u.unitIndex !== vacantUnit.unitIndex
              ? u
              : {
                  ...u,
                  tenant: app.tenant,
                  rentPrice: Math.max(u.rentPrice, app.offeredRent),
                  satisfaction: 88,
                  lastRentTick: now
                }
          )
        }
  );

  return {
    state: recalculateCityMetrics({
      ...state,
      cash: state.cash + 150, // move-in signing fee
      xp: state.xp + 75,
      buildings,
      applications: state.applications.filter((a) => a.id !== applicationId),
      updatedAt: now,
      version: state.version + 1
    })
  };
}

export function rejectRentalApplication(state: CityRoomState, applicationId: string): CityRoomState {
  return {
    ...state,
    applications: state.applications.filter((a) => a.id !== applicationId),
    updatedAt: Date.now(),
    version: state.version + 1
  };
}

export function resolveTenantRequest(state: CityRoomState, requestId: string): { state: CityRoomState; error?: string } {
  const req = state.requests.find((r) => r.id === requestId);
  if (!req) return { state, error: 'Request already resolved.' };
  const now = Date.now();

  const buildings = state.buildings.map((b) =>
    b.instanceId !== req.buildingInstanceId
      ? b
      : {
          ...b,
          condition: Math.min(100, b.condition + 10),
          units: b.units.map((u) =>
            u.unitIndex !== req.unitIndex
              ? u
              : { ...u, satisfaction: Math.min(100, u.satisfaction + req.satisfactionImpact) }
          )
        }
  );

  return {
    state: recalculateCityMetrics({
      ...state,
      cash: state.cash + req.rewardCash,
      diamonds: state.diamonds + req.rewardDiamonds,
      xp: state.xp + 55,
      buildings,
      requests: state.requests.filter((r) => r.id !== requestId),
      missions: {
        ...state.missions,
        stats: {
          ...state.missions.stats,
          totalRequestsSolved: state.missions.stats.totalRequestsSolved + 1,
          totalCashEarned: state.missions.stats.totalCashEarned + req.rewardCash
        }
      },
      updatedAt: now,
      version: state.version + 1
    })
  };
}

export function unlockDistrict(state: CityRoomState, districtId: DistrictId): { state: CityRoomState; error?: string } {
  const def = DISTRICT_MAP[districtId];
  if (!def) return { state, error: 'Unknown district.' };
  if (state.unlockedDistricts.includes(districtId)) return { state, error: 'District already unlocked.' };
  if (state.level < def.unlockLevel) return { state, error: `Requires City Level ${def.unlockLevel}.` };
  if (state.cash < def.unlockCashCost) return { state, error: `Need $${def.unlockCashCost.toLocaleString()} Cash.` };

  const now = Date.now();
  return {
    state: recalculateCityMetrics({
      ...state,
      cash: state.cash - def.unlockCashCost,
      xp: state.xp + 250,
      unlockedDistricts: [...state.unlockedDistricts, districtId],
      updatedAt: now,
      version: state.version + 1
    })
  };
}

export function performRelationshipTask(
  state: CityRoomState,
  taskId: string,
  actorName: string
): { state: CityRoomState; error?: string } {
  const task = RELATIONSHIP_TASKS.find((t) => t.id === taskId);
  if (!task) return { state, error: 'Task not found.' };
  if (state.relationship.bondLevel < task.minBondLevel) {
    return { state, error: `Requires Couple Bond Level ${task.minBondLevel}.` };
  }
  const now = Date.now();
  const readyAt = state.relationship.taskCooldowns[taskId] ?? 0;
  if (now < readyAt) {
    const secs = Math.ceil((readyAt - now) / 1000);
    return { state, error: `Ready in ${secs}s.` };
  }

  const nextBondXp = state.relationship.bondXp + task.bondXp;
  const nextBondLevel = computeBondLevel(nextBondXp);
  const unlocked = BOND_UNLOCKS.filter((u) => u.level <= nextBondLevel).map((u) => u.interaction);

  return {
    state: recalculateCityMetrics({
      ...state,
      cash: state.cash + task.rewardCash,
      diamonds: state.diamonds + task.rewardDiamonds,
      xp: state.xp + 75,
      relationship: {
        ...state.relationship,
        bondXp: nextBondXp,
        bondLevel: nextBondLevel,
        understandingScore: Math.min(100, state.relationship.understandingScore + 4),
        datesCompleted:
          task.category === 'date' || task.category === 'movie'
            ? state.relationship.datesCompleted + 1
            : state.relationship.datesCompleted,
        tasksCompleted: state.relationship.tasksCompleted + 1,
        unlockedInteractions: unlocked,
        taskCooldowns: {
          ...state.relationship.taskCooldowns,
          [taskId]: now + task.cooldownSec * 1000
        },
        recentMemories: [
          {
            id: `mem_${now}`,
            title: `${task.icon} ${task.title}`,
            timestamp: now,
            actorName
          },
          ...state.relationship.recentMemories
        ].slice(0, 18)
      },
      missions: {
        ...state.missions,
        stats: {
          ...state.missions.stats,
          totalRelationshipTasks: state.missions.stats.totalRelationshipTasks + 1,
          totalCashEarned: state.missions.stats.totalCashEarned + task.rewardCash
        }
      },
      updatedAt: now,
      version: state.version + 1
    })
  };
}

export function sendCoupleGift(
  state: CityRoomState,
  giftId: string,
  actorName: string
): { state: CityRoomState; error?: string; giftName?: string; giftMessage?: string } {
  const gift = COUPLE_GIFTS.find((g) => g.id === giftId);
  if (!gift) return { state, error: 'Gift not found.' };
  if (state.cash < gift.cashCost) return { state, error: `Need $${gift.cashCost} Cash.` };
  if (state.diamonds < gift.diamondCost) return { state, error: `Need ${gift.diamondCost} Diamonds.` };

  const now = Date.now();
  const nextBondXp = state.relationship.bondXp + gift.bondXp;
  const nextBondLevel = computeBondLevel(nextBondXp);
  const unlocked = BOND_UNLOCKS.filter((u) => u.level <= nextBondLevel).map((u) => u.interaction);

  return {
    giftName: gift.name,
    giftMessage: gift.message,
    state: recalculateCityMetrics({
      ...state,
      cash: state.cash - gift.cashCost,
      diamonds: state.diamonds - gift.diamondCost,
      xp: state.xp + 60,
      relationship: {
        ...state.relationship,
        bondXp: nextBondXp,
        bondLevel: nextBondLevel,
        understandingScore: Math.min(100, state.relationship.understandingScore + 5),
        giftsSent: state.relationship.giftsSent + 1,
        unlockedInteractions: unlocked,
        recentMemories: [
          {
            id: `mem_gift_${now}`,
            title: `${gift.icon} Sent ${gift.name}`,
            timestamp: now,
            actorName
          },
          ...state.relationship.recentMemories
        ].slice(0, 18)
      },
      updatedAt: now,
      version: state.version + 1
    })
  };
}

export function upgradeCollegeFacility(
  state: CityRoomState,
  facilityKey: keyof CityRoomState['college']['facilities']
): { state: CityRoomState; error?: string } {
  if (!state.college.unlocked) {
    return { state, error: 'Build Metro Tech University Campus first!' };
  }
  const fac = COLLEGE_FACILITIES.find((f) => f.key === facilityKey);
  if (!fac) return { state, error: 'Facility not found.' };
  const currentLvl = state.college.facilities[facilityKey];
  if (currentLvl >= 5) return { state, error: 'Facility is already maxed out!' };

  const cost = Math.round(fac.baseUpgradeCost * (0.8 + currentLvl * 0.55));
  if (state.cash < cost) return { state, error: `Need $${cost.toLocaleString()} Cash.` };

  const now = Date.now();
  return {
    state: recalculateCityMetrics({
      ...state,
      cash: state.cash - cost,
      xp: state.xp + 140,
      college: {
        ...state.college,
        campusRating: Math.min(100, state.college.campusRating + fac.ratingBoost),
        facilities: {
          ...state.college.facilities,
          [facilityKey]: currentLvl + 1
        }
      },
      missions: {
        ...state.missions,
        stats: {
          ...state.missions.stats,
          totalCampusUpgrades: state.missions.stats.totalCampusUpgrades + 1
        }
      },
      updatedAt: now,
      version: state.version + 1
    })
  };
}

export function unlockStudentClub(state: CityRoomState, clubId: string): { state: CityRoomState; error?: string } {
  if (!state.college.unlocked) return { state, error: 'Build Metro Tech University Campus first!' };
  const club = STUDENT_CLUBS.find((c) => c.id === clubId);
  if (!club) return { state, error: 'Club not found.' };
  if (state.college.activeClubs.includes(clubId)) return { state, error: 'Club already active.' };
  if (state.cash < club.costCash) return { state, error: `Need $${club.costCash} Cash.` };

  const now = Date.now();
  return {
    state: recalculateCityMetrics({
      ...state,
      cash: state.cash - club.costCash,
      xp: state.xp + 95,
      college: {
        ...state.college,
        campusRating: Math.min(100, state.college.campusRating + club.ratingBoost),
        activeClubs: [...state.college.activeClubs, clubId]
      },
      updatedAt: now,
      version: state.version + 1
    })
  };
}

export function launchCampusFestival(state: CityRoomState, festivalId: string): { state: CityRoomState; error?: string } {
  if (!state.college.unlocked) return { state, error: 'Build Metro Tech University Campus first!' };
  const fest = CAMPUS_FESTIVALS.find((f) => f.id === festivalId);
  if (!fest) return { state, error: 'Festival not found.' };
  if (state.cash < fest.costCash) return { state, error: `Need $${fest.costCash} Cash.` };

  const now = Date.now();
  return {
    state: {
      ...state,
      cash: state.cash - fest.costCash,
      diamonds: state.diamonds + 6,
      xp: state.xp + 180,
      college: {
        ...state.college,
        activeFestival: {
          name: fest.name,
          endsAt: now + fest.durationSec * 1000,
          boostMultiplier: fest.boostMultiplier
        }
      },
      activeEvent: {
        id: fest.id,
        title: `${fest.icon} ${fest.name}`,
        description: `Campus celebration boosting all city income by ${fest.boostMultiplier}x!`,
        icon: fest.icon,
        incomeMultiplier: fest.boostMultiplier,
        startedAt: now,
        endsAt: now + fest.durationSec * 1000
      },
      updatedAt: now,
      version: state.version + 1
    }
  };
}

export function claimDailyReward(state: CityRoomState, uid: string): { state: CityRoomState; cash: number; diamonds: number; streak: number; error?: string } {
  const now = Date.now();
  const last = state.lastDailyRewardByUid[uid] ?? 0;
  const oneDayMs = 20 * 60 * 60 * 1000;
  if (now - last < oneDayMs) {
    const hrs = Math.ceil((oneDayMs - (now - last)) / (60 * 60 * 1000));
    return { state, cash: 0, diamonds: 0, streak: state.dailyStreakByUid[uid] ?? 1, error: `Next daily reward in ${hrs}h.` };
  }

  const prevStreak = state.dailyStreakByUid[uid] ?? 0;
  const streak = prevStreak >= 7 ? 1 : prevStreak + 1;
  const cash = 800 + streak * 300;
  const diamonds = 8 + streak * 3;

  return {
    cash,
    diamonds,
    streak,
    state: recalculateCityMetrics({
      ...state,
      cash: state.cash + cash,
      diamonds: state.diamonds + diamonds,
      xp: state.xp + 80,
      lastDailyRewardByUid: { ...state.lastDailyRewardByUid, [uid]: now },
      dailyStreakByUid: { ...state.dailyStreakByUid, [uid]: streak },
      updatedAt: now,
      version: state.version + 1
    })
  };
}

export function getMissionProgress(state: CityRoomState, mission: MissionDefinition): { current: number; target: number; completed: boolean } {
  const target = mission.targetCount;
  let current = 0;

  switch (mission.targetType) {
    case 'build_any':
      current = state.buildings.length;
      break;
    case 'build_def':
      current = state.buildings.filter((b) => b.defId === mission.targetKey).length;
      break;
    case 'build_category':
      current = state.buildings.filter((b) => BUILDING_MAP[b.defId]?.category === mission.targetKey).length;
      break;
    case 'upgrade_count':
      current = state.missions.stats.totalUpgraded;
      break;
    case 'tenant_count':
      current = state.buildings.reduce(
        (sum, b) => sum + b.units.filter((u) => u.tenant !== null).length,
        0
      );
      break;
    case 'collect_rent':
      current = state.missions.stats.totalRentCollected;
      break;
    case 'relationship_task':
      current = state.missions.stats.totalRelationshipTasks;
      break;
    case 'bond_level':
      current = state.relationship.bondLevel;
      break;
    case 'campus_upgrade':
      current = state.missions.stats.totalCampusUpgrades;
      break;
    case 'population':
      current = state.population;
      break;
    case 'cash_earned':
      current = state.missions.stats.totalCashEarned;
      break;
    case 'furniture_count':
      current = state.missions.stats.totalFurniturePlaced;
      break;
    case 'solve_requests':
      current = state.missions.stats.totalRequestsSolved;
      break;
    case 'districts_unlocked':
      current = state.unlockedDistricts.length;
      break;
  }

  return {
    current: Math.min(current, target),
    target,
    completed: current >= target
  };
}

export function claimMissionReward(state: CityRoomState, missionId: string): { state: CityRoomState; error?: string } {
  const mission = ALL_MISSIONS.find((m) => m.id === missionId);
  if (!mission) return { state, error: 'Mission not found.' };
  if (state.missions.claimedIds.includes(missionId)) return { state, error: 'Reward already claimed.' };
  const prog = getMissionProgress(state, mission);
  if (!prog.completed) return { state, error: 'Mission objective not yet complete.' };

  const now = Date.now();
  return {
    state: recalculateCityMetrics({
      ...state,
      cash: state.cash + mission.rewardCash,
      diamonds: state.diamonds + mission.rewardDiamonds,
      xp: state.xp + mission.rewardXp,
      missions: {
        ...state.missions,
        completedIds: state.missions.completedIds.includes(missionId)
          ? state.missions.completedIds
          : [...state.missions.completedIds, missionId],
        claimedIds: [...state.missions.claimedIds, missionId]
      },
      updatedAt: now,
      version: state.version + 1
    })
  };
}

/**
 * Advances city passive income, apartment rent accumulation, facility wear,
 * rental applications, and tenant requests on a deterministic delta interval.
 */
export function tickCityEconomy(state: CityRoomState, deltaSec: number, now = Date.now()): CityRoomState {
  if (deltaSec <= 0) return state;

  const hasPolice = state.buildings.some((b) => b.defId === 'metro_police_hq');
  const safetyBonus = hasPolice ? 0.12 : 0;

  let activeEvent = state.activeEvent;
  if (activeEvent && now > activeEvent.endsAt) activeEvent = null;

  let activeFestival = state.college.activeFestival;
  if (activeFestival && now > activeFestival.endsAt) activeFestival = null;

  const eventMult = activeEvent ? activeEvent.incomeMultiplier : 1;

  const buildings = state.buildings.map((b) => {
    const def = BUILDING_MAP[b.defId];
    if (!def) return b;
    const conditionFactor = 0.65 + (b.condition / 100) * 0.35;
    const levelMult = 1 + (b.level - 1) * 0.25;
    const bizIncome = (def.baseIncomePerMin / 60) * deltaSec * levelMult * conditionFactor * eventMult;

    const units = b.units.map((u) => {
      if (!u.tenant) return u;
      const perMin = calculateUnitRentPerMin(u, b.level, safetyBonus) * eventMult;
      const earned = (perMin / 60) * deltaSec;
      return {
        ...u,
        pendingRent: Math.min(perMin * 25, u.pendingRent + earned),
        lastRentTick: now
      };
    });

    const nextCondition = Math.max(45, b.condition - deltaSec * 0.015);
    return {
      ...b,
      condition: nextCondition,
      uncollectedIncome: Math.min(Math.max(400, def.baseIncomePerMin * 25), b.uncollectedIncome + bizIncome),
      units
    };
  });

  // Periodically generate new tenant applications for vacant units
  let applications = state.applications;
  if (applications.length < 5) {
    for (const b of buildings) {
      const def = BUILDING_MAP[b.defId];
      if (!def?.isRental) continue;
      const vacant = b.units.find(
        (u) => !u.tenant && !applications.some((a) => a.buildingInstanceId === b.instanceId && a.unitIndex === u.unitIndex)
      );
      if (vacant) {
        const tenant = generateTenantProfile(Math.floor(now / 1000) + vacant.unitIndex * 17, def.unlockLevel);
        applications = [
          ...applications,
          {
            id: `app_${now}_${b.instanceId.slice(-4)}_${vacant.unitIndex}`,
            buildingInstanceId: b.instanceId,
            unitIndex: vacant.unitIndex,
            tenant,
            offeredRent: Math.min(tenant.maxRentBudget, vacant.rentPrice + 20),
            message: `I'd love to move into ${vacant.roomName} at ${def.name}!`,
            createdAt: now
          }
        ];
        break;
      }
    }
  }

  // Periodically generate tenant requests/complaints if < 3 active
  let requests: TenantRequest[] = state.requests;
  if (requests.length < 3) {
    const occupiedPairs: Array<{ b: PlacedBuilding; u: RentalUnit }> = [];
    buildings.forEach((b) =>
      b.units.forEach((u) => {
        if (u.tenant) occupiedPairs.push({ b, u });
      })
    );
    if (occupiedPairs.length > 0 && Math.floor(now / 15000) !== Math.floor((now - deltaSec * 1000) / 15000)) {
      const pickPair = occupiedPairs[Math.floor(now / 1000) % occupiedPairs.length];
      const tpl = TENANT_REQUEST_TEMPLATES[Math.floor(now / 1000) % TENANT_REQUEST_TEMPLATES.length];
      if (pickPair.u.tenant && !requests.some((r) => r.buildingInstanceId === pickPair.b.instanceId && r.unitIndex === pickPair.u.unitIndex)) {
        requests = [
          ...requests,
          {
            id: `req_${now}_${pickPair.u.unitIndex}`,
            buildingInstanceId: pickPair.b.instanceId,
            unitIndex: pickPair.u.unitIndex,
            tenantName: pickPair.u.tenant.name,
            kind: tpl.kind,
            title: tpl.title,
            description: tpl.description,
            rewardCash: tpl.rewardCash,
            rewardDiamonds: tpl.rewardDiamonds,
            satisfactionImpact: tpl.satisfactionImpact,
            createdAt: now
          }
        ];
      }
    }
  }

  return {
    ...state,
    buildings,
    applications,
    requests,
    activeEvent,
    college: {
      ...state.college,
      activeFestival
    },
    updatedAt: now
  };
}
