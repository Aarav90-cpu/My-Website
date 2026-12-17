'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { ThemeMode } from '@/lib/portfolio-data';
import {
  buildBasePersonRig as buildBasePersonGeometryRig,
  applyPoseToSkeleton as applyGeometryPose,
} from '@/lib/repo-characters/basePersonGeometry';
import { evaluateBasePersonPose } from '@/lib/repo-characters/basePersonRig';
import {
  createSkinnedOutlineMaterial,
  createSmoothCelMaterial,
  syncSmoothCelUniforms,
} from '@/lib/repo-characters/smoothCelMaterial';
import {
  createHalftoneMaterial,
  syncHalftoneUniforms,
  type HalftonePalette,
} from '@/lib/repo-characters/halftoneMaterial';
import {
  createBoundSkinnedMesh,
  createHoodieDecalTexture,
  detectSoftwareWebGL,
  scheduleNextPacedFrame,
} from '@/lib/repo-characters/helpers';
import { GlidingTabPill } from './HighCraftUI';

interface DeskCoder3DProps {
  theme: ThemeMode;
  animationsEnabled: boolean;
}

type CodeFileTab = 'libark' | 'characters' | 'fetchit';

const CODE_SNIPPETS: Record<
  CodeFileTab,
  { filename: string; lang: string; accent: string; lines: string[] }
> = {
  libark: {
    filename: 'libark/posix.swift',
    lang: 'Swift · ARK-OS',
    accent: '#FF5A26',
    lines: [
      'import Glibc',
      '',
      'public struct ArkFd {',
      '  public let raw: Int32',
      '  public func write(_ bytes: [UInt8]) {',
      '    bytes.withUnsafeBytes { ptr in',
      '      _ = Glibc.write(raw, ptr.baseAddress, ptr.count)',
      '    }',
      '  }',
      '}',
    ],
  },
  characters: {
    filename: 'Characters/BasePerson.tsx',
    lang: 'TSX · Remotion 3D',
    accent: '#FF5A26',
    lines: [
      'export const BasePersonTyping = ({ frame }) => {',
      '  const t = frame / 60;',
      '  const pose = evaluateBasePersonPose(t, "typing");',
      '  return (',
      '    <SkinnedRig54',
      '      skeleton={person.skeleton}',
      '      pose={pose}',
      '    />',
      '  );',
      '};',
    ],
  },
  fetchit: {
    filename: 'fetchIt/crawler.py',
    lang: 'Python · Tooling',
    accent: '#FF5A26',
    lines: [
      'def bundle_docs(seed_url: str) -> str:',
      '    pages = crawl_tree(seed_url, max_depth=3)',
      '    md = [to_markdown(p, local_imgs=True) for p in pages]',
      '    return "\\n\\n".join(md)',
      '',
      'if __name__ == "__main__":',
      '    print(bundle_docs("https://docs.ark-os.dev"))',
    ],
  },
};

function drawMonitorScreen(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tab: CodeFileTab,
  timeSec: number,
) {
  const snippet = CODE_SNIPPETS[tab];
  // Crisp dark IDE backdrop inside the 3D monitor
  ctx.fillStyle = '#090b10';
  ctx.fillRect(0, 0, w, h);

  // Subtle ambient top glow matching studio accent
  const glow = ctx.createLinearGradient(0, 0, w, h);
  glow.addColorStop(0, 'rgba(255, 90, 38, 0.08)');
  glow.addColorStop(0.5, 'rgba(15, 23, 42, 0)');
  glow.addColorStop(1, 'rgba(59, 130, 246, 0.05)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Top editor titlebar
  ctx.fillStyle = '#121620';
  ctx.fillRect(0, 0, w, 46);
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(24, 23, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(44, 23, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.arc(64, 23, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 17px monospace';
  ctx.fillText(snippet.filename, 90, 29);

  ctx.fillStyle = snippet.accent;
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(snippet.lang, w - 20, 28);
  ctx.textAlign = 'left';

  // Typewriter character progress looping seamlessly
  const totalChars = snippet.lines.reduce((acc, l) => acc + l.length + 1, 0);
  const progress = (timeSec * 22) % (totalChars + 26);
  let budget = Math.floor(progress);

  ctx.font = '18px monospace';
  let cursorX = 52;
  let cursorY = 82;

  for (let i = 0; i < snippet.lines.length; i++) {
    const line = snippet.lines[i];
    const y = 82 + i * 27;

    ctx.fillStyle = '#475569';
    ctx.fillText(String(i + 1).padStart(2, '0'), 14, y);

    if (budget <= 0) continue;
    const shown = line.slice(0, budget);
    budget -= line.length + 1;

    if (
      shown.trim().startsWith('import') ||
      shown.trim().startsWith('export') ||
      shown.trim().startsWith('def ') ||
      shown.trim().startsWith('public')
    ) {
      ctx.fillStyle = '#93c5fd';
    } else if (shown.includes('"') || shown.includes('Glibc')) {
      ctx.fillStyle = '#fdba74';
    } else {
      ctx.fillStyle = '#e2e8f0';
    }
    ctx.fillText(shown, 52, y);

    if (budget <= 0) {
      cursorX = 52 + ctx.measureText(shown).width + 3;
      cursorY = y;
    }
  }

  // Blinking terminal caret
  if (Math.sin(timeSec * 6.5) > -0.15) {
    ctx.fillStyle = snippet.accent;
    ctx.fillRect(cursorX, cursorY - 15, 9, 19);
  }

  // Subtle status footer on 3D monitor
  ctx.fillStyle = '#141925';
  ctx.fillRect(0, h - 30, w, 30);
  ctx.fillStyle = snippet.accent;
  ctx.fillRect(14, h - 19, 8, 8);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '13px monospace';
  ctx.fillText('build: passing · qemu-x86_64 · BasePerson 54-bone rig', 30, h - 10);
}

export default function DeskCoder3D({ theme, animationsEnabled }: DeskCoder3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeFile, setActiveFile] = useState<CodeFileTab>('libark');
  const activeFileRef = useRef<CodeFileTab>(activeFile);
  const themeRef = useRef<ThemeMode>(theme);
  const animRef = useRef<boolean>(animationsEnabled);

  useEffect(() => {
    activeFileRef.current = activeFile;
  }, [activeFile]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    animRef.current = animationsEnabled;
  }, [animationsEnabled]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return () => {
        if (canvas.parentElement === container) container.removeChild(canvas);
      };
    }

    const gl = renderer.getContext();
    const isSoftwareGl = detectSoftwareWebGL(gl);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();

    // Camera framed in clean 3/4 side-angle showing BasePerson typing at keyboard + flush monitor screen
    const camera = new THREE.PerspectiveCamera(38, 1.4, 0.1, 30);
    const baseCamPos = new THREE.Vector3(1.48, 1.32, 0.04);
    const camTarget = new THREE.Vector3(0.0, 0.90, 0.45);
    camera.position.copy(baseCamPos);
    camera.lookAt(camTarget);

    // =====================================================================
    // 1. HALFTONE + CEL STUDIO LIGHTING PALETTE (Synced to Shaders)
    // =====================================================================
    const palette: HalftonePalette = {
      paperColor: new THREE.Color('#f5efe2'),
      fogColor: new THREE.Color('#0c0c0e'),
      fogDensity: 0.045,
      lightDir: new THREE.Vector3(0.55, 0.85, 0.35).normalize(),
      keyColor: new THREE.Color('#fff4e2'),
      fillColor: new THREE.Color('#5a6f94'),
      pointPos: new THREE.Vector3(0, 1.06, 0.62),
      pointColor: new THREE.Color('#ff6e3a'),
      pointIntensity: 1.75,
    };

    // Soft studio ambient fill lights for any MeshBasic/MeshStandard accents
    const ambLight = new THREE.AmbientLight('#ffffff', 0.45);
    scene.add(ambLight);

    // =====================================================================
    // 2. REAL 54-BONE BASEPERSON FROM ARKHandlesMusic/Characters (Smooth Cel + Ink Outline)
    // =====================================================================
    const personRig = buildBasePersonGeometryRig({ slimmer: 0.25 });
    const hoodieDecal = createHoodieDecalTexture();

    const outlineMat = createSkinnedOutlineMaterial('#11131b', 0.0042);
    const mats = {
      hoodie: createSmoothCelMaterial({
        baseColor: '#259e58',
        shadowColor: '#0f4727',
        rimColor: '#8df5b8',
        rimStrength: 0.34,
        decalMap: hoodieDecal,
      }),
      jeans: createSmoothCelMaterial({
        baseColor: '#2d3f5e',
        shadowColor: '#131d2f',
        rimColor: '#a6c0eb',
        rimStrength: 0.24,
      }),
      headNeck: createSmoothCelMaterial({
        baseColor: '#f5efe6',
        shadowColor: '#a4998b',
        rimColor: '#ffd4be',
        rimStrength: 0.32,
      }),
      beanie: createSmoothCelMaterial({
        baseColor: '#cf2534',
        shadowColor: '#6d0e18',
        rimColor: '#ff9ca3',
        rimStrength: 0.30,
      }),
      hands: createSmoothCelMaterial({
        baseColor: '#f5efe6',
        shadowColor: '#a4998b',
        rimColor: '#ffd4be',
        rimStrength: 0.30,
      }),
      trainersUpper: createSmoothCelMaterial({
        baseColor: '#21252e',
        shadowColor: '#0c0e14',
        rimStrength: 0.20,
      }),
      trainersSole: createSmoothCelMaterial({
        baseColor: '#f4f4f1',
        shadowColor: '#a8a8a1',
        rimStrength: 0.20,
      }),
      trainersAccent: createSmoothCelMaterial({
        baseColor: '#cf2534',
        shadowColor: '#6d0e18',
        rimStrength: 0.24,
      }),
    };

    const personGroup = new THREE.Group();
    personGroup.add(personRig.rootBone);

    const skinnedParts: Array<[THREE.BufferGeometry, THREE.ShaderMaterial]> = [
      [personRig.geometries.hoodie, mats.hoodie],
      [personRig.geometries.jeans, mats.jeans],
      [personRig.geometries.headNeck, mats.headNeck],
      [personRig.geometries.beanie, mats.beanie],
      [personRig.geometries.hands, mats.hands],
      [personRig.geometries.trainersUpper, mats.trainersUpper],
      [personRig.geometries.trainersSole, mats.trainersSole],
      [personRig.geometries.trainersAccent, mats.trainersAccent],
    ];

    for (const [geo, mat] of skinnedParts) {
      personGroup.add(createBoundSkinnedMesh(geo, mat, personRig.skeleton));
      personGroup.add(createBoundSkinnedMesh(geo, outlineMat, personRig.skeleton));
    }
    scene.add(personGroup);

    // =====================================================================
    // 3. HALFTONE & CEL-SHADED DESK, CHAIR, KEYBOARD, MOUSE, MUG & MONITOR
    // =====================================================================
    const floorMat = createHalftoneMaterial({
      baseColor: '#1d1f26',
      shadowColor: '#0e0f14',
      style: 'paintedScan',
      outlineStrength: 0.2,
      inkContrast: 1.04,
    });
    const woodMat = createHalftoneMaterial({
      baseColor: '#565963',
      shadowColor: '#262830',
      style: 'comicPrint',
      dotPitch: 8.5,
      outlineStrength: 0.72,
      inkContrast: 1.12,
    });
    const frameMat = createHalftoneMaterial({
      baseColor: '#23262e',
      shadowColor: '#0d0e13',
      style: 'comicPrint',
      dotPitch: 8.5,
      outlineStrength: 0.85,
      inkContrast: 1.14,
    });
    const chairMat = createHalftoneMaterial({
      baseColor: '#252832',
      shadowColor: '#0e1017',
      style: 'comicPrint',
      dotPitch: 8.5,
      outlineStrength: 0.82,
      inkContrast: 1.12,
    });
    const keycapMat = createHalftoneMaterial({
      baseColor: '#f3f2ee',
      shadowColor: '#9899a3',
      style: 'comicPrint',
      dotPitch: 7.5,
      outlineStrength: 0.75,
      inkContrast: 1.10,
    });
    const modKeyMat = createHalftoneMaterial({
      baseColor: '#353844',
      shadowColor: '#161820',
      style: 'comicPrint',
      dotPitch: 7.5,
      outlineStrength: 0.75,
      inkContrast: 1.10,
    });
    const accentMat = createHalftoneMaterial({
      baseColor: '#ff5a26',
      shadowColor: '#8d2508',
      emissive: '#381004',
      style: 'comicPrint',
      dotPitch: 7.5,
      outlineStrength: 0.85,
      inkContrast: 1.12,
    });
    const coffeeMat = createHalftoneMaterial({
      baseColor: '#2a1810',
      shadowColor: '#120a06',
      style: 'comicPrint',
      outlineStrength: 0.4,
    });

    const halftoneMaterials = [
      floorMat,
      woodMat,
      frameMat,
      chairMat,
      keycapMat,
      modKeyMat,
      accentMat,
      coffeeMat,
    ];

    const disposablesGeo: THREE.BufferGeometry[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      disposablesGeo.push(g);
      return g;
    };

    // Ground floor plane
    const floorGeo = trackGeo(new THREE.PlaneGeometry(10, 10));
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    scene.add(floor);

    const studioGroup = new THREE.Group();

    // Ergonomic studio chair (seat top at y = 0.512 under seated pelvis y = 0.56)
    const seatGeo = trackGeo(new THREE.BoxGeometry(0.48, 0.065, 0.46));
    const seatMesh = new THREE.Mesh(seatGeo, chairMat);
    seatMesh.position.set(0, 0.48, 0.04);
    studioGroup.add(seatMesh);

    const backrestGeo = trackGeo(new THREE.BoxGeometry(0.42, 0.52, 0.06));
    const backrestMesh = new THREE.Mesh(backrestGeo, chairMat);
    backrestMesh.position.set(0, 0.80, -0.20);
    backrestMesh.rotation.x = -0.10;
    studioGroup.add(backrestMesh);

    const spineStemGeo = trackGeo(new THREE.BoxGeometry(0.07, 0.28, 0.05));
    const spineStem = new THREE.Mesh(spineStemGeo, frameMat);
    spineStem.position.set(0, 0.54, -0.17);
    studioGroup.add(spineStem);

    const gasLiftGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.036, 0.36, 12));
    const gasLift = new THREE.Mesh(gasLiftGeo, frameMat);
    gasLift.position.set(0, 0.27, 0.02);
    studioGroup.add(gasLift);

    const baseDiscGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.26, 0.035, 16));
    const baseDisc = new THREE.Mesh(baseDiscGeo, frameMat);
    baseDisc.position.set(0, 0.03, 0.02);
    studioGroup.add(baseDisc);

    // Desk tabletop tuned to y = 0.714 (top = 0.735, clean clearance above thighs & right below forearms)
    const deskTopGeo = trackGeo(new THREE.BoxGeometry(1.36, 0.042, 0.72));
    const deskTop = new THREE.Mesh(deskTopGeo, woodMat);
    deskTop.position.set(0, 0.714, 0.65);
    studioGroup.add(deskTop);

    // 4 steel desk legs grounded on y = 0
    const legGeo = trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.694, 10));
    const legCoords: Array<[number, number]> = [
      [-0.60, 0.34],
      [0.60, 0.34],
      [-0.60, 0.94],
      [0.60, 0.94],
    ];
    for (const [lx, lz] of legCoords) {
      const leg = new THREE.Mesh(legGeo, frameMat);
      leg.position.set(lx, 0.347, lz);
      studioGroup.add(leg);
    }

    // Mechanical Keyboard centered directly under BasePerson's typing fingertips (x = 0, z = 0.465, top = 0.761)
    const keyboardGroup = new THREE.Group();
    keyboardGroup.position.set(0.0, 0.735, 0.465);

    const kbBodyGeo = trackGeo(new THREE.BoxGeometry(0.41, 0.015, 0.15));
    const kbBody = new THREE.Mesh(kbBodyGeo, frameMat);
    kbBody.position.set(0, 0.0075, 0);
    keyboardGroup.add(kbBody);

    const keyRowGeo = trackGeo(new THREE.BoxGeometry(0.35, 0.011, 0.021));
    const keyRowZ = [-0.044, -0.015, 0.014, 0.043];
    for (let r = 0; r < keyRowZ.length; r++) {
      const row = new THREE.Mesh(keyRowGeo, r === 0 ? modKeyMat : keycapMat);
      row.position.set(0.008, 0.0205, keyRowZ[r]);
      keyboardGroup.add(row);
    }
    const escKeyGeo = trackGeo(new THREE.BoxGeometry(0.024, 0.012, 0.021));
    const escKey = new THREE.Mesh(escKeyGeo, accentMat);
    escKey.position.set(0.172, 0.021, -0.044);
    keyboardGroup.add(escKey);

    const spacebarGeo = trackGeo(new THREE.BoxGeometry(0.155, 0.011, 0.022));
    const spacebar = new THREE.Mesh(spacebarGeo, keycapMat);
    spacebar.position.set(0, 0.0205, -0.044);
    keyboardGroup.add(spacebar);
    studioGroup.add(keyboardGroup);

    // Composite mouse right beside keyboard (flush on desk y = 0.735)
    const mouseGroup = new THREE.Group();
    mouseGroup.position.set(-0.275, 0.735, 0.47);
    const mouseBodyGeo = trackGeo(new THREE.BoxGeometry(0.064, 0.022, 0.104));
    const mouseBody = new THREE.Mesh(mouseBodyGeo, frameMat);
    mouseBody.position.set(0, 0.011, 0);
    mouseGroup.add(mouseBody);
    const scrollWheelGeo = trackGeo(new THREE.CylinderGeometry(0.006, 0.006, 0.014, 10));
    const scrollWheel = new THREE.Mesh(scrollWheelGeo, accentMat);
    scrollWheel.rotation.z = Math.PI / 2;
    scrollWheel.position.set(0, 0.022, 0.028);
    mouseGroup.add(scrollWheel);
    studioGroup.add(mouseGroup);

    // Composite studio mug with handle + dark coffee top flush on desk (y = 0.735)
    const mugGroup = new THREE.Group();
    mugGroup.name = 'easter-mug';
    mugGroup.position.set(0.38, 0.735, 0.49);
    const mugGeo = trackGeo(new THREE.CylinderGeometry(0.038, 0.034, 0.086, 16));
    const mugMesh = new THREE.Mesh(mugGeo, accentMat);
    mugMesh.position.set(0, 0.043, 0);
    mugGroup.add(mugMesh);
    const mugHandleGeo = trackGeo(new THREE.TorusGeometry(0.022, 0.006, 8, 14, Math.PI));
    const mugHandle = new THREE.Mesh(mugHandleGeo, accentMat);
    mugHandle.rotation.z = -Math.PI / 2;
    mugHandle.position.set(0.036, 0.045, 0);
    mugGroup.add(mugHandle);
    const coffeeTopGeo = trackGeo(new THREE.CircleGeometry(0.033, 14));
    const coffeeTop = new THREE.Mesh(coffeeTopGeo, coffeeMat);
    coffeeTop.rotation.x = -Math.PI / 2;
    coffeeTop.position.set(0, 0.0865, 0);
    mugGroup.add(coffeeTop);
    studioGroup.add(mugGroup);

    // Monitor stand grounded flush on desk top (y = 0.735)
    const standBaseGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.016, 0.18));
    const standBase = new THREE.Mesh(standBaseGeo, frameMat);
    standBase.position.set(0, 0.743, 0.80);
    studioGroup.add(standBase);

    const standNeckGeo = trackGeo(new THREE.BoxGeometry(0.055, 0.34, 0.042));
    const standNeck = new THREE.Mesh(standNeckGeo, frameMat);
    standNeck.position.set(0, 0.915, 0.82);
    studioGroup.add(standNeck);

    // Monitor display locked cleanly inside a shared monitorGroup so screen never tilts away from bezel!
    const monitorGroup = new THREE.Group();
    monitorGroup.position.set(0, 1.09, 0.78);
    monitorGroup.rotation.x = 0.07;

    const monitorChassisGeo = trackGeo(new THREE.BoxGeometry(0.84, 0.49, 0.032));
    const monitorChassis = new THREE.Mesh(monitorChassisGeo, frameMat);
    monitorGroup.add(monitorChassis);

    const monitorChinGeo = trackGeo(new THREE.BoxGeometry(0.84, 0.024, 0.038));
    const monitorChin = new THREE.Mesh(monitorChinGeo, frameMat);
    monitorChin.position.set(0, -0.233, -0.003);
    monitorGroup.add(monitorChin);

    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 640;
    screenCanvas.height = 360;
    const screenCtx = screenCanvas.getContext('2d');
    const screenTex = new THREE.CanvasTexture(screenCanvas);
    screenTex.colorSpace = THREE.SRGBColorSpace;
    screenTex.minFilter = THREE.LinearFilter;

    const screenPlaneGeo = trackGeo(new THREE.PlaneGeometry(0.79, 0.435));
    const screenPlaneMat = new THREE.MeshBasicMaterial({ map: screenTex });
    const screenPlane = new THREE.Mesh(screenPlaneGeo, screenPlaneMat);
    // Seated flush inside the front (-Z facing user) of monitorChassis with local rotation.x = 0
    screenPlane.position.set(0, 0.008, -0.0175);
    screenPlane.rotation.y = Math.PI;
    monitorGroup.add(screenPlane);

    studioGroup.add(monitorGroup);
    scene.add(studioGroup);

    // Hidden 3D Raycast Easter Eggs: clicking mug boosts typing cadence; clicking beanie makes BasePerson glance & nod!
    const raycaster = new THREE.Raycaster();
    const clickNdc = new THREE.Vector2();
    let caffeineBoostRemaining = 0;
    let headGlanceRemaining = 0;

    // Pointer hover parallax inside the hero viewport
    const pointerTarget = { x: 0, y: 0 };
    const pointerCur = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      pointerTarget.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerTarget.y = THREE.MathUtils.clamp(ny, -1, 1);
    };
    const onPointerLeave = () => {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    };
    const onPointerDown = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      clickNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      clickNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(clickNdc, camera);
      const mugHits = raycaster.intersectObject(mugGroup, true);
      if (mugHits.length > 0) {
        caffeineBoostRemaining = 3.2;
        return;
      }
      const personHits = raycaster.intersectObject(personGroup, true);
      if (personHits.length > 0) {
        headGlanceRemaining = 2.0;
      }
    };
    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave, { passive: true });
    container.addEventListener('pointerdown', onPointerDown);

    let cancelFrame: () => void = () => {};
    let disposed = false;
    let tSec = 0;
    let lastNow = performance.now();
    let lastDrawScreenAt = -1;
    let viewW = 640;
    let viewH = 420;

    const drawFrame = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      const anim = animRef.current;
      if (caffeineBoostRemaining > 0) caffeineBoostRemaining = Math.max(0, caffeineBoostRemaining - dt);
      if (headGlanceRemaining > 0) headGlanceRemaining = Math.max(0, headGlanceRemaining - dt);
      const tempoBoost = caffeineBoostRemaining > 0 ? 1.85 : 1.0;

      if (anim) {
        tSec += dt * tempoBoost;
      }

      // Sync theme-aware Halftone + Cel Studio Lighting Palette matching page canvas
      const isDark = themeRef.current === 'dark';
      renderer.setClearColor(isDark ? 0x070708 : 0xffffff, 1);

      if (isDark) {
        palette.fogColor.set('#070708');
        palette.fogDensity = 0.052;
        palette.paperColor.set('#f5efe2');
        palette.keyColor.set('#fff3e0');
        palette.fillColor.set('#566c96');
        palette.pointColor.set('#ff6b38');
        palette.pointIntensity =
          (caffeineBoostRemaining > 0 ? 2.45 : 1.8) + Math.sin(tSec * 4.5) * 0.15;
        floorMat.uniforms.uBaseColor.value.set('#14151b');
        floorMat.uniforms.uShadowColor.value.set('#070708');
        woodMat.uniforms.uBaseColor.value.set('#5b5e6b');
        woodMat.uniforms.uShadowColor.value.set('#22242d');
      } else {
        palette.fogColor.set('#ffffff');
        palette.fogDensity = 0.068;
        palette.paperColor.set('#ffffff');
        palette.keyColor.set('#ffffff');
        palette.fillColor.set('#cbd5e1');
        palette.pointColor.set('#ff6e3a');
        palette.pointIntensity = caffeineBoostRemaining > 0 ? 1.05 : 0.42;
        floorMat.uniforms.uBaseColor.value.set('#f8f9fa');
        floorMat.uniforms.uShadowColor.value.set('#e4e6ec');
        woodMat.uniforms.uBaseColor.value.set('#d8dade');
        woodMat.uniforms.uShadowColor.value.set('#a3a7b2');
      }

      for (const hMat of halftoneMaterials) {
        syncHalftoneUniforms(hMat, palette, viewW, viewH, 0.25, 1.0, 8.5, anim ? tSec : 0);
      }
      for (const celMat of Object.values(mats)) {
        syncSmoothCelUniforms(celMat, palette);
      }
      outlineMat.uniforms.uFogColor.value.copy(palette.fogColor);
      outlineMat.uniforms.uFogDensity.value = palette.fogDensity;

      // Evaluate deterministic 54-bone typing pose on BasePerson
      const poseState = evaluateBasePersonPose(tSec, 'typing', { slimmer: 0.25 });
      if (headGlanceRemaining > 0) {
        const glanceEnv = Math.sin((headGlanceRemaining / 2.0) * Math.PI);
        poseState.bones.neck[1] -= glanceEnv * 0.32;
        poseState.bones.head[1] -= glanceEnv * 0.42;
        poseState.bones.head[0] -= glanceEnv * 0.16;
      }
      applyGeometryPose(personRig, poseState);

      // Update live monitor code canvas (~15fps when animating)
      if (screenCtx && (now - lastDrawScreenAt > 65 || !anim)) {
        drawMonitorScreen(
          screenCtx,
          screenCanvas.width,
          screenCanvas.height,
          activeFileRef.current,
          tSec,
        );
        screenTex.needsUpdate = true;
        lastDrawScreenAt = now;
      }

      // Smooth pointer parallax around BasePerson & monitor
      pointerCur.x += (pointerTarget.x - pointerCur.x) * Math.min(1, dt * 6);
      pointerCur.y += (pointerTarget.y - pointerCur.y) * Math.min(1, dt * 6);
      camera.position.set(
        baseCamPos.x + pointerCur.x * 0.16,
        baseCamPos.y - pointerCur.y * 0.08,
        baseCamPos.z,
      );
      camera.lookAt(camTarget);

      renderer.render(scene, camera);
    };

    const resize = (shouldDraw = true) => {
      const rect = container.getBoundingClientRect();
      if (rect.width < 4 || rect.height < 4) return;
      viewW = Math.floor(rect.width);
      viewH = Math.floor(rect.height);
      const aspect = rect.width / rect.height;
      renderer.setSize(viewW, viewH, false);
      camera.aspect = aspect;
      camera.fov = aspect < 1.3 ? 44 : 38;
      camera.updateProjectionMatrix();
      if (shouldDraw) {
        drawFrame();
      }
    };
    resize(false);
    const ro = new ResizeObserver(() => resize(true));
    ro.observe(container);

    const renderTick = () => {
      if (disposed) return;
      drawFrame();
      cancelFrame = scheduleNextPacedFrame(gl, isSoftwareGl, renderTick);
    };

    renderTick();

    return () => {
      disposed = true;
      cancelFrame();
      ro.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      container.removeEventListener('pointerdown', onPointerDown);

      hoodieDecal.dispose();
      screenTex.dispose();
      outlineMat.dispose();
      Object.values(mats).forEach((m) => m.dispose());
      Object.values(personRig.geometries).forEach((g) => g.dispose());
      disposablesGeo.forEach((g) => g.dispose());
      halftoneMaterials.forEach((m) => m.dispose());
      screenPlaneMat.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div className="relative flex flex-col">
      {/* Floating workspace switcher hovering above the 3D scene & halftone floor */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2.5">
        <div className="flex items-center gap-2 rounded-full bg-white/88 dark:bg-[#101012]/90 px-3 py-1 text-xs font-medium text-zinc-700 dark:text-zinc-300 float-pill">
          <span className="font-mono">BasePerson 3D · Typing Rig</span>
        </div>

        <div
          className="flex items-center gap-0.5 rounded-full bg-white/88 dark:bg-[#101012]/90 p-0.5 float-pill"
          role="tablist"
          aria-label="Active workspace file"
        >
          {(['libark', 'characters', 'fetchit'] as const).map((tab) => {
            const active = activeFile === tab;
            return (
              <GlidingTabPill
                key={tab}
                role="tab"
                ariaSelected={active}
                active={active}
                layoutId="desk-code-tab-pill"
                animationsEnabled={animationsEnabled}
                onClick={() => setActiveFile(tab)}
                pillClassName="bg-[#C8370E] dark:bg-[#FF5A26] shadow-xs"
                className={`px-2.5 py-1 font-mono text-[11px] ${
                  active
                    ? 'text-white dark:text-zinc-950 font-semibold'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                {tab}
              </GlidingTabPill>
            );
          })}
        </div>
      </div>

      {/* Real 3D Three.js viewport with alphaBlur edge feathering over halftone */}
      <div
        ref={containerRef}
        aria-label="Interactive 3D illustration of 54-bone BasePerson typing code at a studio desk"
        className="alpha-blur-viewport h-[320px] sm:h-[375px] w-full bg-[#ffffff]/80 dark:bg-[#070708]/80"
      />
    </div>
  );
}
