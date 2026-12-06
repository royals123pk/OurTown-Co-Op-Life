import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { CITY_PLOTS, DISTRICT_MAP, DISTRICTS } from '../data/districts';
import {
  AvatarConfig,
  CharacterAnimState,
  CityPlot,
  CityRoomState,
  ExpressionType,
  GraphicsQuality,
  LivePlayerState,
  NpcSnapshot
} from '../types/game';
import { createBuildingMesh } from './threeBuildings';
import {
  CartoonCharacterRig,
  animateCartoonCharacter,
  createCartoonCharacterMesh
} from './threeCharacters';
import { MetropolitanNpcSystem } from './threeNpcSystem';

interface CityCanvasProps {
  city: CityRoomState;
  localUid: string;
  localName: string;
  localAvatar: AvatarConfig;
  localAnim: CharacterAnimState;
  localExpression: ExpressionType;
  localBubbleText?: string;
  remotePose: LivePlayerState | null;
  joystickVector: { x: number; y: number };
  graphicsQuality: GraphicsQuality;
  cameraFocusTarget?: { x: number; z: number; nonce: number } | null;
  onLocalPoseChange: (pose: LivePlayerState) => void;
  onSelectBuilding: (instanceId: string) => void;
  onSelectPlot: (plot: CityPlot) => void;
  onSelectNpc: (npc: NpcSnapshot) => void;
}

export const CityCanvas: React.FC<CityCanvasProps> = ({
  city,
  localUid,
  localName,
  localAvatar,
  localAnim,
  localExpression,
  localBubbleText,
  remotePose,
  joystickVector,
  graphicsQuality,
  cameraFocusTarget,
  onLocalPoseChange,
  onSelectBuilding,
  onSelectPlot,
  onSelectNpc
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  // Mutable refs for 60fps Three.js loop without re-initializing WebGL
  const cityRef = useRef(city);
  cityRef.current = city;
  const remotePoseRef = useRef(remotePose);
  remotePoseRef.current = remotePose;
  const joystickRef = useRef(joystickVector);
  joystickRef.current = joystickVector;
  const localAnimRef = useRef(localAnim);
  localAnimRef.current = localAnim;
  const localExprRef = useRef(localExpression);
  localExprRef.current = localExpression;
  const localBubbleRef = useRef(localBubbleText);
  localBubbleRef.current = localBubbleText;
  const qualityRef = useRef(graphicsQuality);
  qualityRef.current = graphicsQuality;

  const callbacksRef = useRef({
    onLocalPoseChange,
    onSelectBuilding,
    onSelectPlot,
    onSelectNpc
  });
  callbacksRef.current = { onLocalPoseChange, onSelectBuilding, onSelectPlot, onSelectNpc };

  const localPosRef = useRef({ x: -9, z: -6, rotY: 0, walkTarget: null as { x: number; z: number } | null });
  const cameraTargetRef = useRef({ x: -11, z: -10, dist: 28, yaw: 0.72, pitch: 0.68 });

  useEffect(() => {
    if (cameraFocusTarget) {
      cameraTargetRef.current.x = cameraFocusTarget.x;
      cameraTargetRef.current.z = cameraFocusTarget.z;
    }
  }, [cameraFocusTarget]);

  const rebuildBuildingsFnRef = useRef<(() => void) | null>(null);
  const npcSystemRef = useRef<MetropolitanNpcSystem | null>(null);

  useEffect(() => {
    rebuildBuildingsFnRef.current?.();
    if (npcSystemRef.current) {
      const mult = graphicsQuality === 'low' ? 0.45 : graphicsQuality === 'medium' ? 0.75 : 1.0;
      npcSystemRef.current.syncPopulation(city, mult);
    }
  }, [city, graphicsQuality]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#bae6fd');
    scene.fog = new THREE.Fog('#bae6fd', 75, 195);

    const camera = new THREE.PerspectiveCamera(48, container.clientWidth / container.clientHeight, 0.5, 320);

    const renderer = new THREE.WebGLRenderer({ antialias: qualityRef.current !== 'low', powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, qualityRef.current === 'high' ? 2 : 1.35));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = qualityRef.current !== 'low';
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Warm Modern Daylight Lighting
    const hemi = new THREE.HemisphereLight('#ffffff', '#94a3b8', 0.95);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight('#fffbeb', 1.35);
    sun.position.set(42, 65, 28);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 180;
    sun.shadow.camera.left = -75;
    sun.shadow.camera.right = 75;
    sun.shadow.camera.top = 75;
    sun.shadow.camera.bottom = -75;
    scene.add(sun);

    // Build Ground, Waterfront Bay, Metropolitan Road Grid, Bridge & Flyover, Parking Areas
    const envGroup = new THREE.Group();
    scene.add(envGroup);

    const baseGrass = new THREE.Mesh(
      new THREE.PlaneGeometry(240, 260),
      new THREE.MeshStandardMaterial({ color: '#a7f3d0', roughness: 0.95 })
    );
    baseGrass.rotation.x = -Math.PI / 2;
    baseGrass.receiveShadow = true;
    envGroup.add(baseGrass);

    // Scenic Waterfront River/Bay separating Corporate/Skyport
    const river = new THREE.Mesh(
      new THREE.PlaneGeometry(220, 12),
      new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.15, metalness: 0.25 })
    );
    river.rotation.x = -Math.PI / 2;
    river.position.set(0, 0.03, 44);
    envGroup.add(river);

    // Avenue Roads & Sidewalks
    const roadMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.85 });
    const curbMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.9 });
    const addRoad = (w: number, d: number, x: number, z: number) => {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(w + 1.4, 0.08, d + 1.4), curbMat);
      curb.position.set(x, 0.04, z);
      curb.receiveShadow = true;
      const road = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), roadMat);
      road.position.set(x, 0.055, z);
      road.receiveShadow = true;
      envGroup.add(curb, road);
    };

    // North-South Avenues
    [-22, 0, 22].forEach((x) => addRoad(4.4, 145, x, 23));
    // East-West Streets
    [-22, 0, 22, 66].forEach((z) => addRoad(98, 4.4, 1, z));

    // Bridges across the river at X = -22, 0, 22
    [-22, 0, 22].forEach((bx) => {
      const deck = new THREE.Mesh(
        new THREE.BoxGeometry(6.2, 0.45, 13),
        new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.6 })
      );
      deck.position.set(bx, 0.55, 44);
      deck.castShadow = true;
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(4.2, 0.28, 8, 20, Math.PI),
        new THREE.MeshStandardMaterial({ color: '#f43f5e' })
      );
      arch.rotation.y = Math.PI / 2;
      arch.position.set(bx, 0.7, 44);
      envGroup.add(deck, arch);
    });

    // Elevated Metropolitan Flyover linking Midtown & Nexus
    const flyover = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.45, 68),
      new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.6 })
    );
    flyover.position.set(-43, 3.6, 32);
    flyover.castShadow = true;
    envGroup.add(flyover);
    [-2, 16, 34, 52].forEach((pz) => {
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.55, 3.6, 10),
        new THREE.MeshStandardMaterial({ color: '#64748b' })
      );
      pillar.position.set(-43, 1.8, pz);
      envGroup.add(pillar);
    });

    // Public Parking Lot Area near Midtown
    const parkingPad = new THREE.Mesh(
      new THREE.BoxGeometry(8, 0.08, 6),
      new THREE.MeshStandardMaterial({ color: '#475569' })
    );
    parkingPad.position.set(4.5, 0.05, -21.5);
    envGroup.add(parkingPad);

    // District Zones & Plot Markers + Dynamic Buildings Group
    const dynamicCityGroup = new THREE.Group();
    scene.add(dynamicCityGroup);

    const interactiveMeshes: THREE.Object3D[] = [];

    const rebuildCityMeshes = () => {
      while (dynamicCityGroup.children.length > 0) {
        dynamicCityGroup.remove(dynamicCityGroup.children[0]);
      }
      interactiveMeshes.length = 0;

      const currentCity = cityRef.current;

      // District borders
      for (const dist of DISTRICTS) {
        const unlocked = currentCity.unlockedDistricts.includes(dist.id);
        const w = dist.bounds.maxX - dist.bounds.minX;
        const d = dist.bounds.maxZ - dist.bounds.minZ;
        const cx = (dist.bounds.minX + dist.bounds.maxX) / 2;
        const cz = (dist.bounds.minZ + dist.bounds.maxZ) / 2;
        const border = new THREE.Mesh(
          new THREE.PlaneGeometry(w - 2, d - 2),
          new THREE.MeshStandardMaterial({
            color: unlocked ? dist.color : '#64748b',
            transparent: true,
            opacity: unlocked ? 0.09 : 0.22
          })
        );
        border.rotation.x = -Math.PI / 2;
        border.position.set(cx, 0.02, cz);
        dynamicCityGroup.add(border);
      }

      // Empty buildable plots
      for (const plot of CITY_PLOTS) {
        const occupied = currentCity.buildings.some((b) => b.plotId === plot.id);
        if (occupied) continue;
        const unlocked = currentCity.unlockedDistricts.includes(plot.district);
        const plotMesh = new THREE.Mesh(
          new THREE.BoxGeometry(plot.width, 0.16, plot.depth),
          new THREE.MeshStandardMaterial({
            color: unlocked ? '#fef08a' : '#94a3b8',
            transparent: true,
            opacity: unlocked ? 0.72 : 0.45
          })
        );
        plotMesh.position.set(plot.x, 0.1, plot.z);
        plotMesh.userData = { plotId: plot.id };
        dynamicCityGroup.add(plotMesh);
        interactiveMeshes.push(plotMesh);
      }

      // Placed buildings
      for (const b of currentCity.buildings) {
        const mesh = createBuildingMesh(b);
        dynamicCityGroup.add(mesh);
        interactiveMeshes.push(mesh);
      }
    };

    rebuildBuildingsFnRef.current = rebuildCityMeshes;
    rebuildCityMeshes();

    // NPC System
    const npcSystem = new MetropolitanNpcSystem(scene);
    npcSystemRef.current = npcSystem;
    const initMult = qualityRef.current === 'low' ? 0.45 : qualityRef.current === 'medium' ? 0.75 : 1.0;
    npcSystem.syncPopulation(cityRef.current, initMult);

    // Local Player Cartoon Rig
    let localRig: CartoonCharacterRig = createCartoonCharacterMesh(localAvatar, localName);
    localRig.root.position.set(localPosRef.current.x, 0, localPosRef.current.z);
    scene.add(localRig.root);

    // Remote Partner Cartoon Rig
    let remoteRig: CartoonCharacterRig | null = null;
    const remoteCurrentPos = { x: -12, z: -6, rotY: 0 };

    // Pointer / Touch Controls (Pan, Pinch Zoom, Orbit & Tap Raycasting)
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    let activePointers = new Map<number, { x: number; y: number }>();
    let dragStart = { x: 0, y: 0, moved: false };
    let lastPinchDist = 0;

    const onPointerDown = (e: PointerEvent) => {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size === 1) {
        dragStart = { x: e.clientX, y: e.clientY, moved: false };
      } else if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!activePointers.has(e.pointerId)) return;
      const prev = activePointers.get(e.pointerId)!;
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointers.size === 1) {
        if (Math.hypot(e.clientX - dragStart.x, e.clientY - dragStart.y) > 8) {
          dragStart.moved = true;
        }
        if (dragStart.moved) {
          const cam = cameraTargetRef.current;
          const panSpeed = cam.dist * 0.0022;
          const forwardX = Math.sin(cam.yaw);
          const forwardZ = Math.cos(cam.yaw);
          const rightX = Math.cos(cam.yaw);
          const rightZ = -Math.sin(cam.yaw);
          cam.x = Math.max(-48, Math.min(48, cam.x - rightX * dx * panSpeed - forwardX * dy * panSpeed));
          cam.z = Math.max(-46, Math.min(92, cam.z - rightZ * dx * panSpeed - forwardZ * dy * panSpeed));
        }
      } else if (activePointers.size === 2) {
        dragStart.moved = true;
        const pts = Array.from(activePointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (lastPinchDist > 0) {
          const delta = dist - lastPinchDist;
          cameraTargetRef.current.dist = Math.max(12, Math.min(68, cameraTargetRef.current.dist - delta * 0.09));
        }
        lastPinchDist = dist;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasTap = activePointers.size === 1 && !dragStart.moved;
      activePointers.delete(e.pointerId);
      if (!wasTap) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);

      const hits = raycaster.intersectObjects(interactiveMeshes, true);
      if (hits.length > 0) {
        let obj: THREE.Object3D | null = hits[0].object;
        while (obj) {
          if (obj.userData?.instanceId) {
            callbacksRef.current.onSelectBuilding(obj.userData.instanceId);
            return;
          }
          if (obj.userData?.plotId) {
            const plot = CITY_PLOTS.find((p) => p.id === obj!.userData.plotId);
            if (plot) callbacksRef.current.onSelectPlot(plot);
            return;
          }
          obj = obj.parent;
        }
      }

      // Check ground tap: either inspect nearby NPC or walk character there
      const hitPoint = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
        const npc = npcSystem.findNearestNpc(hitPoint.x, hitPoint.z);
        if (npc) {
          callbacksRef.current.onSelectNpc(npc);
          return;
        }
        localPosRef.current.walkTarget = {
          x: Math.max(-40, Math.min(42, hitPoint.x)),
          z: Math.max(-40, Math.min(86, hitPoint.z))
        };
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      cameraTargetRef.current.dist = Math.max(12, Math.min(68, cameraTargetRef.current.dist + e.deltaY * 0.025));
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      // Update Local Player Movement (Joystick or Tap-to-walk)
      const joy = joystickRef.current;
      const lp = localPosRef.current;
      let moveX = 0;
      let moveZ = 0;
      const joyMag = Math.hypot(joy.x, joy.y);

      if (joyMag > 0.12) {
        lp.walkTarget = null;
        const yaw = cameraTargetRef.current.yaw;
        const rightX = Math.cos(yaw);
        const rightZ = -Math.sin(yaw);
        const fwdX = -Math.sin(yaw);
        const fwdZ = -Math.cos(yaw);
        moveX = rightX * joy.x + fwdX * joy.y;
        moveZ = rightZ * joy.x + fwdZ * joy.y;
      } else if (lp.walkTarget) {
        const dx = lp.walkTarget.x - lp.x;
        const dz = lp.walkTarget.z - lp.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.35) {
          lp.walkTarget = null;
        } else {
          moveX = dx / dist;
          moveZ = dz / dist;
        }
      }

      const isMoving = Math.hypot(moveX, moveZ) > 0.05;
      if (isMoving) {
        const speed = joyMag > 0.8 ? 8.8 : 6.0;
        lp.x = Math.max(-41, Math.min(43, lp.x + moveX * speed * dt));
        lp.z = Math.max(-41, Math.min(86, lp.z + moveZ * speed * dt));
        lp.rotY = Math.atan2(moveX, moveZ);
        // Smoothly follow player with camera when using joystick
        if (joyMag > 0.12) {
          cameraTargetRef.current.x += (lp.x - cameraTargetRef.current.x) * 4 * dt;
          cameraTargetRef.current.z += (lp.z - cameraTargetRef.current.z) * 4 * dt;
        }
      }

      localRig.root.position.set(lp.x, 0, lp.z);
      localRig.root.rotation.y = lp.rotY;

      const activeAnim: CharacterAnimState = isMoving
        ? joyMag > 0.8
          ? 'run'
          : 'walk'
        : localAnimRef.current;

      animateCartoonCharacter(
        localRig,
        activeAnim,
        localExprRef.current,
        elapsed,
        dt,
        localName,
        localBubbleRef.current
      );

      // Broadcast pose to partner
      callbacksRef.current.onLocalPoseChange({
        uid: localUid,
        name: localName,
        x: Number(lp.x.toFixed(2)),
        y: 0,
        z: Number(lp.z.toFixed(2)),
        rotY: Number(lp.rotY.toFixed(2)),
        anim: activeAnim,
        expression: localExprRef.current,
        avatar: localAvatar,
        bubbleText: localBubbleRef.current,
        updatedAt: Date.now()
      });

      // Remote Partner Smooth Interpolation
      const rp = remotePoseRef.current;
      if (rp) {
        const expectedHash = JSON.stringify(rp.avatar) + rp.name;
        if (!remoteRig || remoteRig.configHash !== expectedHash) {
          if (remoteRig) scene.remove(remoteRig.root);
          remoteRig = createCartoonCharacterMesh(rp.avatar, rp.name);
          remoteCurrentPos.x = rp.x;
          remoteCurrentPos.z = rp.z;
          remoteCurrentPos.rotY = rp.rotY;
          scene.add(remoteRig.root);
        }
        remoteCurrentPos.x += (rp.x - remoteCurrentPos.x) * Math.min(1, 10 * dt);
        remoteCurrentPos.z += (rp.z - remoteCurrentPos.z) * Math.min(1, 10 * dt);
        remoteRig.root.position.set(remoteCurrentPos.x, 0, remoteCurrentPos.z);
        remoteRig.root.rotation.y = rp.rotY;
        const activeBubble = rp.bubbleUntil && Date.now() > rp.bubbleUntil ? undefined : rp.bubbleText;
        animateCartoonCharacter(remoteRig, rp.anim, rp.expression, elapsed, dt, rp.name, activeBubble);
      } else if (remoteRig) {
        scene.remove(remoteRig.root);
        remoteRig = null;
      }

      // Update NPCs & Vehicles
      npcSystem.update(dt, elapsed, cityRef.current);

      // Update Camera Orbit Position
      const camCfg = cameraTargetRef.current;
      const horiz = Math.cos(camCfg.pitch) * camCfg.dist;
      camera.position.set(
        camCfg.x + Math.sin(camCfg.yaw) * horiz,
        Math.sin(camCfg.pitch) * camCfg.dist,
        camCfg.z + Math.cos(camCfg.yaw) * horiz
      );
      camera.lookAt(camCfg.x, 1.2, camCfg.z);

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, [localAvatar, localName, localUid]);

  // District Unlock floating hint check for clean lint
  void DISTRICT_MAP;

  return <div ref={mountRef} className="city-canvas-mount" />;
};
