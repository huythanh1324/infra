import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { makeShape, setInk } from './shapes';
import type { LabPart, LabResult } from './types';

interface Props {
  parts: LabPart[];
  count: Record<string, number>;
  result: LabResult;
  onRemove: (partId: string) => void;
}

interface NodeObj {
  key: string;
  part: LabPart;
  group: THREE.Group;
  target: THREE.Vector3;
  born: number;
}

interface Packet {
  mesh: THREE.Mesh;
  path: THREE.Vector3[];
  seg: number;
  t: number;
  failAt: number; // segment index where it fails, or -1
  falling: number; // seconds since it failed
}

/** A colour from the site's theme tokens (styles/themes.css), so the scene follows light and dark. */
function token(name: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const SPACING_X = 2.6;
const SPACING_Z = 1.45;
const SUB_X = 1.4;

const ROWS = 4; // a tier wraps into extra columns after this many components

/** Positions every placed component: one column per tier (wrapping after 4), stacked front to back. */
function layout(parts: LabPart[], count: Record<string, number>) {
  const tiers = [...new Set(parts.map((p) => p.tier))].sort((a, b) => a - b);
  const placed: { key: string; part: LabPart; pos: THREE.Vector3; tierIndex: number }[] = [];
  const columns = tiers.map((tier) =>
    parts.filter((p) => p.tier === tier).flatMap((p) =>
      Array.from({ length: count[p.id] ?? 0 }, (_, i) => ({ key: `${p.id}-${i}`, part: p })),
    ),
  );
  // width of each tier in sub-columns, then x positions laid out left to right
  const widths = columns.map((col) => Math.max(1, Math.ceil(col.length / ROWS)));
  let x = 0;
  const starts = widths.map((w) => {
    const s = x;
    x += (w - 1) * SUB_X + SPACING_X;
    return s;
  });
  const total = x - SPACING_X;
  // empty tiers keep a faint placeholder so learners see where something is missing
  const ghosts = columns.flatMap((col, ti) => (col.length ? [] : [new THREE.Vector3(starts[ti] - total / 2, 0, 0)]));
  columns.forEach((col, ti) => {
    col.forEach((n, i) => {
      const sub = Math.floor(i / ROWS);
      const row = i % ROWS;
      const inThisSub = Math.min(ROWS, col.length - sub * ROWS);
      const z = (row - (inThisSub - 1) / 2) * SPACING_Z;
      placed.push({ ...n, pos: new THREE.Vector3(starts[ti] + sub * SUB_X - total / 2, 0, z), tierIndex: ti });
    });
  });
  return { placed, ghosts, tierCount: tiers.length };
}

export function LabScene({ parts, count, result, onRemove }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  // the animation loop reads the latest props through this ref
  const live = useRef({ parts, count, result, onRemove });
  live.current = { parts, count, result, onRemove };
  const api = useRef<{ sync: () => void } | null>(null);

  useEffect(() => {
    const host = hostRef.current!;
    const labels = labelRef.current!;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(token('--lab-bg', '#f8f8fa'));

    const camera = new THREE.OrthographicCamera(-5, 5, 5, -5, 0.1, 200);
    camera.position.set(14, 13, 14);
    camera.lookAt(0, 0, 0);

    const hemi = new THREE.HemisphereLight('#ffffff', token('--lab-ground', '#f1f1f4'), 1.6);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight('#ffffff', 1.6);
    sun.position.set(6, 12, 4);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 });
    scene.add(sun);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: token('--lab-ground', '#f1f1f4'), roughness: 1 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const world = new THREE.Group();
    scene.add(world);
    const edgeGroup = new THREE.Group();
    world.add(edgeGroup);
    const tileGroup = new THREE.Group();
    world.add(tileGroup);

    const nodes = new Map<string, NodeObj>();
    let tierPositions: THREE.Vector3[][] = [];
    let tierHot: boolean[] = [];
    const packets: Packet[] = [];
    const packetGeo = new THREE.SphereGeometry(0.09, 10, 8);
    const okMat = new THREE.MeshStandardMaterial({ color: '#3a7bd5', emissive: '#3a7bd5', emissiveIntensity: 0.4 });
    const badMat = new THREE.MeshStandardMaterial({ color: '#e0483e', emissive: '#e0483e', emissiveIntensity: 0.5 });
    const tileMat = new THREE.MeshStandardMaterial({ color: token('--lab-tile', '#ffffff'), roughness: 1 });
    const hotTileMat = new THREE.MeshStandardMaterial({ color: '#ffc9b8', emissive: '#ff6a45', emissiveIntensity: 0.25, roughness: 1 });
    const downTileMat = new THREE.MeshStandardMaterial({ color: '#d9d2c6', roughness: 1 });
    const tileGeo = new THREE.BoxGeometry(1.2, 0.08, 1.2);
    const ghostMat = new THREE.MeshStandardMaterial({ color: token('--lab-tile', '#ffffff'), transparent: true, opacity: 0.45, roughness: 1 });
    const edgeMat = new THREE.LineBasicMaterial({ color: token('--lab-ink', '#27272a'), transparent: true, opacity: 0.5 });
    // the theme can change while the lab is open: recolour the paper, ground, tiles and ink
    const applyTheme = () => {
      (scene.background as THREE.Color).set(token('--lab-bg', '#f8f8fa'));
      hemi.groundColor.set(token('--lab-ground', '#f1f1f4'));
      (ground.material as THREE.MeshStandardMaterial).color.set(token('--lab-ground', '#f1f1f4'));
      tileMat.color.set(token('--lab-tile', '#ffffff'));
      ghostMat.color.set(token('--lab-tile', '#ffffff'));
      edgeMat.color.set(token('--lab-ink', '#27272a'));
      setInk(token('--lab-ink', '#27272a'));
    };
    applyTheme();
    const themeObs = new MutationObserver(applyTheme);
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] });
    const labelEls = new Map<string, HTMLDivElement>();
    // bounds of the placed components in camera space, so the view can frame them snugly
    let bounds = { minX: -3, maxX: 3, minY: -2, maxY: 2 };

    function fit() {
      const w = host.clientWidth || 600;
      const h = host.clientHeight || 380;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      const aspect = w / h;
      const cx = (bounds.minX + bounds.maxX) / 2;
      const cy = (bounds.minY + bounds.maxY) / 2;
      let hw = (bounds.maxX - bounds.minX) / 2 + 1.7;
      let hh = (bounds.maxY - bounds.minY) / 2 + 1.0;
      hh = Math.max(hh, hw / aspect, 2.6);
      hw = hh * aspect;
      camera.left = cx - hw;
      camera.right = cx + hw;
      camera.top = cy + hh;
      camera.bottom = cy - hh;
      camera.updateProjectionMatrix();
    }

    function measure(points: THREE.Vector3[]) {
      camera.updateMatrixWorld();
      const b = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity };
      const v = new THREE.Vector3();
      for (const p of points)
        for (const dy of [0, 1.2]) {
          v.set(p.x, dy, p.z).applyMatrix4(camera.matrixWorldInverse);
          b.minX = Math.min(b.minX, v.x);
          b.maxX = Math.max(b.maxX, v.x);
          b.minY = Math.min(b.minY, v.y);
          b.maxY = Math.max(b.maxY, v.y);
        }
      if (points.length) bounds = b;
    }

    function sync() {
      const { parts: ps, count: c, result: r } = live.current;
      const { placed, ghosts, tierCount } = layout(ps, c);
      const seen = new Set<string>();
      for (const n of placed) {
        seen.add(n.key);
        let obj = nodes.get(n.key);
        if (!obj) {
          const group = makeShape(n.part.shape, n.part.color);
          group.userData.partId = n.part.id;
          group.traverse((o) => (o.userData.partId = n.part.id));
          group.position.copy(n.pos);
          group.scale.setScalar(0.01);
          world.add(group);
          obj = { key: n.key, part: n.part, group, target: n.pos.clone(), born: performance.now() };
          nodes.set(n.key, obj);
        }
        obj.target.copy(n.pos);
      }
      for (const [key, obj] of nodes) {
        if (!seen.has(key)) {
          world.remove(obj.group);
          nodes.delete(key);
        }
      }
      // tiles under each component
      tileGroup.clear();
      const st0 = r.status ?? {};
      for (const n of placed) {
        const t = new THREE.Mesh(tileGeo, st0[n.part.id] === 'hot' ? hotTileMat : st0[n.part.id] === 'down' ? downTileMat : tileMat);
        t.position.set(n.pos.x, 0.04, n.pos.z);
        t.receiveShadow = true;
        tileGroup.add(t);
      }
      for (const gpos of ghosts) {
        const t = new THREE.Mesh(tileGeo, ghostMat);
        t.position.set(gpos.x, 0.02, gpos.z);
        tileGroup.add(t);
      }
      // columns of positions per tier, and wires between neighbouring non-empty tiers
      tierPositions = Array.from({ length: tierCount }, () => []);
      placed.forEach((n) => tierPositions[n.tierIndex].push(n.pos.clone().setY(0.5)));
      const filled = tierPositions.filter((t) => t.length > 0);
      edgeGroup.clear();
      for (let i = 0; i + 1 < filled.length; i++) {
        for (const a of filled[i])
          for (const b of filled[i + 1]) {
            const g = new THREE.BufferGeometry().setFromPoints([a.clone().setY(0.1), b.clone().setY(0.1)]);
            edgeGroup.add(new THREE.Line(g, edgeMat));
          }
      }
      // which tiers are struggling
      const status = r.status ?? {};
      tierHot = filled.map((col) => {
        const ids = placed.filter((n) => col.some((p) => p.x === n.pos.x && p.z === n.pos.z)).map((n) => n.part.id);
        return ids.some((id) => status[id] === 'hot' || status[id] === 'down');
      });
      // frame everything that is placed
      measure([...placed.map((n) => n.pos), ...ghosts]);
      fit();
      // labels: one per part type, under its first component
      for (const p of ps) {
        let el = labelEls.get(p.id);
        if (!el) {
          el = document.createElement('div');
          el.className = 'lab-label';
          labels.appendChild(el);
          labelEls.set(p.id, el);
        }
        const n = c[p.id] ?? 0;
        el.textContent = n > 1 ? `${p.label} ×${n}` : p.label;
        el.style.display = n > 0 ? '' : 'none';
        el.dataset.status = status[p.id] ?? 'ok';
      }
    }
    api.current = { sync };

    function spawnPacket() {
      const filled = tierPositions.filter((t) => t.length > 0);
      if (filled.length < 2) return;
      const path = filled.map((col) => col[Math.floor(Math.random() * col.length)].clone().add(new THREE.Vector3(0, 0.15, 0)));
      const { drop } = live.current.result;
      let failAt = -1;
      if (Math.random() < drop) {
        const hot = tierHot.map((h, i) => (h ? i : -1)).filter((i) => i > 0);
        const at = hot.length ? hot[Math.floor(Math.random() * hot.length)] : filled.length - 1;
        failAt = at - 1; // fail on the way into the struggling tier
      }
      const mesh = new THREE.Mesh(packetGeo, okMat);
      mesh.position.copy(path[0]);
      world.add(mesh);
      packets.push({ mesh, path, seg: 0, t: 0, failAt, falling: -1 });
    }

    const ray = new THREE.Raycaster();
    const ptr = new THREE.Vector2();
    function onPointer(e: PointerEvent) {
      const rect = renderer.domElement.getBoundingClientRect();
      ptr.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(ptr, camera);
      const hit = ray.intersectObjects([...nodes.values()].map((n) => n.group), true)[0];
      const id = hit?.object.userData.partId as string | undefined;
      if (id) {
        const part = live.current.parts.find((p) => p.id === id);
        if (part && !part.fixed) live.current.onRemove(id);
      }
    }
    function onMove(e: PointerEvent) {
      const rect = renderer.domElement.getBoundingClientRect();
      ptr.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(ptr, camera);
      const hit = ray.intersectObjects([...nodes.values()].map((n) => n.group), true)[0];
      const id = hit?.object.userData.partId as string | undefined;
      const part = id ? live.current.parts.find((p) => p.id === id) : undefined;
      renderer.domElement.style.cursor = part && !part.fixed ? 'pointer' : 'default';
    }
    renderer.domElement.addEventListener('pointerdown', onPointer);
    renderer.domElement.addEventListener('pointermove', onMove);

    const ro = new ResizeObserver(fit);
    ro.observe(host);
    sync();

    let raf = 0;
    let last = performance.now();
    let spawnBudget = 0;
    const v = new THREE.Vector3();
    function tick(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { result: r, parts: ps } = live.current;
      const status = r.status ?? {};

      // components ease into place, pop in, and show their health
      for (const n of nodes.values()) {
        n.group.position.lerp(n.target, 0.2);
        const age = (now - n.born) / 300;
        const s = Math.min(1, age < 1 ? 1 - Math.pow(1 - age, 3) * 1 + Math.sin(age * Math.PI) * 0.15 : 1);
        const st = status[n.part.id] ?? 'ok';
        n.group.scale.setScalar(Math.max(0.01, s));
        n.group.rotation.z = st === 'down' ? 0.35 : 0;
        const pulse = st === 'hot' && !reduceMotion ? 0.5 + 0.5 * Math.sin(now / 160) : st === 'hot' ? 1 : 0;
        n.group.traverse((o) => {
          const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
          if (!m || !('emissive' in m) || m.userData.isLight) return;
          if (!m.userData.cloned) {
            (o as THREE.Mesh).material = m.clone();
            ((o as THREE.Mesh).material as THREE.Material).userData = { cloned: true, base: m.color.getHex() };
            return;
          }
          if (st === 'hot') {
            m.emissive.set('#ff5a36');
            m.emissiveIntensity = 0.3 * pulse;
          } else if (st === 'down') {
            m.emissive.set('#000000');
            m.color.set('#9b958c');
          } else {
            m.emissive.set('#000000');
            m.color.setHex(m.userData.base);
          }
        });
      }

      // traffic
      const rate = (reduceMotion ? 4 : 14) * Math.max(0, Math.min(1, r.flow));
      spawnBudget += rate * dt;
      while (spawnBudget >= 1 && packets.length < 160) {
        spawnPacket();
        spawnBudget -= 1;
      }
      for (let i = packets.length - 1; i >= 0; i--) {
        const p = packets[i];
        if (p.falling >= 0) {
          p.falling += dt;
          p.mesh.position.y -= dt * 1.5;
          p.mesh.scale.setScalar(Math.max(0.01, 1 - p.falling * 1.5));
          if (p.falling > 0.7) {
            world.remove(p.mesh);
            packets.splice(i, 1);
          }
          continue;
        }
        p.t += dt * 1.6;
        if (p.seg === p.failAt && p.t > 0.6) {
          p.mesh.material = badMat;
          p.falling = 0;
          continue;
        }
        if (p.t >= 1) {
          p.t = 0;
          p.seg++;
          if (p.seg >= p.path.length - 1) {
            world.remove(p.mesh);
            packets.splice(i, 1);
            continue;
          }
        }
        p.mesh.position.lerpVectors(p.path[p.seg], p.path[p.seg + 1], p.t);
      }

      renderer.render(scene, camera);

      // place labels under each part's first component
      const w = host.clientWidth;
      const h = host.clientHeight;
      for (const part of ps) {
        const el = labelEls.get(part.id);
        const n = nodes.get(`${part.id}-0`);
        if (!el || !n) continue;
        v.copy(n.group.position).project(camera);
        el.style.transform = `translate(-50%, 0) translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h + 18}px)`;
      }
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);

    return () => {
      themeObs.disconnect();
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointer);
      renderer.domElement.removeEventListener('pointermove', onMove);
      renderer.dispose();
      renderer.domElement.remove();
      labels.innerHTML = '';
      api.current = null;
    };
  }, []);

  // rebuild the scene whenever the placement or result changes
  useEffect(() => {
    api.current?.sync();
  }, [count, result, parts]);

  return (
    <div className="lab-scene" ref={hostRef}>
      <div className="lab-labels" ref={labelRef} aria-hidden="true" />
    </div>
  );
}
