import * as THREE from 'three';
import { BUILDING_MAP } from '../data/buildings';
import { PlacedBuilding } from '../types/game';

function box(w: number, h: number, d: number, color: string, roughness = 0.65, metalness = 0.08): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color, roughness, metalness })
  );
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function glassBox(w: number, h: number, d: number, color = '#7dd3fc'): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({
      color,
      roughness: 0.18,
      metalness: 0.35,
      emissive: color,
      emissiveIntensity: 0.14
    })
  );
  m.castShadow = true;
  return m;
}

function createIncomeBadgeSprite(): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.roundRect(16, 16, 160, 64, 28);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('$ CASH', 96, 48);

  const tex = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  sprite.scale.set(2.4, 1.2, 1);
  return sprite;
}

export function createBuildingMesh(placed: PlacedBuilding): THREE.Group {
  const def = BUILDING_MAP[placed.defId];
  const group = new THREE.Group();
  group.position.set(placed.x, 0, placed.z);
  group.rotation.y = placed.rotation;
  group.userData = { instanceId: placed.instanceId, defId: placed.defId };

  const w = def ? def.width : 7;
  const d = def ? def.depth : 7;
  const lvl = placed.level;

  // Base landscaped concrete pad
  const pad = box(w + 0.6, 0.25, d + 0.6, '#cbd5e1', 0.85, 0.02);
  pad.position.y = 0.12;
  group.add(pad);

  if (placed.defId === 'couple_dream_villa') {
    // Gifted Modern Couple Villa with garden lawn, glass wing, and pool at level 3+
    const lawn = box(w + 0.3, 0.28, d + 0.3, '#86efac', 0.9, 0);
    lawn.position.y = 0.14;
    group.add(lawn);

    const lower = box(w * 0.72, 2.2, d * 0.64, '#fff1f2');
    lower.position.set(-0.4, 1.35, -0.4);
    group.add(lower);

    const glassWing = glassBox(w * 0.44, 1.9, d * 0.44, '#bae6fd');
    glassWing.position.set(w * 0.18, 1.2, d * 0.16);
    group.add(glassWing);

    const upper = box(w * 0.56, 1.7 + (lvl - 1) * 0.25, d * 0.48, '#ffe4e6');
    upper.position.set(-0.5, 3.15 + (lvl - 1) * 0.12, -0.45);
    group.add(upper);

    const roof = box(w * 0.64, 0.25, d * 0.56, '#f43f5e');
    roof.position.set(-0.5, 4.1 + (lvl - 1) * 0.25, -0.45);
    group.add(roof);

    // Heart arch welcome monument
    const heart = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.45, 0),
      new THREE.MeshStandardMaterial({ color: '#fb7185', emissive: '#f43f5e', emissiveIntensity: 0.35 })
    );
    heart.position.set(w * 0.24, 2.8, d * 0.2);
    group.add(heart);

    if (lvl >= 2) {
      const pool = glassBox(2.2, 0.16, 1.5, '#38bdf8');
      pool.position.set(w * 0.2, 0.3, -d * 0.2);
      group.add(pool);
    }
  } else if (def?.category === 'residential') {
    // Multi-storey modern pastel apartment / villa / penthouse
    const floors = def.id === 'skyline_penthouse_tower' ? 6 + lvl : 2 + lvl;
    const floorH = 1.15;
    const totalH = floors * floorH;
    const body = box(w * 0.78, totalH, d * 0.72, '#f8fafc');
    body.position.y = totalH / 2 + 0.25;
    group.add(body);

    for (let f = 0; f < floors; f++) {
      const band = box(w * 0.82, 0.2, d * 0.76, def.accentColor);
      band.position.y = 0.35 + (f + 1) * floorH;
      group.add(band);

      const winStrip = glassBox(w * 0.68, 0.52, d * 0.74, '#bae6fd');
      winStrip.position.y = 0.3 + f * floorH + 0.58;
      group.add(winStrip);
    }

    // Rooftop penthouse terrace
    const crown = box(w * 0.6, 0.65, d * 0.55, def.accentColor);
    crown.position.y = totalH + 0.55;
    group.add(crown);
  } else if (def?.category === 'corporate' || def?.id === 'metro_grand_mall' || def?.id === 'aurora_commercial_plaza') {
    // Tall Glass Skyscraper or Grand Shopping Mall
    const isMall = def.id === 'metro_grand_mall';
    const height = isMall ? 3.8 + lvl * 0.7 : 7.5 + lvl * 1.9;
    const tower = glassBox(w * 0.8, height, d * 0.78, isMall ? '#f9a8d4' : '#60a5fa');
    tower.position.y = height / 2 + 0.25;
    group.add(tower);

    const frame = box(w * 0.84, 0.45, d * 0.82, '#1e293b', 0.4, 0.5);
    frame.position.y = height + 0.45;
    group.add(frame);

    // Neon sign strip
    const neon = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.66, 0.4, 0.25),
      new THREE.MeshStandardMaterial({
        color: def.accentColor,
        emissive: def.accentColor,
        emissiveIntensity: 0.75
      })
    );
    neon.position.set(0, isMall ? 3.2 : height * 0.75, d * 0.41);
    group.add(neon);
  } else if (def?.isCollege || def?.id === 'brightfuture_school') {
    // Campus / School Quad with clocktower & academic wings
    const mainHall = box(w * 0.75, 2.8 + lvl * 0.4, d * 0.46, '#fef3c7');
    mainHall.position.set(0, 1.6 + lvl * 0.2, -d * 0.14);
    group.add(mainHall);

    const roof = box(w * 0.78, 0.4, d * 0.5, def.accentColor);
    roof.position.set(0, 3.1 + lvl * 0.4, -d * 0.14);
    group.add(roof);

    const tower = box(1.8, 5.2 + lvl * 0.5, 1.8, '#fffbeb');
    tower.position.set(0, 2.8 + lvl * 0.25, -d * 0.14);
    group.add(tower);

    const spire = new THREE.Mesh(
      new THREE.ConeGeometry(1.1, 1.6, 4),
      new THREE.MeshStandardMaterial({ color: '#1d4ed8' })
    );
    spire.position.set(0, 6.1 + lvl * 0.5, -d * 0.14);
    spire.rotation.y = Math.PI / 4;
    group.add(spire);

    // Campus green courtyard
    const quad = box(w * 0.7, 0.28, d * 0.32, '#4ade80');
    quad.position.set(0, 0.18, d * 0.26);
    group.add(quad);
  } else if (def?.category === 'healthcare') {
    const h = 3.8 + lvl * 0.8;
    const hosp = box(w * 0.76, h, d * 0.7, '#ffffff');
    hosp.position.y = h / 2 + 0.25;
    group.add(hosp);

    const crossV = box(0.45, 1.4, 0.2, '#ef4444');
    crossV.position.set(0, h * 0.65, d * 0.36);
    const crossH = box(1.4, 0.45, 0.2, '#ef4444');
    crossH.position.set(0, h * 0.65, d * 0.36);
    group.add(crossV, crossH);

    const glass = glassBox(w * 0.55, 0.9, d * 0.72, '#93c5fd');
    glass.position.y = 1.4;
    group.add(glass);
  } else if (def?.id === 'skyport_intl_airport') {
    const terminal = glassBox(w * 0.85, 2.8 + lvl * 0.3, d * 0.5, '#bae6fd');
    terminal.position.set(0, 1.6, 0);
    group.add(terminal);

    const roofWing = box(w * 0.92, 0.35, d * 0.58, '#e2e8f0');
    roofWing.position.set(0, 3.2 + lvl * 0.3, 0);
    group.add(roofWing);

    // Control Tower
    const tower = box(1.3, 6.8, 1.3, '#f8fafc');
    tower.position.set(-w * 0.3, 3.6, -d * 0.2);
    const towerCab = glassBox(2.1, 1.1, 2.1, '#38bdf8');
    towerCab.position.set(-w * 0.3, 7.2, -d * 0.2);
    group.add(tower, towerCab);
  } else if (def?.id === 'sunny_playground' || def?.id === 'central_metro_park') {
    const grass = box(w * 0.94, 0.3, d * 0.94, '#4ade80', 0.95, 0);
    grass.position.y = 0.15;
    group.add(grass);

    // Fountain centerpiece
    const basin = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 1.7, 0.45, 16),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0' })
    );
    basin.position.y = 0.45;
    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(1.25, 1.25, 0.5, 16),
      new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.2 })
    );
    water.position.y = 0.48;
    group.add(basin, water);

    // Cherry blossom trees
    const treeOffsets = [
      [-w * 0.3, -d * 0.28],
      [w * 0.3, -d * 0.28],
      [-w * 0.3, d * 0.28],
      [w * 0.3, d * 0.28]
    ];
    treeOffsets.forEach(([tx, tz], idx) => {
      const trunk = box(0.32, 1.3, 0.32, '#78350f');
      trunk.position.set(tx, 0.85, tz);
      const canopy = new THREE.Mesh(
        new THREE.SphereGeometry(0.95, 10, 10),
        new THREE.MeshStandardMaterial({ color: idx % 2 === 0 ? '#f472b6' : '#22c55e' })
      );
      canopy.position.set(tx, 1.9, tz);
      group.add(trunk, canopy);
    });
  } else {
    // Cafes, Food Courts, Multiplex, Civic, Bus/Metro Stations, Hotels
    const h = 2.6 + lvl * 0.65;
    const base = box(w * 0.78, h, d * 0.72, '#f8fafc');
    base.position.y = h / 2 + 0.25;
    group.add(base);

    const accentRoof = box(w * 0.84, 0.45, d * 0.78, def?.accentColor ?? '#6366f1');
    accentRoof.position.y = h + 0.45;
    group.add(accentRoof);

    const storefront = glassBox(w * 0.68, 1.4, d * 0.74, '#bae6fd');
    storefront.position.y = 1.1;
    group.add(storefront);

    // Striped awning
    const awning = box(w * 0.72, 0.22, 0.9, def?.accentColor ?? '#f59e0b');
    awning.position.set(0, 1.9, d * 0.4);
    awning.rotation.x = 0.28;
    group.add(awning);
  }

  // Income Ready Badge
  const pendingTotal =
    placed.uncollectedIncome + placed.units.reduce((sum, u) => sum + u.pendingRent, 0);
  if (pendingTotal >= 45) {
    const badge = createIncomeBadgeSprite();
    badge.position.set(0, 6.2 + lvl * 0.5, 0);
    badge.name = 'income_badge';
    group.add(badge);
  }

  return group;
}
