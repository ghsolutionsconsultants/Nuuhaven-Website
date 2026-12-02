"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import ChristmasTree from "./ChristmasTree";
import { burst } from "./burst";
import { santaSay } from "@/lib/festive";

// A real-time 3D Christmas tree: fir boughs (some dusted with snow), glossy
// baubles that reflect the room, glowing fairy lights with bloom, a gold star,
// wrapped presents, a snowy floor and falling snow. Drag to spin it; click the
// star for fireworks. Falls back to the flat tree if WebGL isn't available.

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/** A fir branch drawn on a canvas: twig plus hundreds of needles. */
function branchTexture(snowy: boolean, rnd: () => number) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const g = c.getContext("2d")!;
  const greens = ["#123f22", "#1a5530", "#21683a", "#2c7d46", "#16482a", "#357f4c"];
  const twig = (t: number) => ({ x: 128 + Math.sin(t * 2.2) * 8, y: 500 - t * 470 });
  g.lineCap = "round";
  // needles, back to front
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < 230; i++) {
      const t = i / 230;
      const p = twig(t);
      const len = (1 - t) * 105 + 26;
      for (const side of [-1, 1]) {
        if (rnd() < 0.15) continue;
        const a = (0.55 + rnd() * 0.5) * side;
        const l = len * (0.75 + rnd() * 0.35);
        g.strokeStyle = pass === 0 ? greens[(rnd() * 3) | 0] : greens[3 + ((rnd() * 3) | 0)];
        g.lineWidth = pass === 0 ? 3 : 2.2;
        g.globalAlpha = pass === 0 ? 0.95 : 0.9;
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.quadraticCurveTo(p.x + Math.sin(a) * l * 0.5, p.y - Math.cos(a) * l * 0.45, p.x + Math.sin(a) * l, p.y - Math.cos(a) * l * 0.75 + l * 0.12);
        g.stroke();
      }
    }
  }
  // highlights
  g.globalAlpha = 0.5;
  for (let i = 0; i < 160; i++) {
    const t = rnd();
    const p = twig(t);
    const side = rnd() < 0.5 ? -1 : 1;
    const l = ((1 - t) * 80 + 18) * rnd();
    g.strokeStyle = "#5fae6f";
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(p.x, p.y);
    g.lineTo(p.x + side * l * 0.8, p.y - l * 0.5);
    g.stroke();
  }
  g.globalAlpha = 1;
  // twig
  g.strokeStyle = "#4a3020";
  g.lineWidth = 5;
  g.beginPath();
  for (let i = 0; i <= 40; i++) {
    const p = twig(i / 40);
    if (i) g.lineTo(p.x, p.y); else g.moveTo(p.x, p.y);
  }
  g.stroke();
  // snow resting on top of the needles
  if (snowy) {
    for (let i = 0; i < 70; i++) {
      const t = rnd() * 0.95;
      const p = twig(t);
      const off = (rnd() - 0.5) * (1 - t) * 150;
      const r = 6 + rnd() * 14 * (1 - t * 0.6);
      const grd = g.createRadialGradient(p.x + off, p.y - 6, 0, p.x + off, p.y - 6, r);
      grd.addColorStop(0, "rgba(255,255,255,1)");
      grd.addColorStop(0.6, "rgba(240,246,252,.95)");
      grd.addColorStop(1, "rgba(220,232,245,0)");
      g.fillStyle = grd;
      g.beginPath();
      g.ellipse(p.x + off, p.y - 6, r * 1.3, r * 0.7, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function softDot(inner: string, outer: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, inner);
  grd.addColorStop(0.35, inner);
  grd.addColorStop(1, outer);
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function wrapTexture(base: string, dot: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = base;
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = dot;
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const cx = x * 32 + (y % 2 ? 16 : 0) + 8;
    const cy = y * 32 + 12;
    g.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const r = k % 2 ? 2.6 : 6;
      g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    g.closePath();
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  return t;
}

export default function Tree3D({ className = "" }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = innerWidth < 700;
    const rnd = seeded(2027);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      setFailed(true);
      return;
    }
    const phone = small || matchMedia("(pointer: coarse)").matches;
    renderer.setPixelRatio(phone ? 1 : Math.min(devicePixelRatio || 1, 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = "display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab";

    const scene = new THREE.Scene();
    // night sky backdrop
    {
      const c = document.createElement("canvas");
      c.width = 4; c.height = 256;
      const g = c.getContext("2d")!;
      const grd = g.createLinearGradient(0, 0, 0, 256);
      grd.addColorStop(0, "#050a18");
      grd.addColorStop(0.55, "#0b1a24");
      grd.addColorStop(1, "#13261f");
      g.fillStyle = grd;
      g.fillRect(0, 0, 4, 256);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      scene.background = t;
    }
    scene.fog = new THREE.FogExp2("#0c1a22", 0.045);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.35;

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
    const target = new THREE.Vector3(0, 2.2, 0);

    scene.add(new THREE.HemisphereLight("#7f9fe0", "#1a120a", 0.35));
    const key = new THREE.DirectionalLight("#ffe0b5", 1.15);
    key.position.set(4, 6, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight("#8fb8ff", 0.9);
    rim.position.set(-5, 4, -5);
    scene.add(rim);
    const glow = new THREE.PointLight("#ffb46b", 3.2, 6, 1.6);
    glow.position.set(0, 2.2, 1.2);
    scene.add(glow);

    const tree = new THREE.Group();
    scene.add(tree);

    const Y0 = 0.45, H = 4.3, R = 1.75;
    const radiusAt = (y: number) => R * Math.pow(Math.max(0, 1 - (y - Y0) / H), 0.92);

    // inner body so gaps never show daylight
    const core = new THREE.Mesh(new THREE.ConeGeometry(R * 0.72, H * 0.98, 24, 1, true), new THREE.MeshStandardMaterial({ color: "#0b2a17", roughness: 1 }));
    core.position.y = Y0 + H * 0.49;
    tree.add(core);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.19, 0.8, 12), new THREE.MeshStandardMaterial({ color: "#4a2e1c", roughness: 0.95 }));
    trunk.position.y = 0.4;
    tree.add(trunk);

    // boughs: crossed cards, instanced
    const cardGeo = new THREE.PlaneGeometry(1, 1);
    cardGeo.translate(0, 0.5, 0);
    const mats = [false, true].map((snowy) => new THREE.MeshStandardMaterial({ map: branchTexture(snowy, rnd), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.85, metalness: 0 }));
    const matrices: [THREE.Matrix4[], THREE.Matrix4[]] = [[], []];
    const step = small ? 0.16 : 0.12;
    const up = new THREE.Vector3(0, 1, 0);
    for (let y = Y0 + 0.08; y < Y0 + H - 0.15; y += step) {
      const r = radiusAt(y);
      const n = Math.max(4, Math.round(5 + r * (small ? 8 : 11)));
      const top = 1 - (y - Y0) / H;
      for (let k = 0; k < n; k++) {
        const th = (k / n) * Math.PI * 2 + rnd() * 0.6 + y * 3.1;
        const droop = 0.25 + rnd() * 0.25 + (1 - top) * 0.1;
        const d = new THREE.Vector3(Math.cos(th), -droop, Math.sin(th)).normalize();
        const len = r * (0.95 + rnd() * 0.3) + 0.12;
        const wid = len * (0.5 + rnd() * 0.15);
        const snowy = y > Y0 + 0.4 && rnd() < 0.3;
        for (const roll of [0, Math.PI / 2]) {
          const nrm = up.clone().sub(d.clone().multiplyScalar(up.dot(d))).normalize().applyAxisAngle(d, roll + (rnd() - 0.5) * 0.5);
          const x = new THREE.Vector3().crossVectors(d, nrm).normalize();
          const m = new THREE.Matrix4().makeBasis(x.multiplyScalar(wid), d.clone().multiplyScalar(len), nrm);
          m.setPosition(Math.cos(th) * 0.05, y, Math.sin(th) * 0.05);
          matrices[snowy && roll === 0 ? 1 : 0].push(m);
        }
      }
    }
    matrices.forEach((list, i) => {
      const im = new THREE.InstancedMesh(cardGeo, mats[i], list.length);
      list.forEach((m, k) => im.setMatrixAt(k, m));
      tree.add(im);
    });
    // a crown tuft at the very top
    {
      const im = new THREE.InstancedMesh(cardGeo, mats[0], 10);
      for (let k = 0; k < 10; k++) {
        const th = (k / 5) * Math.PI;
        const d = new THREE.Vector3(Math.cos(th) * 0.35, 1, Math.sin(th) * 0.35).normalize();
        const nrm = new THREE.Vector3(-Math.cos(th), 0.3, -Math.sin(th)).normalize();
        const x = new THREE.Vector3().crossVectors(d, nrm).normalize();
        const m = new THREE.Matrix4().makeBasis(x.multiplyScalar(0.25), d.multiplyScalar(0.55), nrm);
        m.setPosition(0, Y0 + H - 0.45, 0);
        im.setMatrixAt(k, m);
      }
      tree.add(im);
    }

    // baubles
    const BAUBLE = ["#b3001b", "#d4a017", "#173f8f", "#c9c9d2", "#6e0b1c", "#0d6b44", "#d4a017", "#b3001b"];
    const nb = small ? 34 : 46;
    const baubleMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 28, 20), new THREE.MeshPhysicalMaterial({ metalness: 0.85, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.06 }), nb);
    const capMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.3, 0.3, 0.5, 10), new THREE.MeshStandardMaterial({ color: "#d9b25a", metalness: 1, roughness: 0.3 }), nb);
    const tmp = new THREE.Object3D();
    const col = new THREE.Color();
    for (let i = 0; i < nb; i++) {
      const y = Y0 + 0.35 + Math.pow(rnd(), 0.8) * (H - 0.9);
      const th = rnd() * Math.PI * 2;
      const r = radiusAt(y) * (0.86 + rnd() * 0.1);
      const s = 0.085 + rnd() * 0.06 * (1 - (y - Y0) / H) + 0.02;
      tmp.position.set(Math.cos(th) * r, y - 0.05, Math.sin(th) * r);
      tmp.scale.setScalar(s);
      tmp.rotation.set(0, 0, 0);
      tmp.updateMatrix();
      baubleMesh.setMatrixAt(i, tmp.matrix);
      baubleMesh.setColorAt(i, col.set(BAUBLE[i % BAUBLE.length]));
      tmp.position.y += s * 1.02;
      tmp.scale.setScalar(s * 0.45);
      tmp.updateMatrix();
      capMesh.setMatrixAt(i, tmp.matrix);
    }
    tree.add(baubleMesh, capMesh);

    // fairy lights: a spiral of bright bulbs, plus a gold bead garland
    const nl = small ? 120 : 190;
    const lightMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), nl);
    const lightBase: THREE.Color[] = [];
    const LIGHT = ["#ffd7a0", "#ffd7a0", "#ffd7a0", "#ffcf8a", "#ff6b6b", "#7dff9e", "#7ec8ff", "#ffe36b"];
    for (let i = 0; i < nl; i++) {
      const t = i / nl;
      const y = Y0 + 0.2 + t * (H - 0.45);
      const th = t * Math.PI * 2 * 7.5;
      const r = radiusAt(y) * 0.98 + 0.02;
      tmp.position.set(Math.cos(th) * r, y + Math.sin(th * 3) * 0.04, Math.sin(th) * r);
      tmp.scale.setScalar(0.03);
      tmp.updateMatrix();
      lightMesh.setMatrixAt(i, tmp.matrix);
      const c = new THREE.Color(LIGHT[(rnd() * LIGHT.length) | 0]).multiplyScalar(3.2);
      lightBase.push(c);
      lightMesh.setColorAt(i, c);
    }
    tree.add(lightMesh);
    const nbead = small ? 260 : 420;
    const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ color: "#e6c06a", metalness: 1, roughness: 0.22 }), nbead);
    for (let i = 0; i < nbead; i++) {
      const t = i / nbead;
      const y = Y0 + 0.35 + t * (H - 0.8);
      const th = -t * Math.PI * 2 * 4.2 + 1.2;
      const sag = Math.abs(Math.sin(th * 2.5)) * 0.09;
      const r = radiusAt(y) * 0.97 + 0.03;
      tmp.position.set(Math.cos(th) * r, y - sag, Math.sin(th) * r);
      tmp.scale.setScalar(0.018);
      tmp.updateMatrix();
      beads.setMatrixAt(i, tmp.matrix);
    }
    tree.add(beads);

    // star
    const shape = new THREE.Shape();
    for (let k = 0; k < 10; k++) {
      const a = Math.PI / 2 + (k * Math.PI) / 5;
      const r = k % 2 ? 0.13 : 0.32;
      if (k) shape.lineTo(Math.cos(a) * r, Math.sin(a) * r); else shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    shape.closePath();
    const starGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 3 });
    starGeo.center();
    const star = new THREE.Mesh(starGeo, new THREE.MeshPhysicalMaterial({ color: "#ffd36b", metalness: 1, roughness: 0.2, emissive: "#ffb72e", emissiveIntensity: 2.2 }));
    star.position.y = Y0 + H + 0.12;
    tree.add(star);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot("rgba(255,224,150,.9)", "rgba(255,200,90,0)"), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    halo.scale.setScalar(1.05);
    halo.position.copy(star.position);
    scene.add(halo);

    // presents
    const gifts: [number, number, number, number, number, string, string, string][] = [
      // x, z, w, h, d, paper, pattern, ribbon
      [-1.55, 1.35, 0.62, 0.48, 0.55, "#a3122a", "#e9b949", "#f3d27a"],
      [-0.7, 2.05, 0.42, 0.3, 0.42, "#e8e2d4", "#b3001b", "#b3001b"],
      [0.95, 1.85, 0.55, 0.62, 0.5, "#0f5a3a", "#e9d8a6", "#e6c06a"],
      [1.85, 1.0, 0.48, 0.36, 0.48, "#1d3b8a", "#e8eef8", "#e8eef8"],
      [0.15, 2.45, 0.34, 0.24, 0.34, "#d4a017", "#8a0f20", "#8a0f20"],
    ];
    const giftsGroup = new THREE.Group();
    gifts.forEach(([x, z, w, h, d, paper, pat, rib], i) => {
      const g = new THREE.Group();
      const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshPhysicalMaterial({ map: wrapTexture(paper, pat), roughness: 0.45, sheen: 0.4, clearcoat: 0.3 }));
      box.position.y = h / 2;
      const ribMat = new THREE.MeshPhysicalMaterial({ color: rib, metalness: 0.5, roughness: 0.3, clearcoat: 0.6 });
      const r1 = new THREE.Mesh(new THREE.BoxGeometry(w * 1.01, h * 1.01, d * 0.16), ribMat);
      const r2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.16, h * 1.01, d * 1.01), ribMat);
      r1.position.y = r2.position.y = h / 2;
      const bow = new THREE.Group();
      for (const s of [-1, 1]) {
        const loop = new THREE.Mesh(new THREE.TorusGeometry(Math.min(w, d) * 0.16, Math.min(w, d) * 0.045, 8, 20), ribMat);
        loop.position.set(s * Math.min(w, d) * 0.15, h + Math.min(w, d) * 0.12, 0);
        loop.rotation.set(0, 0, s * 0.6);
        loop.scale.set(1.2, 0.8, 1);
        bow.add(loop);
      }
      g.add(box, r1, r2, bow);
      g.position.set(x, 0, z);
      g.rotation.y = (i % 2 ? 1 : -1) * (0.3 + i * 0.12);
      giftsGroup.add(g);
    });
    scene.add(giftsGroup);

    // snowy floor with glints
    {
      const c = document.createElement("canvas");
      c.width = c.height = 256;
      const g = c.getContext("2d")!;
      const img = g.createImageData(256, 256);
      for (let i = 0; i < img.data.length; i += 4) { const v = 200 + rnd() * 55; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
      g.putImageData(img, 0, 0);
      const bump = new THREE.CanvasTexture(c);
      bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
      bump.repeat.set(6, 6);
      const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.MeshStandardMaterial({ color: "#8d9db0", roughness: 1, bumpMap: bump, bumpScale: 0.6 }));
      floor.rotation.x = -Math.PI / 2;
      scene.add(floor);
      const gl = new Float32Array(small ? 300 : 600);
      for (let i = 0; i < gl.length; i += 3) { const a = rnd() * Math.PI * 2, r = 0.5 + rnd() * 5; gl[i] = Math.cos(a) * r; gl[i + 1] = 0.01; gl[i + 2] = Math.sin(a) * r; }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(gl, 3));
      scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.035, map: softDot("rgba(255,255,255,1)", "rgba(255,255,255,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
    }

    // distant bokeh lights
    {
      const n = 26;
      const pos = new Float32Array(n * 3);
      const colors = new Float32Array(n * 3);
      const pal = ["#ffb35c", "#ff6b6b", "#7dd3ff", "#ffe08a", "#9dff9a"];
      for (let i = 0; i < n; i++) {
        pos[i * 3] = (rnd() - 0.5) * 16; pos[i * 3 + 1] = 0.5 + rnd() * 6; pos[i * 3 + 2] = -7 - rnd() * 6;
        const c = new THREE.Color(pal[i % pal.length]);
        colors.set([c.r, c.g, c.b], i * 3);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.9, vertexColors: true, map: softDot("rgba(255,255,255,.55)", "rgba(255,255,255,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55 })));
    }

    // falling snow
    const ns = phone ? 350 : 1500;
    const snowPos = new Float32Array(ns * 3);
    const snowVel = new Float32Array(ns);
    for (let i = 0; i < ns; i++) {
      snowPos[i * 3] = (rnd() - 0.5) * 12;
      snowPos[i * 3 + 1] = rnd() * 8;
      snowPos[i * 3 + 2] = (rnd() - 0.5) * 10 - 1;
      snowVel[i] = 0.25 + rnd() * 0.45;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
    const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ size: 0.055, map: softDot("rgba(255,255,255,1)", "rgba(255,255,255,0)"), transparent: true, depthWrite: false, opacity: 0.95 }));
    scene.add(snow);

    // post-processing: bloom makes the lights and star glow
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), phone ? 0.65 : 0.75, phone ? 0.3 : 0.42, 1.05);
    composer.addPass(bloom);
    if (phone) composer.setPixelRatio(0.75);
    composer.addPass(new OutputPass());

    let w = 0, h = 0;
    const size = () => {
      w = el.clientWidth;
      h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      composer.setSize(w, h);
      camera.aspect = w / h;
      const dist = 12.6 / Math.min(1, camera.aspect * 1.15);
      camera.position.set(0, 2.6, dist);
      camera.lookAt(target);
      camera.updateProjectionMatrix();
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);

    // spin by dragging, with a little inertia; gentle idle rotation
    let spin = 0.12, dragging = false, lastX = 0, pointerX = 0, pointerY = 0;
    const cv = renderer.domElement;
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let downAt = { x: 0, y: 0 };
    const onDown = (e: PointerEvent) => { dragging = true; lastX = e.clientX; downAt = { x: e.clientX, y: e.clientY }; cv.style.cursor = "grabbing"; cv.setPointerCapture(e.pointerId); };
    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      pointerX = ((e.clientX - r.left) / r.width - 0.5) * 2;
      pointerY = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      tree.rotation.y += dx * 0.01;
      spin = dx * 0.6;
    };
    const onUp = (e: PointerEvent) => {
      dragging = false;
      cv.style.cursor = "grab";
      if (Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 6) {
        const r = cv.getBoundingClientRect();
        ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        raycaster.setFromCamera(ndc, camera);
        if (raycaster.intersectObject(star).length || raycaster.intersectObject(halo).length) {
          burst(e.clientX, e.clientY, "firework", 80);
          setTimeout(() => burst(e.clientX - 70, e.clientY + 30, "firework", 50), 250);
          setTimeout(() => burst(e.clientX + 70, e.clientY + 20, "firework", 50), 480);
          santaSay("You lit the star! Merry Christmas from Nuuhaven.");
        }
      }
    };
    cv.addEventListener("pointerdown", onDown);
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerup", onUp);
    cv.addEventListener("pointercancel", onUp);

    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: "100px" });
    io.observe(el);

    const clock = new THREE.Clock();
    let raf = 0;
    let odd = false;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      if (phone && (odd = !odd)) return; // 30 fps on phones
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      if (!dragging) {
        spin += (0.12 - spin) * Math.min(1, dt * 1.5);
        tree.rotation.y += spin * dt;
      }
      
      star.rotation.y = t * 0.8;
      halo.material.opacity = 0.5 + Math.sin(t * 2.2) * 0.15;
      for (let i = 0; i < nl; i++) {
        const k = 0.55 + 0.45 * Math.sin(t * (1.4 + (i % 5) * 0.35) + i * 1.7);
        lightMesh.setColorAt(i, col.copy(lightBase[i]).multiplyScalar(k));
      }
      if (lightMesh.instanceColor) lightMesh.instanceColor.needsUpdate = true;
      for (let i = 0; i < ns; i++) {
        const j = i * 3;
        snowPos[j + 1] -= snowVel[i] * dt;
        snowPos[j] += Math.sin(t * 0.7 + i) * 0.0015;
        if (snowPos[j + 1] < 0) snowPos[j + 1] = 8;
      }
      snowGeo.attributes.position.needsUpdate = true;
      camera.position.x += (pointerX * 0.6 - camera.position.x) * Math.min(1, dt * 2);
      camera.position.y += (2.6 - pointerY * 0.35 - camera.position.y) * Math.min(1, dt * 2);
      camera.lookAt(target);
      composer.render();
    };
    if (reduce) {
      composer.render();
    } else {
      frame();
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      cv.removeEventListener("pointerdown", onDown);
      cv.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerup", onUp);
      cv.removeEventListener("pointercancel", onUp);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => {
          Object.values(x).forEach((v) => { if (v && (v as THREE.Texture).isTexture) (v as THREE.Texture).dispose(); });
          x.dispose();
        });
      });
      pmrem.dispose();
      composer.dispose();
      renderer.dispose();
      cv.remove();
    };
  }, []);

  if (failed) return <ChristmasTree width="min(100%, 330px)" />;

  return (
    <div className={`tree3d ${className}`}>
      <div ref={host} className="tree3d-canvas" aria-label="A 3D Christmas tree. Drag to spin it, click the star." role="img" />
      <div className="tree3d-hint" aria-hidden="true">Drag to spin · click the star</div>
    </div>
  );
}
