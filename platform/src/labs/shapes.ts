import * as THREE from 'three';
import type { Shape } from './types';

/** Simple low-poly models, about 1 unit wide, standing on y = 0. */
const geo = {
  box: (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d),
  cyl: (r: number, h: number, seg = 24) => new THREE.CylinderGeometry(r, r, h, seg),
};

function mat(color: string, opts: Partial<THREE.MeshStandardMaterialParameters> = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.05, ...opts });
}

// every part is outlined in ink, like the hand-inked isometric diagrams the labs are styled after
const INK = new THREE.LineBasicMaterial({ color: '#27272a' });
/** Set the outline colour (the theme's --lab-ink). */
export const setInk = (color: string) => INK.color.set(color);
const edgeCache = new WeakMap<THREE.BufferGeometry, THREE.EdgesGeometry>();
function add(g: THREE.Group, geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  let edges = edgeCache.get(geometry);
  if (!edges) { edges = new THREE.EdgesGeometry(geometry, 35); edgeCache.set(geometry, edges); }
  m.add(new THREE.LineSegments(edges, INK));
  g.add(m);
  return m;
}
/** Soften a part's colour toward cream, for the pastel look. */
function pastel(hex: string) {
  return '#' + new THREE.Color(hex).lerp(new THREE.Color('#ffffff'), 0.25).getHexString();
}

const DARK = '#2b2a33';
const LIGHT = '#fffaf2';

export function makeShape(shape: Shape, color: string): THREE.Group {
  const g = new THREE.Group();
  const body = mat(pastel(color));
  const dark = mat(DARK);
  const light = mat(LIGHT, { emissive: '#fff4d6', emissiveIntensity: 0.35 });

  switch (shape) {
    case 'users': {
      // three small people
      [[-0.28, 0.12], [0.28, 0.12], [0, -0.22]].forEach(([x, z]) => {
        add(g, geo.cyl(0.13, 0.36, 16), body, x, 0.18, z);
        add(g, new THREE.SphereGeometry(0.12, 16, 12), body, x, 0.48, z);
      });
      break;
    }
    case 'server': {
      add(g, geo.box(0.7, 1.1, 0.7), body, 0, 0.55, 0);
      [0.3, 0.6, 0.9].forEach((y) => add(g, geo.box(0.5, 0.05, 0.02), dark, 0, y, 0.36));
      [0.3, 0.6, 0.9].forEach((y) => add(g, geo.box(0.06, 0.06, 0.02), light, 0.22, y, 0.37));
      break;
    }
    case 'db': {
      [0.15, 0.5, 0.85].forEach((y) => add(g, geo.cyl(0.4, 0.3), body, 0, y, 0));
      [0.32, 0.67].forEach((y) => add(g, geo.cyl(0.41, 0.04), dark, 0, y, 0));
      break;
    }
    case 'lb': {
      add(g, geo.box(0.9, 0.3, 0.9), body, 0, 0.15, 0);
      const arrow = add(g, new THREE.ConeGeometry(0.22, 0.35, 4), light, 0, 0.48, 0);
      arrow.rotation.y = Math.PI / 4;
      break;
    }
    case 'cache': {
      add(g, geo.box(0.55, 0.55, 0.55), body, 0, 0.28, 0);
      add(g, new THREE.OctahedronGeometry(0.18), light, 0, 0.75, 0);
      break;
    }
    case 'queue': {
      for (let i = 0; i < 4; i++) add(g, geo.box(0.22, 0.4, 0.5), i % 2 ? mat(color, { color: shade(color, 0.85) }) : body, -0.36 + i * 0.24, 0.2, 0);
      break;
    }
    case 'gpu': {
      add(g, geo.box(0.95, 0.35, 0.65), body, 0, 0.18, 0);
      for (let i = 0; i < 5; i++) add(g, geo.box(0.06, 0.18, 0.6), dark, -0.36 + i * 0.18, 0.44, 0);
      add(g, geo.cyl(0.12, 0.04), light, 0.3, 0.37, 0.2);
      break;
    }
    case 'cloud': {
      [[0, 0.35, 0, 0.32], [-0.3, 0.25, 0.05, 0.22], [0.3, 0.25, -0.05, 0.24], [0.05, 0.55, 0, 0.2]].forEach(([x, y, z, r]) =>
        add(g, new THREE.SphereGeometry(r, 18, 14), body, x, y, z),
      );
      break;
    }
    case 'wall': {
      for (let row = 0; row < 3; row++)
        for (let i = 0; i < 3; i++) add(g, geo.box(0.28, 0.24, 0.3), row % 2 ? body : mat(shade(color, 0.85)), -0.3 + i * 0.3 + (row % 2) * 0.08, 0.13 + row * 0.26, 0);
      break;
    }
    case 'model': {
      add(g, geo.cyl(0.35, 0.12), dark, 0, 0.06, 0);
      add(g, new THREE.IcosahedronGeometry(0.38, 0), body, 0, 0.55, 0);
      break;
    }
    case 'doc': {
      for (let i = 0; i < 3; i++) {
        const s = add(g, geo.box(0.55, 0.05, 0.7), i === 2 ? light : body, 0, 0.04 + i * 0.07, 0);
        s.rotation.y = (i - 1) * 0.15;
      }
      break;
    }
    case 'pod': {
      add(g, geo.cyl(0.42, 0.5, 6), body, 0, 0.25, 0);
      add(g, geo.box(0.3, 0.2, 0.3), light, 0, 0.6, 0);
      break;
    }
    case 'disk': {
      add(g, geo.box(0.8, 0.22, 0.6), body, 0, 0.11, 0);
      add(g, geo.box(0.8, 0.22, 0.6), mat(shade(color, 0.85)), 0, 0.35, 0);
      add(g, geo.box(0.06, 0.06, 0.02), light, 0.3, 0.35, 0.31);
      break;
    }
    case 'eye': {
      add(g, geo.box(0.7, 0.5, 0.15), dark, 0, 0.45, 0);
      add(g, geo.box(0.6, 0.4, 0.02), body, 0, 0.45, 0.08);
      add(g, geo.cyl(0.05, 0.2), dark, 0, 0.1, 0);
      break;
    }
    case 'tool': {
      add(g, geo.box(0.18, 0.7, 0.18), body, 0, 0.35, 0);
      add(g, new THREE.TorusGeometry(0.2, 0.07, 10, 20), body, 0, 0.8, 0);
      break;
    }
    case 'chip': {
      add(g, geo.box(0.7, 0.15, 0.7), body, 0, 0.08, 0);
      add(g, geo.box(0.36, 0.08, 0.36), dark, 0, 0.2, 0);
      break;
    }
    case 'router': {
      add(g, geo.cyl(0.4, 0.3, 20), body, 0, 0.15, 0);
      [-0.2, 0.2].forEach((x) => add(g, geo.cyl(0.03, 0.4, 8), dark, x, 0.5, -0.1));
      break;
    }
    default:
      add(g, geo.box(0.7, 0.7, 0.7), body, 0, 0.35, 0);
  }
  return g;
}

export function shade(hex: string, k: number) {
  const c = new THREE.Color(hex);
  c.multiplyScalar(k);
  return '#' + c.getHexString();
}
