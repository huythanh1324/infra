import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createElement, type ComponentType } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import {
  BrickWall, Brain, Cloud, Container, Cpu, Database, Eye, FileText, Gpu, HardDrive, ListOrdered, Package, Router,
  Server, Split, Users, Wrench, Zap, type LucideProps,
} from 'lucide-react';
import type { Shape } from './types';

/**
 * Every lab component is the same kind of piece: a rounded pastel block on a base plate, outlined in ink, with
 * the icon of what it is on its top face. The icons are the site's own (lucide), so the 3D labs read like the UI.
 */
const ICON: Record<Shape, ComponentType<LucideProps>> = {
  users: Users, server: Server, db: Database, lb: Split, cache: Zap, queue: ListOrdered, gpu: Gpu, cloud: Cloud,
  wall: BrickWall, model: Brain, doc: FileText, pod: Container, disk: HardDrive, eye: Eye, tool: Wrench, chip: Cpu,
  router: Router, box: Package,
};

const W = 0.82; // block width and depth
const H = 0.5; // block height
const PLATE = 0.08;
const bodyGeo = new RoundedBoxGeometry(W, H, W, 4, 0.12);
const plateGeo = new RoundedBoxGeometry(W + 0.16, PLATE, W + 0.16, 2, 0.035);
const iconGeo = new THREE.PlaneGeometry(W * 0.7, W * 0.7);

// the ink outline: a slightly larger copy drawn inside out, the usual cartoon outline
const HULL = new THREE.MeshBasicMaterial({ color: '#27272a', side: THREE.BackSide });
/** Set the outline colour (the theme's --lab-ink). */
export const setInk = (color: string) => HULL.color.set(color);

function mat(color: string) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0 });
}
/** Soften a part's colour toward white, for the pastel look. */
function pastel(hex: string, k = 0.3) {
  return '#' + new THREE.Color(hex).lerp(new THREE.Color('#ffffff'), k).getHexString();
}
export function shade(hex: string, k: number) {
  const c = new THREE.Color(hex);
  c.multiplyScalar(k);
  return '#' + c.getHexString();
}

function solid(g: THREE.Group, geometry: THREE.BufferGeometry, material: THREE.Material, y: number, outline: number) {
  const m = new THREE.Mesh(geometry, material);
  m.position.y = y;
  m.castShadow = true;
  m.receiveShadow = true;
  const hull = new THREE.Mesh(geometry, HULL);
  hull.scale.setScalar(outline);
  m.add(hull);
  g.add(m);
  return m;
}

// the icons' SVG, rendered once when this module loads (outside React's render, where flushSync may run)
const ICON_SVG = new Map<Shape, string>();
{
  const host = document.createElement('div');
  const root = createRoot(host);
  for (const [shape, Icon] of Object.entries(ICON) as [Shape, ComponentType<LucideProps>][]) {
    flushSync(() => root.render(createElement(Icon, { size: 256, color: '#27272a', strokeWidth: 2 })));
    ICON_SVG.set(shape, host.innerHTML);
  }
  root.unmount();
}

// one icon texture per shape, drawn from the icon's SVG
const iconCache = new Map<Shape, THREE.Texture>();
function iconTexture(shape: Shape): THREE.Texture {
  const hit = iconCache.get(shape);
  if (hit) return hit;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  iconCache.set(shape, tex);
  const svg = ICON_SVG.get(shape) ?? ICON_SVG.get('box')!;
  const img = new Image();
  img.onload = () => {
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(img, 0, 0, size, size);
    tex.needsUpdate = true;
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  return tex;
}

export function makeShape(shape: Shape, color: string): THREE.Group {
  const g = new THREE.Group();
  solid(g, plateGeo, mat(pastel(color, 0.05)), PLATE / 2, 1.04);
  solid(g, bodyGeo, mat(pastel(color, 0.45)), PLATE + H / 2 + 0.01, 1.05);
  const icon = new THREE.Mesh(iconGeo, new THREE.MeshBasicMaterial({ map: iconTexture(shape), transparent: true, depthWrite: false }));
  // lie flat on the top face, turned so the icon reads upright from the isometric camera
  icon.rotation.order = 'YXZ';
  icon.rotation.set(-Math.PI / 2, Math.PI / 4, 0);
  icon.position.y = PLATE + H + 0.03;
  g.add(icon);
  return g;
}
