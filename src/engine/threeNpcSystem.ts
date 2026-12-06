import * as THREE from 'three';
import { BUILDING_MAP } from '../data/buildings';
import { CityRoomState, ExpressionType, NpcRole, NpcSnapshot } from '../types/game';

interface InternalNpc {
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
  targetX: number;
  targetZ: number;
  speed: number;
  phase: number;
  color: THREE.Color;
}

interface InternalVehicle {
  kind: 'car' | 'bike';
  x: number;
  z: number;
  axis: 'x' | 'z';
  dir: 1 | -1;
  laneCoord: number;
  speed: number;
  color: THREE.Color;
}

const NPC_FIRST = ['Aarav', 'Mia', 'Noah', 'Zoe', 'Leo', 'Priya', 'Liam', 'Hana', 'Rohan', 'Chloe', 'Ethan', 'Nadia', 'Lucas', 'Kiara', 'Sam', 'Elena'];
const NPC_LAST = ['Patel', 'Kim', 'Carter', 'Lin', 'Sharma', 'Brooks', 'Rivera', 'Tanaka', 'Mehta', 'Vance', 'Silva', 'Chen'];
const PERSONALITIES = ['Cheerful Commuter', 'Coffee Lover', 'Honor Student', 'Fitness Fan', 'Weekend Shopper', 'Tech Creative', 'Bookworm'];
const SHIRT_COLORS = ['#fb7185', '#38bdf8', '#34d399', '#fbbf24', '#a78bfa', '#f97316', '#f43f5e', '#14b8a6', '#e2e8f0'];
const CAR_COLORS = ['#ef4444', '#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#f8fafc', '#0ea5e9', '#ec4899'];

const ROAD_LINES = [-22, 0, 22, 44, 66];

export class MetropolitanNpcSystem {
  private npcs: InternalNpc[] = [];
  private vehicles: InternalVehicle[] = [];
  private maxNpcs = 220;
  private maxVehicles = 44;

  public bodyInstanced: THREE.InstancedMesh;
  public headInstanced: THREE.InstancedMesh;
  public carInstanced: THREE.InstancedMesh;
  public bikeInstanced: THREE.InstancedMesh;
  private dummy = new THREE.Object3D();

  constructor(scene: THREE.Scene) {
    const bodyGeo = new THREE.CylinderGeometry(0.2, 0.24, 0.72, 8);
    const bodyMat = new THREE.MeshStandardMaterial({ roughness: 0.6 });
    this.bodyInstanced = new THREE.InstancedMesh(bodyGeo, bodyMat, this.maxNpcs);
    this.bodyInstanced.count = 0;

    const headGeo = new THREE.SphereGeometry(0.22, 10, 8);
    const headMat = new THREE.MeshStandardMaterial({ color: '#fde2cc', roughness: 0.5 });
    this.headInstanced = new THREE.InstancedMesh(headGeo, headMat, this.maxNpcs);
    this.headInstanced.count = 0;

    const carGeo = new THREE.BoxGeometry(1.4, 0.72, 2.5);
    const carMat = new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.25 });
    this.carInstanced = new THREE.InstancedMesh(carGeo, carMat, this.maxVehicles);
    this.carInstanced.count = 0;

    const bikeGeo = new THREE.BoxGeometry(0.42, 0.58, 1.25);
    const bikeMat = new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.2 });
    this.bikeInstanced = new THREE.InstancedMesh(bikeGeo, bikeMat, this.maxVehicles);
    this.bikeInstanced.count = 0;

    scene.add(this.bodyInstanced, this.headInstanced, this.carInstanced, this.bikeInstanced);
  }

  public syncPopulation(city: CityRoomState, qualityMultiplier: number): void {
    const desiredNpcs = Math.min(
      this.maxNpcs,
      Math.max(24, Math.round((24 + city.population * 0.48) * qualityMultiplier))
    );
    const desiredVehicles = Math.min(
      this.maxVehicles,
      Math.max(8, Math.round((8 + city.buildings.length * 1.6) * qualityMultiplier))
    );

    while (this.npcs.length < desiredNpcs) {
      this.npcs.push(this.spawnNpc(this.npcs.length, city));
    }
    if (this.npcs.length > desiredNpcs) {
      this.npcs.length = desiredNpcs;
    }

    while (this.vehicles.length < desiredVehicles) {
      this.vehicles.push(this.spawnVehicle(this.vehicles.length));
    }
    if (this.vehicles.length > desiredVehicles) {
      this.vehicles.length = desiredVehicles;
    }
  }

  private pickDestination(city: CityRoomState, seed: number): { x: number; z: number; name: string; activity: string; role: NpcRole } {
    const buildings = city.buildings;
    if (buildings.length > 0 && seed % 5 !== 0) {
      const b = buildings[Math.abs(seed) % buildings.length];
      const def = BUILDING_MAP[b.defId];
      if (def) {
        let activity = `Visiting ${def.name}`;
        let role: NpcRole = 'resident';
        if (def.isCollege || def.category === 'education') {
          activity = `Attending class at ${def.name}`;
          role = 'student';
        } else if (def.category === 'commercial') {
          activity = `Shopping at ${def.name}`;
          role = 'shopper';
        } else if (def.category === 'food') {
          activity = `Dining at ${def.name}`;
          role = 'shopper';
        } else if (def.category === 'corporate') {
          activity = `Working at ${def.name}`;
          role = 'worker';
        } else if (def.category === 'healthcare') {
          activity = `Medical shift at ${def.name}`;
          role = 'doctor';
        } else if (def.category === 'transit') {
          activity = `Commuting via ${def.name}`;
          role = 'commuter';
        } else if (def.isRental) {
          activity = `Checking homes at ${def.name}`;
          role = 'resident';
        }
        return {
          x: b.x + ((seed % 7) - 3) * 1.1,
          z: b.z + ((seed % 5) - 2) * 1.1,
          name: def.name,
          activity,
          role
        };
      }
    }
    const rx = ROAD_LINES[seed % ROAD_LINES.length] + (seed % 2 === 0 ? 2.8 : -2.8);
    const rz = -35 + ((seed * 19) % 115);
    return { x: rx, z: rz, name: 'Boulevard Walk', activity: 'Strolling along city sidewalk', role: 'resident' };
  }

  private spawnNpc(index: number, city: CityRoomState): InternalNpc {
    const dest = this.pickDestination(city, index * 13 + 7);
    const startX = -32 + ((index * 17) % 70);
    const startZ = -35 + ((index * 23) % 108);
    const name = `${NPC_FIRST[index % NPC_FIRST.length]} ${NPC_LAST[(index * 3) % NPC_LAST.length]}`;
    const occupations = ['Software Dev', 'Uni Student', 'Nurse', 'Designer', 'Barista', 'Analyst', 'Chef', 'Teacher'];
    return {
      id: `npc_${index}`,
      name,
      role: dest.role,
      occupation: occupations[index % occupations.length],
      personality: PERSONALITIES[index % PERSONALITIES.length],
      activity: dest.activity,
      mood: index % 4 === 0 ? 'excited' : 'happy',
      destinationName: dest.name,
      x: startX,
      z: startZ,
      targetX: dest.x,
      targetZ: dest.z,
      speed: 2.0 + (index % 4) * 0.45,
      phase: Math.random() * Math.PI * 2,
      color: new THREE.Color(SHIRT_COLORS[index % SHIRT_COLORS.length])
    };
  }

  private spawnVehicle(index: number): InternalVehicle {
    const axis = index % 2 === 0 ? 'x' : 'z';
    const dir = index % 4 < 2 ? 1 : -1;
    const laneCoord = ROAD_LINES[index % ROAD_LINES.length] + (dir > 0 ? 1.1 : -1.1);
    const kind = index % 3 === 0 ? 'bike' : 'car';
    return {
      kind,
      axis,
      dir,
      laneCoord,
      x: axis === 'x' ? -42 + (index * 9) % 86 : laneCoord,
      z: axis === 'z' ? -42 + (index * 11) % 130 : laneCoord,
      speed: kind === 'bike' ? 6.8 + (index % 3) : 9.2 + (index % 4) * 1.2,
      color: new THREE.Color(CAR_COLORS[index % CAR_COLORS.length])
    };
  }

  public update(dt: number, elapsed: number, city: CityRoomState): void {
    // Update pedestrians
    this.bodyInstanced.count = this.npcs.length;
    this.headInstanced.count = this.npcs.length;

    for (let i = 0; i < this.npcs.length; i++) {
      const n = this.npcs[i];
      const dx = n.targetX - n.x;
      const dz = n.targetZ - n.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 1.1) {
        const nextDest = this.pickDestination(city, Math.floor(elapsed * 10) + i * 29);
        n.targetX = nextDest.x;
        n.targetZ = nextDest.z;
        n.destinationName = nextDest.name;
        n.activity = nextDest.activity;
        n.role = nextDest.role;
      } else {
        const step = Math.min(dist, n.speed * dt);
        n.x += (dx / dist) * step;
        n.z += (dz / dist) * step;
      }

      const bob = Math.abs(Math.sin(elapsed * 7 + n.phase)) * 0.08;
      this.dummy.position.set(n.x, 0.42 + bob, n.z);
      this.dummy.rotation.set(0, Math.atan2(dx, dz), 0);
      this.dummy.scale.set(1, 1, 1);
      this.dummy.updateMatrix();
      this.bodyInstanced.setMatrixAt(i, this.dummy.matrix);
      this.bodyInstanced.setColorAt(i, n.color);

      this.dummy.position.set(n.x, 0.96 + bob, n.z);
      this.dummy.updateMatrix();
      this.headInstanced.setMatrixAt(i, this.dummy.matrix);
    }

    this.bodyInstanced.instanceMatrix.needsUpdate = true;
    if (this.bodyInstanced.instanceColor) this.bodyInstanced.instanceColor.needsUpdate = true;
    this.headInstanced.instanceMatrix.needsUpdate = true;

    // Update cars and bikes
    let carCount = 0;
    let bikeCount = 0;
    for (const v of this.vehicles) {
      if (v.axis === 'x') {
        v.x += v.dir * v.speed * dt;
        if (v.x > 46) v.x = -44;
        if (v.x < -44) v.x = 46;
      } else {
        v.z += v.dir * v.speed * dt;
        if (v.z > 90) v.z = -44;
        if (v.z < -44) v.z = 90;
      }

      this.dummy.position.set(v.x, v.kind === 'car' ? 0.45 : 0.38, v.z);
      const rotY = v.axis === 'x' ? (v.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (v.dir > 0 ? 0 : Math.PI);
      this.dummy.rotation.set(0, rotY, 0);
      this.dummy.scale.set(1, 1, 1);
      this.dummy.updateMatrix();

      if (v.kind === 'car' && carCount < this.maxVehicles) {
        this.carInstanced.setMatrixAt(carCount, this.dummy.matrix);
        this.carInstanced.setColorAt(carCount, v.color);
        carCount++;
      } else if (v.kind === 'bike' && bikeCount < this.maxVehicles) {
        this.bikeInstanced.setMatrixAt(bikeCount, this.dummy.matrix);
        this.bikeInstanced.setColorAt(bikeCount, v.color);
        bikeCount++;
      }
    }

    this.carInstanced.count = carCount;
    this.bikeInstanced.count = bikeCount;
    this.carInstanced.instanceMatrix.needsUpdate = true;
    if (this.carInstanced.instanceColor) this.carInstanced.instanceColor.needsUpdate = true;
    this.bikeInstanced.instanceMatrix.needsUpdate = true;
    if (this.bikeInstanced.instanceColor) this.bikeInstanced.instanceColor.needsUpdate = true;
  }

  public findNearestNpc(worldX: number, worldZ: number, maxRadius = 2.4): NpcSnapshot | null {
    let best: InternalNpc | null = null;
    let bestDist = maxRadius;
    for (const n of this.npcs) {
      const d = Math.hypot(n.x - worldX, n.z - worldZ);
      if (d < bestDist) {
        bestDist = d;
        best = n;
      }
    }
    if (!best) return null;
    return {
      id: best.id,
      name: best.name,
      role: best.role,
      occupation: best.occupation,
      personality: best.personality,
      activity: best.activity,
      mood: best.mood,
      destinationName: best.destinationName,
      x: best.x,
      z: best.z,
      vehicle: 'walk'
    };
  }

  public getPopulationBreakdown(): { pedestrians: number; vehicles: number } {
    return { pedestrians: this.npcs.length, vehicles: this.vehicles.length };
  }
}
