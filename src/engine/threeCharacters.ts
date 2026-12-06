import * as THREE from 'three';
import { AvatarConfig, CharacterAnimState, ExpressionType } from '../types/game';

export interface CartoonCharacterRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftEye: THREE.Mesh;
  rightEye: THREE.Mesh;
  mouthMesh: THREE.Mesh;
  heartIcon: THREE.Mesh;
  labelSprite: THREE.Sprite;
  lastExpression: ExpressionType;
  lastLabelText: string;
  blinkTimer: number;
  configHash: string;
}

function makeRoundedBox(w: number, h: number, d: number, color: string): THREE.Mesh {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function drawLabelTexture(name: string, bubbleText?: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (bubbleText) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 5;
    roundRect(ctx, 36, 12, 440, 68, 28);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const clipped = bubbleText.length > 26 ? `${bubbleText.slice(0, 24)}…` : bubbleText;
    ctx.fillText(clipped, 256, 46);
  }

  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  roundRect(ctx, 116, 94, 280, 48, 22);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name.slice(0, 18), 256, 118);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createCartoonCharacterMesh(avatar: AvatarConfig, name: string): CartoonCharacterRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  // Legs
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.14, 0.56, 0);
  const leftLegMesh = makeRoundedBox(0.2, 0.52, 0.22, avatar.pantsColor);
  leftLegMesh.position.y = -0.26;
  const leftShoe = makeRoundedBox(0.22, 0.12, 0.28, '#f8fafc');
  leftShoe.position.set(0, -0.5, 0.03);
  leftLeg.add(leftLegMesh, leftShoe);
  bodyPivot.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.14, 0.56, 0);
  const rightLegMesh = makeRoundedBox(0.2, 0.52, 0.22, avatar.pantsColor);
  rightLegMesh.position.y = -0.26;
  const rightShoe = makeRoundedBox(0.22, 0.12, 0.28, '#f8fafc');
  rightShoe.position.set(0, -0.5, 0.03);
  rightLeg.add(rightLegMesh, rightShoe);
  bodyPivot.add(rightLeg);

  // Torso
  const torso = makeRoundedBox(0.56, 0.62, 0.32, avatar.outfitColor);
  torso.position.y = 0.88;
  bodyPivot.add(torso);

  // Outfit accent (collar / hoodie pocket / tie)
  if (avatar.outfitStyle === 'business') {
    const tie = makeRoundedBox(0.08, 0.34, 0.04, '#e11d48');
    tie.position.set(0, 0.9, 0.17);
    bodyPivot.add(tie);
  } else if (avatar.outfitStyle === 'hoodie') {
    const pocket = makeRoundedBox(0.32, 0.18, 0.04, '#ffffff');
    pocket.position.set(0, 0.72, 0.17);
    bodyPivot.add(pocket);
  } else if (avatar.outfitStyle === 'sporty') {
    const stripe = makeRoundedBox(0.58, 0.1, 0.33, '#ffffff');
    stripe.position.set(0, 0.94, 0);
    bodyPivot.add(stripe);
  }

  // Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.37, 1.12, 0);
  const leftSleeve = makeRoundedBox(0.17, 0.44, 0.18, avatar.outfitColor);
  leftSleeve.position.y = -0.18;
  const leftHand = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 10, 10),
    new THREE.MeshStandardMaterial({ color: avatar.skinTone, roughness: 0.5 })
  );
  leftHand.position.y = -0.43;
  leftArm.add(leftSleeve, leftHand);
  bodyPivot.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.37, 1.12, 0);
  const rightSleeve = makeRoundedBox(0.17, 0.44, 0.18, avatar.outfitColor);
  rightSleeve.position.y = -0.18;
  const rightHand = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 10, 10),
    new THREE.MeshStandardMaterial({ color: avatar.skinTone, roughness: 0.5 })
  );
  rightHand.position.y = -0.43;
  rightArm.add(rightSleeve, rightHand);
  bodyPivot.add(rightArm);

  // Stylized Cartoon Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.48, 0);
  bodyPivot.add(headGroup);

  const headMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 18, 16),
    new THREE.MeshStandardMaterial({ color: avatar.skinTone, roughness: 0.45 })
  );
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Expressive Eyes + Pupils
  const eyeGeo = new THREE.SphereGeometry(0.055, 10, 10);
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#0f172a' });
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.12, 0.03, 0.31);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.12, 0.03, 0.31);

  const shineGeo = new THREE.SphereGeometry(0.018, 6, 6);
  const shineMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const shineL = new THREE.Mesh(shineGeo, shineMat);
  shineL.position.set(0.016, 0.018, 0.045);
  leftEye.add(shineL);
  const shineR = new THREE.Mesh(shineGeo, shineMat);
  shineR.position.set(0.016, 0.018, 0.045);
  rightEye.add(shineR);
  headGroup.add(leftEye, rightEye);

  // Rosy Cheeks
  const cheekGeo = new THREE.CircleGeometry(0.048, 10);
  const cheekMat = new THREE.MeshBasicMaterial({ color: '#fb7185', transparent: true, opacity: 0.45 });
  const cheekL = new THREE.Mesh(cheekGeo, cheekMat);
  cheekL.position.set(-0.2, -0.05, 0.295);
  cheekL.rotation.y = -0.45;
  const cheekR = new THREE.Mesh(cheekGeo, cheekMat);
  cheekR.position.set(0.2, -0.05, 0.295);
  cheekR.rotation.y = 0.45;
  headGroup.add(cheekL, cheekR);

  // Mouth
  const mouthMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.03, 0.03),
    new THREE.MeshBasicMaterial({ color: '#9f1239' })
  );
  mouthMesh.position.set(0, -0.1, 0.325);
  headGroup.add(mouthMesh);

  // Hair Styles
  const hairMat = new THREE.MeshStandardMaterial({ color: avatar.hairColor, roughness: 0.65 });
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.37, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
  hairCap.position.y = 0.03;
  headGroup.add(hairCap);

  if (avatar.hairStyle === 'ponytail') {
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.38, 10), hairMat);
    tail.position.set(0, 0.04, -0.38);
    tail.rotation.x = -0.7;
    headGroup.add(tail);
  } else if (avatar.hairStyle === 'buns') {
    const bunL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), hairMat);
    bunL.position.set(-0.26, 0.28, -0.05);
    const bunR = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), hairMat);
    bunR.position.set(0.26, 0.28, -0.05);
    headGroup.add(bunL, bunR);
  } else if (avatar.hairStyle === 'bob') {
    const sideL = makeRoundedBox(0.12, 0.34, 0.36, avatar.hairColor);
    sideL.position.set(-0.31, -0.06, -0.04);
    const sideR = makeRoundedBox(0.12, 0.34, 0.36, avatar.hairColor);
    sideR.position.set(0.31, -0.06, -0.04);
    headGroup.add(sideL, sideR);
  } else if (avatar.hairStyle === 'curly') {
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), hairMat);
      puff.position.set(Math.cos(ang) * 0.28, 0.22 + (i % 2) * 0.05, Math.sin(ang) * 0.28);
      headGroup.add(puff);
    }
  }

  // Accessories
  if (avatar.accessory === 'glasses') {
    const frameMat = new THREE.MeshBasicMaterial({ color: '#0f172a' });
    const ringL = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 6, 16), frameMat);
    ringL.position.set(-0.12, 0.03, 0.33);
    const ringR = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 6, 16), frameMat);
    ringR.position.set(0.12, 0.03, 0.33);
    headGroup.add(ringL, ringR);
  } else if (avatar.accessory === 'cap') {
    const brim = makeRoundedBox(0.46, 0.04, 0.28, '#ef4444');
    brim.position.set(0, 0.2, 0.26);
    headGroup.add(brim);
  } else if (avatar.accessory === 'headphones') {
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.39, 0.03, 8, 16, Math.PI),
      new THREE.MeshStandardMaterial({ color: '#38bdf8' })
    );
    band.position.y = 0.05;
    headGroup.add(band);
  }

  // Floating Heart Indicator (shown during couple love/hug/celebrate states)
  const heartIcon = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.16, 0),
    new THREE.MeshBasicMaterial({ color: '#f43f5e' })
  );
  heartIcon.position.set(0, 2.25, 0);
  heartIcon.visible = false;
  root.add(heartIcon);

  // Floating Name & Bubble Sprite
  const labelTex = drawLabelTexture(name);
  const labelMat = new THREE.SpriteMaterial({ map: labelTex, transparent: true, depthTest: false });
  const labelSprite = new THREE.Sprite(labelMat);
  labelSprite.position.set(0, 2.38, 0);
  labelSprite.scale.set(2.3, 0.72, 1);
  root.add(labelSprite);

  return {
    root,
    bodyPivot,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    leftEye,
    rightEye,
    mouthMesh,
    heartIcon,
    labelSprite,
    lastExpression: 'happy',
    lastLabelText: name,
    blinkTimer: Math.random() * 3,
    configHash: JSON.stringify(avatar) + name
  };
}

export function animateCartoonCharacter(
  rig: CartoonCharacterRig,
  anim: CharacterAnimState,
  expression: ExpressionType,
  timeSec: number,
  dt: number,
  name: string,
  bubbleText?: string
): void {
  // Natural eye blinking
  rig.blinkTimer -= dt;
  if (rig.blinkTimer <= 0) {
    rig.blinkTimer = 2.6 + Math.random() * 2.5;
  }
  const isBlinking = rig.blinkTimer < 0.14;
  rig.leftEye.scale.y = isBlinking ? 0.12 : 1;
  rig.rightEye.scale.y = isBlinking ? 0.12 : 1;

  // Facial expression mouth styling
  if (rig.lastExpression !== expression) {
    rig.lastExpression = expression;
    const mat = rig.mouthMesh.material as THREE.MeshBasicMaterial;
    if (expression === 'excited' || expression === 'love') {
      rig.mouthMesh.scale.set(1.3, 1.8, 1);
      mat.color.set('#e11d48');
    } else if (expression === 'sad') {
      rig.mouthMesh.scale.set(0.8, 0.8, 1);
      rig.mouthMesh.rotation.z = 0.15;
      mat.color.set('#475569');
    } else if (expression === 'angry') {
      rig.mouthMesh.scale.set(1.1, 1.2, 1);
      mat.color.set('#991b1b');
    } else {
      rig.mouthMesh.scale.set(1, 1, 1);
      rig.mouthMesh.rotation.z = 0;
      mat.color.set('#9f1239');
    }
  }

  // Update floating bubble sprite if text changed
  const labelKey = `${name}|${bubbleText ?? ''}`;
  if (rig.lastLabelText !== labelKey) {
    rig.lastLabelText = labelKey;
    const mat = rig.labelSprite.material as THREE.SpriteMaterial;
    mat.map?.dispose();
    mat.map = drawLabelTexture(name, bubbleText);
    mat.needsUpdate = true;
  }

  // Reset base transforms
  rig.bodyPivot.position.y = 0;
  rig.bodyPivot.rotation.set(0, 0, 0);
  rig.headGroup.rotation.set(0, 0, 0);
  rig.heartIcon.visible = expression === 'love' || anim === 'hug' || anim === 'celebrate';
  if (rig.heartIcon.visible) {
    rig.heartIcon.rotation.y = timeSec * 2.4;
    rig.heartIcon.position.y = 2.18 + Math.sin(timeSec * 4) * 0.08;
  }

  if (anim === 'walk' || anim === 'run') {
    const speed = anim === 'run' ? 12 : 7.5;
    const amp = anim === 'run' ? 0.85 : 0.55;
    const swing = Math.sin(timeSec * speed) * amp;
    rig.leftLeg.rotation.x = swing;
    rig.rightLeg.rotation.x = -swing;
    rig.leftArm.rotation.x = -swing * 0.85;
    rig.rightArm.rotation.x = swing * 0.85;
    rig.leftArm.rotation.z = 0.08;
    rig.rightArm.rotation.z = -0.08;
    rig.bodyPivot.position.y = Math.abs(Math.sin(timeSec * speed)) * 0.07;
    rig.headGroup.rotation.z = Math.sin(timeSec * speed * 0.5) * 0.04;
  } else if (anim === 'wave') {
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    rig.leftArm.rotation.set(0, 0, 0.12);
    rig.rightArm.rotation.set(0, 0, -2.5 + Math.sin(timeSec * 10) * 0.35);
    rig.headGroup.rotation.z = Math.sin(timeSec * 4) * 0.08;
  } else if (anim === 'hug') {
    rig.leftArm.rotation.set(-1.1, 0, -0.45);
    rig.rightArm.rotation.set(-1.1, 0, 0.45);
    rig.bodyPivot.position.y = Math.sin(timeSec * 5) * 0.04;
    rig.headGroup.rotation.z = 0.12;
  } else if (anim === 'highfive') {
    rig.rightArm.rotation.set(-2.6, 0, -0.2);
    rig.leftArm.rotation.set(0, 0, 0.12);
    rig.bodyPivot.position.y = Math.abs(Math.sin(timeSec * 8)) * 0.18;
  } else if (anim === 'dance' || anim === 'celebrate') {
    rig.leftArm.rotation.set(-2.2 + Math.sin(timeSec * 9) * 0.5, 0, 0.3);
    rig.rightArm.rotation.set(-2.2 - Math.sin(timeSec * 9) * 0.5, 0, -0.3);
    rig.leftLeg.rotation.x = Math.sin(timeSec * 9) * 0.3;
    rig.rightLeg.rotation.x = -Math.sin(timeSec * 9) * 0.3;
    rig.bodyPivot.position.y = Math.abs(Math.sin(timeSec * 9)) * 0.16;
    rig.bodyPivot.rotation.y = Math.sin(timeSec * 4.5) * 0.35;
  } else if (anim === 'sit' || anim === 'eat') {
    rig.leftLeg.rotation.x = -1.2;
    rig.rightLeg.rotation.x = -1.2;
    rig.bodyPivot.position.y = -0.22;
    if (anim === 'eat') {
      rig.rightArm.rotation.set(-1.2 + Math.sin(timeSec * 6) * 0.35, 0, 0.25);
    }
  } else {
    // Natural breathing idle
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    rig.leftArm.rotation.set(0, 0, 0.08 + Math.sin(timeSec * 2) * 0.03);
    rig.rightArm.rotation.set(0, 0, -0.08 - Math.sin(timeSec * 2) * 0.03);
    rig.bodyPivot.position.y = Math.sin(timeSec * 2.2) * 0.025;
  }
}
