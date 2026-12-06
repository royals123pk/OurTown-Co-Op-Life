import { describe, expect, it } from 'vitest';
import { BUILDINGS } from '../data/buildings';
import { ALL_MISSIONS, MILESTONE_MISSIONS } from '../data/missions';
import {
  applyPartnerJoinWelcome,
  approveRentalApplication,
  claimDailyReward,
  claimMissionReward,
  collectAllIncome,
  constructBuilding,
  createInitialCityRoomState,
  furnishRentalUnit,
  getMissionProgress,
  launchCampusFestival,
  performRelationshipTask,
  sendCoupleGift,
  tickCityEconomy,
  unlockDistrict,
  unlockStudentClub,
  upgradeBuilding,
  upgradeCollegeFacility
} from '../engine/gameLogic';
import { AvatarConfig, PlayerProfile } from '../types/game';

const avatar: AvatarConfig = {
  skinTone: '#f9d6b8',
  hairStyle: 'crop',
  hairColor: '#1e293b',
  outfitStyle: 'casual',
  outfitColor: '#fb7185',
  pantsColor: '#1e293b',
  accessory: 'none'
};

const host: PlayerProfile = {
  uid: 'host_1',
  name: 'Alex',
  avatar,
  role: 'host',
  joinedAt: 1000,
  lastSeen: 1000
};

const partner: PlayerProfile = {
  uid: 'partner_2',
  name: 'Sam',
  avatar,
  role: 'partner',
  joinedAt: 2000,
  lastSeen: 2000
};

describe('OurTown Metropolitan Life Sim Engine', () => {
  it('initializes with Couple Dream Villa, cash & diamonds (no coins), and Blossom Lane unlocked', () => {
    const city = createInitialCityRoomState('482910', host, 'Our Metro');
    expect(city.roomCode).toBe('482910');
    expect(city.cash).toBe(4500);
    expect(city.diamonds).toBe(35);
    expect(city.buildings[0].defId).toBe('couple_dream_villa');
    expect(city.unlockedDistricts).toEqual(['blossom_lane']);
    expect(BUILDINGS.length).toBeGreaterThanOrEqual(25);
    expect(MILESTONE_MISSIONS.length).toBe(10);
    expect(ALL_MISSIONS.length).toBeGreaterThan(100);
  });

  it('grants Couple Welcome Rewards when second player connects for the first time', () => {
    const city = createInitialCityRoomState('123456', host);
    const joined = applyPartnerJoinWelcome(city, partner);

    expect(joined.coupleWelcomeClaimed).toBe(true);
    expect(joined.memberIds).toEqual(['host_1', 'partner_2']);
    expect(joined.cash).toBe(city.cash + 3500);
    expect(joined.diamonds).toBe(city.diamonds + 45);
    expect(joined.relationship.bondXp).toBeGreaterThan(city.relationship.bondXp);
    expect(joined.cityName).toContain('Alex & Sam');
  });

  it('supports constructing apartments, furnishing rooms, approving tenants, and collecting rent', () => {
    let city = applyPartnerJoinWelcome(createInitialCityRoomState('654321', host), partner);

    const buildRes = constructBuilding(city, 'blossom_apartments', 'plot_blossom_apt_1', 'host_1');
    expect(buildRes.error).toBeUndefined();
    city = buildRes.state;

    const apt = city.buildings.find((b) => b.defId === 'blossom_apartments')!;
    expect(apt).toBeDefined();
    expect(apt.units.length).toBe(4);
    expect(city.applications.length).toBeGreaterThan(0);

    // Furnish room 0
    const furnRes = furnishRentalUnit(city, apt.instanceId, 0, 'bed_cozy');
    expect(furnRes.error).toBeUndefined();
    city = furnRes.state;

    // Approve first tenant application
    const appId = city.applications[0].id;
    const appRes = approveRentalApplication(city, appId);
    expect(appRes.error).toBeUndefined();
    city = appRes.state;

    // Advance economy by 60 seconds and collect all
    city = tickCityEconomy(city, 60);
    const colRes = collectAllIncome(city);
    expect(colRes.collected).toBeGreaterThan(200);
    city = colRes.state;

    // Milestone Lv1 should now be claimable
    const ms1 = getMissionProgress(city, MILESTONE_MISSIONS[0]);
    expect(ms1.completed).toBe(true);
    const claimRes = claimMissionReward(city, MILESTONE_MISSIONS[0].id);
    expect(claimRes.error).toBeUndefined();
  });

  it('advances couple relationship tasks, gifts, and bond level', () => {
    let city = applyPartnerJoinWelcome(createInitialCityRoomState('777888', host), partner);
    const tRes = performRelationshipTask(city, 'task_breakfast', 'Alex');
    expect(tRes.error).toBeUndefined();
    city = tRes.state;

    const gRes = sendCoupleGift(city, 'gift_ring', 'Sam');
    expect(gRes.error).toBeUndefined();
    city = gRes.state;

    expect(city.relationship.bondLevel).toBeGreaterThanOrEqual(2);
    expect(city.relationship.unlockedInteractions).toContain('hug');
  });

  it('supports district expansion, building upgrades, daily rewards, and college campus life', () => {
    let city = createInitialCityRoomState('999111', host);
    city = { ...city, cash: 50000, diamonds: 100, level: 8, xp: 8000 };

    const daily = claimDailyReward(city, 'host_1');
    expect(daily.error).toBeUndefined();
    expect(daily.cash).toBeGreaterThan(800);
    city = daily.state;

    const distRes = unlockDistrict(city, 'university_heights');
    expect(distRes.error).toBeUndefined();
    city = distRes.state;

    const uniRes = constructBuilding(city, 'metro_tech_university', 'plot_uni_campus', 'host_1');
    expect(uniRes.error).toBeUndefined();
    city = uniRes.state;
    expect(city.college.unlocked).toBe(true);

    const facRes = upgradeCollegeFacility(city, 'library');
    expect(facRes.error).toBeUndefined();
    city = facRes.state;

    const clubRes = unlockStudentClub(city, 'club_robotics');
    expect(clubRes.error).toBeUndefined();
    city = clubRes.state;

    const festRes = launchCampusFestival(city, 'fest_spring');
    expect(festRes.error).toBeUndefined();
    expect(festRes.state.college.activeFestival).not.toBeNull();

    const upRes = upgradeBuilding(festRes.state, festRes.state.buildings[0].instanceId);
    expect(upRes.error).toBeUndefined();
  });
});
