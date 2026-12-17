'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { ThemeMode } from '@/lib/portfolio-data';
import {
  buildBasePersonRig as buildBasePersonGeometryRig,
  applyPoseToSkeleton as applyGeometryPose,
} from '@/lib/repo-characters/basePersonGeometry';
import {
  evaluateBasePersonPose,
  evaluateTypingCodeCursor,
} from '@/lib/repo-characters/basePersonRig';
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

interface DeskCoder3DProps {
  theme: ThemeMode;
  animationsEnabled: boolean;
  accentColor: string;
}

type CodeFileTab = 'libark' | 'characters' | 'fetchit';
const CODE_TABS_ORDER: CodeFileTab[] = ['libark', 'characters', 'fetchit'];

const CODE_SNIPPETS: Record<
  CodeFileTab,
  { filename: string; lang: string; lines: string[]; lineLengths: number[] }
> = {
  libark: {
    filename: 'libark/posix.swift',
    lang: 'Swift · ARK-OS',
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
    lineLengths: [12, 0, 21, 23, 37, 34, 52, 5, 3, 1],
  },
  characters: {
    filename: 'Characters/BasePerson.tsx',
    lang: 'TSX · Remotion 3D',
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
    lineLengths: [48, 21, 51, 10, 17, 32, 17, 6, 4, 2],
  },
  fetchit: {
    filename: 'fetchIt/crawler.py',
    lang: 'Python · Tooling',
    lines: [
      'def bundle_docs(seed_url: str) -> str:',
      '    pages = crawl_tree(seed_url, max_depth=3)',
      '    md = [to_markdown(p, local_imgs=True) for p in pages]',
      '    return "\\n\\n".join(md)',
      '',
      'if __name__ == "__main__":',
      '    print(bundle_docs("https://docs.ark-os.dev"))',
    ],
    lineLengths: [38, 45, 56, 25, 0, 25, 49],
  },
};

function createWoodGrainTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ece8df';
    ctx.fillRect(0, 0, 512, 256);

    // Subtle brushed ash-wood planks & fine horizontal fiber lines
    for (let y = 0; y < 256; y += 3) {
      const wave = Math.sin(y * 0.11) * 10 + Math.cos(y * 0.27) * 6;
      const shade = Math.round(224 + Math.sin(y * 0.19) * 14);
      ctx.fillStyle = `rgb(${shade}, ${shade - 4}, ${shade - 10})`;
      ctx.fillRect(0, y, 512, 2);
      ctx.strokeStyle = 'rgba(130, 120, 108, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, y + 1);
      ctx.bezierCurveTo(170, y + 1 + wave * 0.15, 340, y + 1 - wave * 0.15, 512, y + 1);
      ctx.stroke();
    }
    // Delicate desk edge chamfer border
    ctx.strokeStyle = 'rgba(60, 58, 56, 0.22)';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 506, 250);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createDeskMatTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#c8ced9';
    ctx.fillRect(0, 0, 512, 256);
    // Subtle micro-weave pattern + stitched perimeter
    ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
    for (let y = 0; y < 256; y += 6) {
      for (let x = (y % 12 === 0 ? 0 : 3); x < 512; x += 6) {
        ctx.fillRect(x, y, 2, 2);
      }
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.setLineDash([7, 5]);
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, 492, 236);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawPhoneScreen(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  accent: string,
) {
  ctx.fillStyle = '#090b10';
  ctx.fillRect(0, 0, w, h);
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, accent);
  g.addColorStop(0.55, '#111624');
  g.addColorStop(1, '#090b10');
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 1;

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('19:42', w * 0.5, 58);

  ctx.fillStyle = accent;
  ctx.fillRect(w * 0.2, 86, w * 0.6, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(w * 0.16, 112, w * 0.68, 34);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(w * 0.16, 156, w * 0.68, 34);
}

function drawMonitorScreen(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tab: CodeFileTab,
  timeSec: number,
  accentColor: string,
) {
  const snippet = CODE_SNIPPETS[tab];
  // Crisp dark IDE backdrop inside the 3D monitor
  ctx.fillStyle = '#090b10';
  ctx.fillRect(0, 0, w, h);

  // Dynamic universal accent ambient corner glow
  const glow = ctx.createLinearGradient(0, 0, w, h);
  glow.addColorStop(0, accentColor);
  glow.addColorStop(0.55, 'rgba(15, 23, 42, 0)');
  glow.addColorStop(1, '#090b10');
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 1;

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

  ctx.fillStyle = accentColor;
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(snippet.lang, w - 20, 28);
  ctx.textAlign = 'left';

  // Synced typewriter character budget matching BasePerson eye/head scan telemetry!
  const telemetry = evaluateTypingCodeCursor(timeSec, snippet.lineLengths);
  let budget = telemetry.activeCharIndex;

  ctx.font = '18px monospace';
  let cursorX = 52;
  let cursorY = 82;

  for (let i = 0; i < snippet.lines.length; i++) {
    const line = snippet.lines[i];
    const y = 82 + i * 27;

    // Active line gutter highlight synced to BasePerson gaze
    if (i === telemetry.lineIdx) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.fillRect(8, y - 19, w - 16, 25);
    }

    ctx.fillStyle = i === telemetry.lineIdx ? accentColor : '#475569';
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

  // Blinking terminal caret tinted with universal theme accent
  if (Math.sin(timeSec * 6.5) > -0.15) {
    ctx.fillStyle = accentColor;
    ctx.fillRect(cursorX, cursorY - 15, 9, 19);
  }

  // Subtle status footer on 3D monitor
  ctx.fillStyle = '#141925';
  ctx.fillRect(0, h - 30, w, 30);
  ctx.fillStyle = accentColor;
  ctx.fillRect(14, h - 19, 8, 8);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '13px monospace';
  ctx.fillText('build: passing · qemu-x86_64 · BasePerson 54-bone rig', 30, h - 10);
}

export default function DeskCoder3D({
  theme,
  animationsEnabled,
  accentColor,
}: DeskCoder3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeFileRef = useRef<CodeFileTab>('libark');
  const themeRef = useRef<ThemeMode>(theme);
  const animRef = useRef<boolean>(animationsEnabled);
  const accentColorRef = useRef<string>(accentColor);

  useEffect(() => {
    if (!animationsEnabled) return;
    let idx = 0;
    const timer = setInterval(() => {
      idx = (idx + 1) % CODE_TABS_ORDER.length;
      activeFileRef.current = CODE_TABS_ORDER[idx];
    }, 6500);
    return () => clearInterval(timer);
  }, [animationsEnabled]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    animRef.current = animationsEnabled;
  }, [animationsEnabled]);

  useEffect(() => {
    accentColorRef.current = accentColor;
  }, [accentColor]);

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

    // Stationary wide-framed 3/4 view showing the ENTIRE desk, 4 legs, chair wheels/armrests, lamp, plant & BasePerson with zero edge clipping
    const camera = new THREE.PerspectiveCamera(39, 1.4, 0.1, 30);
    const baseCamPos = new THREE.Vector3(2.05, 1.56, -0.58);
    const camTarget = new THREE.Vector3(0.0, 0.72, 0.36);
    camera.position.copy(baseCamPos);
    camera.lookAt(camTarget);

    // =====================================================================
    // 1. HALFTONE + CEL STUDIO LIGHTING PALETTE (Synced to Universal Theme)
    // =====================================================================
    const palette: HalftonePalette = {
      paperColor: new THREE.Color('#f5efe2'),
      fogColor: new THREE.Color('#0c0c0e'),
      fogDensity: 0.0,
      lightDir: new THREE.Vector3(-0.55, 0.85, 0.45).normalize(),
      keyColor: new THREE.Color('#f4f8ff'),
      fillColor: new THREE.Color('#5a6f94'),
      pointPos: new THREE.Vector3(-0.22, 1.12, 0.68),
      pointColor: new THREE.Color(accentColorRef.current),
      pointIntensity: 1.75,
    };

    const ambLight = new THREE.AmbientLight('#ffffff', 0.45);
    scene.add(ambLight);

    // =====================================================================
    // 2. REAL 54-BONE BASEPERSON (Smooth Cel + Ink Outline, Green Crewneck)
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
    // 3. PROCEDURAL TEXTURES & HALFTONE WORKSTATION PROPS
    // =====================================================================
    const woodTex = createWoodGrainTexture();
    const matTex = createDeskMatTexture();

    const phoneCanvas = document.createElement('canvas');
    phoneCanvas.width = 160;
    phoneCanvas.height = 280;
    const phoneCtx = phoneCanvas.getContext('2d');
    if (phoneCtx) drawPhoneScreen(phoneCtx, 160, 280, accentColorRef.current);
    const phoneTex = new THREE.CanvasTexture(phoneCanvas);
    phoneTex.colorSpace = THREE.SRGBColorSpace;

    const woodMat = createHalftoneMaterial({
      baseColor: '#686b76',
      shadowColor: '#262830',
      style: 'comicPrint',
      dotPitch: 7.5,
      outlineStrength: 0.78,
      inkContrast: 1.12,
      map: woodTex,
    });
    const deskPadMat = createHalftoneMaterial({
      baseColor: '#262b36',
      shadowColor: '#0f1218',
      style: 'comicPrint',
      dotPitch: 7.0,
      outlineStrength: 0.85,
      inkContrast: 1.12,
      map: matTex,
    });
    const frameMat = createHalftoneMaterial({
      baseColor: '#23262e',
      shadowColor: '#0d0e13',
      style: 'comicPrint',
      dotPitch: 7.5,
      outlineStrength: 0.88,
      inkContrast: 1.14,
    });
    const chairMat = createHalftoneMaterial({
      baseColor: '#2f3442',
      shadowColor: '#12151e',
      style: 'comicPrint',
      dotPitch: 7.5,
      outlineStrength: 0.85,
      inkContrast: 1.12,
    });
    const keycapMat = createHalftoneMaterial({
      baseColor: '#f3f2ee',
      shadowColor: '#9899a3',
      style: 'comicPrint',
      dotPitch: 6.5,
      outlineStrength: 0.75,
      inkContrast: 1.10,
    });
    const modKeyMat = createHalftoneMaterial({
      baseColor: '#353844',
      shadowColor: '#161820',
      style: 'comicPrint',
      dotPitch: 6.5,
      outlineStrength: 0.75,
      inkContrast: 1.10,
    });
    const accentMat = createHalftoneMaterial({
      baseColor: accentColorRef.current,
      shadowColor: '#102242',
      emissive: '#061529',
      style: 'comicPrint',
      dotPitch: 6.5,
      outlineStrength: 0.85,
      inkContrast: 1.12,
    });
    const coffeeMat = createHalftoneMaterial({
      baseColor: '#2a1810',
      shadowColor: '#120a06',
      style: 'comicPrint',
      outlineStrength: 0.4,
    });
    const potMat = createHalftoneMaterial({
      baseColor: '#c96f49',
      shadowColor: '#6d311a',
      style: 'comicPrint',
      dotPitch: 6.8,
      outlineStrength: 0.78,
    });
    const leafMat = createHalftoneMaterial({
      baseColor: '#2ca15b',
      shadowColor: '#104926',
      style: 'comicPrint',
      dotPitch: 6.5,
      outlineStrength: 0.82,
    });

    const halftoneMaterials = [
      woodMat,
      deskPadMat,
      frameMat,
      chairMat,
      keycapMat,
      modKeyMat,
      accentMat,
      coffeeMat,
      potMat,
      leafMat,
    ];

    const disposablesGeo: THREE.BufferGeometry[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      disposablesGeo.push(g);
      return g;
    };

    const studioGroup = new THREE.Group();

    // ----- ERGONOMIC CHAIR (Contoured Cushions, Padded Armrests/Handles, Adjustment Lever & 5-Star Casters grounded on y = 0) -----
    const seatGeo = trackGeo(new THREE.BoxGeometry(0.49, 0.068, 0.46));
    const seatMesh = new THREE.Mesh(seatGeo, chairMat);
    seatMesh.position.set(0, 0.48, 0.04);
    studioGroup.add(seatMesh);

    const seatSideBolsterGeo = trackGeo(new THREE.BoxGeometry(0.055, 0.045, 0.42));
    for (const dir of [-1, 1]) {
      const bolster = new THREE.Mesh(seatSideBolsterGeo, chairMat);
      bolster.position.set(dir * 0.235, 0.505, 0.04);
      bolster.rotation.z = -dir * 0.22;
      studioGroup.add(bolster);
    }

    // Adjustment lever handle under right thigh
    const leverStemGeo = trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 8));
    const leverStem = new THREE.Mesh(leverStemGeo, frameMat);
    leverStem.rotation.z = Math.PI / 2;
    leverStem.position.set(-0.24, 0.435, 0.06);
    studioGroup.add(leverStem);
    const leverPaddleGeo = trackGeo(new THREE.BoxGeometry(0.045, 0.014, 0.04));
    const leverPaddle = new THREE.Mesh(leverPaddleGeo, frameMat);
    leverPaddle.position.set(-0.31, 0.435, 0.06);
    studioGroup.add(leverPaddle);

    // Padded Chair Armrests / Handles flanking seat cleanly (x = ±0.285, arm top y = 0.655)
    const armPostGeo = trackGeo(new THREE.BoxGeometry(0.032, 0.19, 0.042));
    const armPadGeo = trackGeo(new THREE.BoxGeometry(0.068, 0.032, 0.25));
    for (const dir of [-1, 1]) {
      const post = new THREE.Mesh(armPostGeo, frameMat);
      post.position.set(dir * 0.275, 0.565, 0.02);
      studioGroup.add(post);

      const pad = new THREE.Mesh(armPadGeo, chairMat);
      pad.position.set(dir * 0.275, 0.665, 0.05);
      studioGroup.add(pad);
    }

    // Contoured lumbar & upper backrest + subtle accent headrest emblem
    const backrestGeo = trackGeo(new THREE.BoxGeometry(0.43, 0.54, 0.062));
    const backrestMesh = new THREE.Mesh(backrestGeo, chairMat);
    backrestMesh.position.set(0, 0.81, -0.205);
    backrestMesh.rotation.x = -0.10;
    studioGroup.add(backrestMesh);

    const lumbarGeo = trackGeo(new THREE.BoxGeometry(0.36, 0.14, 0.032));
    const lumbar = new THREE.Mesh(lumbarGeo, chairMat);
    lumbar.position.set(0, 0.67, -0.172);
    lumbar.rotation.x = -0.08;
    studioGroup.add(lumbar);

    const headrestAccentGeo = trackGeo(new THREE.BoxGeometry(0.16, 0.028, 0.068));
    const headrestAccent = new THREE.Mesh(headrestAccentGeo, accentMat);
    headrestAccent.position.set(0, 1.055, -0.228);
    headrestAccent.rotation.x = -0.10;
    studioGroup.add(headrestAccent);

    const spineStemGeo = trackGeo(new THREE.BoxGeometry(0.075, 0.29, 0.052));
    const spineStem = new THREE.Mesh(spineStemGeo, frameMat);
    spineStem.position.set(0, 0.545, -0.175);
    studioGroup.add(spineStem);

    const gasLiftGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.036, 0.36, 12));
    const gasLift = new THREE.Mesh(gasLiftGeo, frameMat);
    gasLift.position.set(0, 0.27, 0.02);
    studioGroup.add(gasLift);

    // 5-Star Chair Wheel Base + Caster Wheels resting flush on floor y = 0.000
    const hubGeo = trackGeo(new THREE.CylinderGeometry(0.052, 0.058, 0.045, 14));
    const hub = new THREE.Mesh(hubGeo, frameMat);
    hub.position.set(0, 0.085, 0.02);
    studioGroup.add(hub);

    const spokeGeo = trackGeo(new THREE.BoxGeometry(0.032, 0.024, 0.24));
    const casterGeo = trackGeo(new THREE.CylinderGeometry(0.026, 0.026, 0.026, 12));
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2 + 0.3;
      const spoke = new THREE.Mesh(spokeGeo, frameMat);
      spoke.position.set(Math.sin(ang) * 0.13, 0.068, 0.02 + Math.cos(ang) * 0.13);
      spoke.rotation.y = ang;
      spoke.rotation.x = 0.11;
      studioGroup.add(spoke);

      const caster = new THREE.Mesh(casterGeo, frameMat);
      caster.rotation.z = Math.PI / 2;
      caster.rotation.y = ang;
      caster.position.set(Math.sin(ang) * 0.245, 0.026, 0.02 + Math.cos(ang) * 0.245);
      studioGroup.add(caster);
    }

    // ----- FULL DESK WITH WOOD GRAIN TEXTURE, STITCHED DESK MAT & STEEL LEGS -----
    const deskTopGeo = trackGeo(new THREE.BoxGeometry(1.44, 0.044, 0.76));
    const deskTop = new THREE.Mesh(deskTopGeo, woodMat);
    deskTop.position.set(0, 0.713, 0.66);
    studioGroup.add(deskTop);

    const deskPadGeo = trackGeo(new THREE.BoxGeometry(0.84, 0.004, 0.38));
    const deskPad = new THREE.Mesh(deskPadGeo, deskPadMat);
    deskPad.position.set(-0.04, 0.737, 0.495);
    studioGroup.add(deskPad);

    // 4 steel desk legs + rear structural cross-rail grounded cleanly on y = 0
    const legGeo = trackGeo(new THREE.CylinderGeometry(0.023, 0.023, 0.692, 10));
    const legCoords: Array<[number, number]> = [
      [-0.64, 0.34],
      [0.64, 0.34],
      [-0.64, 0.96],
      [0.64, 0.96],
    ];
    for (const [lx, lz] of legCoords) {
      const leg = new THREE.Mesh(legGeo, frameMat);
      leg.position.set(lx, 0.346, lz);
      studioGroup.add(leg);
    }
    const rearRailGeo = trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 1.28, 10));
    const rearRail = new THREE.Mesh(rearRailGeo, frameMat);
    rearRail.rotation.z = Math.PI / 2;
    rearRail.position.set(0, 0.22, 0.96);
    studioGroup.add(rearRail);

    // ----- MECHANICAL KEYBOARD (Top at y = 0.761 directly beneath fingertips!) -----
    const keyboardGroup = new THREE.Group();
    keyboardGroup.position.set(0.0, 0.739, 0.465);

    const kbBodyGeo = trackGeo(new THREE.BoxGeometry(0.42, 0.015, 0.155));
    const kbBody = new THREE.Mesh(kbBodyGeo, frameMat);
    kbBody.position.set(0, 0.0075, 0);
    keyboardGroup.add(kbBody);

    const keyRowGeo = trackGeo(new THREE.BoxGeometry(0.365, 0.011, 0.021));
    const keyRowZ = [-0.045, -0.015, 0.015, 0.045];
    for (let r = 0; r < keyRowZ.length; r++) {
      const row = new THREE.Mesh(keyRowGeo, r === 0 ? modKeyMat : keycapMat);
      row.position.set(0.008, 0.0205, keyRowZ[r]);
      keyboardGroup.add(row);
    }
    const escKeyGeo = trackGeo(new THREE.BoxGeometry(0.024, 0.012, 0.021));
    const escKey = new THREE.Mesh(escKeyGeo, accentMat);
    escKey.position.set(0.178, 0.021, -0.045);
    keyboardGroup.add(escKey);

    const spacebarGeo = trackGeo(new THREE.BoxGeometry(0.16, 0.011, 0.022));
    const spacebar = new THREE.Mesh(spacebarGeo, keycapMat);
    spacebar.position.set(0, 0.0205, -0.045);
    keyboardGroup.add(spacebar);
    studioGroup.add(keyboardGroup);

    // Curved USB-C Keyboard Cable running cleanly back toward monitor base
    const kbCableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.04, 0.746, 0.545),
      new THREE.Vector3(0.06, 0.743, 0.64),
      new THREE.Vector3(0.02, 0.742, 0.76),
    ]);
    const kbCable = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(kbCableCurve, 14, 0.0042, 8, false)), frameMat);
    studioGroup.add(kbCable);

    // ----- SCULPTED MOUSE & CABLE -----
    const mouseGroup = new THREE.Group();
    mouseGroup.position.set(-0.295, 0.739, 0.47);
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

    const mouseCableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.295, 0.744, 0.525),
      new THREE.Vector3(-0.26, 0.742, 0.64),
      new THREE.Vector3(-0.12, 0.742, 0.78),
    ]);
    const mouseCable = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(mouseCableCurve, 14, 0.0036, 8, false)),
      frameMat,
    );
    studioGroup.add(mouseCable);

    // ----- SMARTPHONE ON DESK BESIDE MOUSE -----
    const phoneGroup = new THREE.Group();
    phoneGroup.position.set(-0.44, 0.741, 0.475);
    phoneGroup.rotation.y = 0.22;
    const phoneCaseGeo = trackGeo(new THREE.BoxGeometry(0.072, 0.009, 0.142));
    const phoneCase = new THREE.Mesh(phoneCaseGeo, frameMat);
    phoneCase.position.set(0, 0.0045, 0);
    phoneGroup.add(phoneCase);
    const phoneScreenGeo = trackGeo(new THREE.PlaneGeometry(0.063, 0.130));
    const phoneScreenMat = new THREE.MeshBasicMaterial({ map: phoneTex });
    const phoneScreen = new THREE.Mesh(phoneScreenGeo, phoneScreenMat);
    phoneScreen.rotation.x = -Math.PI / 2;
    phoneScreen.rotation.z = Math.PI;
    phoneScreen.position.set(0, 0.0096, 0);
    phoneGroup.add(phoneScreen);
    studioGroup.add(phoneGroup);

    // ----- STUDIO COFFEE MUG (Synced to Universal Theme Color!) -----
    const mugGroup = new THREE.Group();
    mugGroup.name = 'easter-mug';
    mugGroup.position.set(0.45, 0.735, 0.46);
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

    // ----- CORNER POTTED SUCCULENT PLANT (Back-Left Corner +0.56, 0.735, 0.80) -----
    const plantGroup = new THREE.Group();
    plantGroup.position.set(0.56, 0.735, 0.80);
    const potGeo = trackGeo(new THREE.CylinderGeometry(0.068, 0.052, 0.115, 16));
    const potMesh = new THREE.Mesh(potGeo, potMat);
    potMesh.position.set(0, 0.0575, 0);
    plantGroup.add(potMesh);
    const soilGeo = trackGeo(new THREE.CircleGeometry(0.062, 14));
    const soilMesh = new THREE.Mesh(soilGeo, coffeeMat);
    soilMesh.rotation.x = -Math.PI / 2;
    soilMesh.position.set(0, 0.114, 0);
    plantGroup.add(soilMesh);
    const leafGeo = trackGeo(new THREE.ConeGeometry(0.026, 0.115, 8));
    for (let li = 0; li < 6; li++) {
      const a = (li / 6) * Math.PI * 2 + 0.2;
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.position.set(Math.cos(a) * 0.032, 0.145, Math.sin(a) * 0.032);
      leaf.rotation.z = -Math.cos(a) * 0.56;
      leaf.rotation.x = Math.sin(a) * 0.56;
      plantGroup.add(leaf);
    }
    const centerLeaf = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.022, 0.125, 8)), leafMat);
    centerLeaf.position.set(0, 0.165, 0);
    plantGroup.add(centerLeaf);
    studioGroup.add(plantGroup);

    // ----- ARTICULATED DESK LAMP (Back-Right Corner -0.56, 0.735, 0.84) -----
    const lampGroup = new THREE.Group();
    lampGroup.position.set(-0.56, 0.735, 0.84);
    const lampBase = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.065, 0.072, 0.02, 16)),
      frameMat,
    );
    lampBase.position.set(0, 0.01, 0);
    lampGroup.add(lampBase);

    const lampLowerArm = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.011, 0.013, 0.28, 10)),
      frameMat,
    );
    lampLowerArm.position.set(0.02, 0.145, -0.02);
    lampLowerArm.rotation.z = -0.18;
    lampLowerArm.rotation.x = -0.15;
    lampGroup.add(lampLowerArm);

    const lampUpperArm = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.010, 0.011, 0.25, 10)),
      frameMat,
    );
    lampUpperArm.position.set(0.11, 0.33, -0.10);
    lampUpperArm.rotation.z = -0.78;
    lampUpperArm.rotation.x = -0.45;
    lampGroup.add(lampUpperArm);

    const lampShade = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.065, 0.105, 16, 1, false)),
      frameMat,
    );
    lampShade.position.set(0.20, 0.365, -0.18);
    lampShade.rotation.z = -0.48;
    lampShade.rotation.x = -0.35;
    lampGroup.add(lampShade);

    const lampGlowDisc = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.048, 0.052, 0.012, 14)),
      accentMat,
    );
    lampGlowDisc.position.set(0.182, 0.328, -0.165);
    lampGlowDisc.rotation.z = -0.48;
    lampGlowDisc.rotation.x = -0.35;
    lampGroup.add(lampGlowDisc);
    studioGroup.add(lampGroup);

    // ----- MONITOR STAND, CHASSIS & FLUSH DISPLAY + REAR POWER CABLE -----
    const standBaseGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.016, 0.18));
    const standBase = new THREE.Mesh(standBaseGeo, frameMat);
    standBase.position.set(0, 0.743, 0.82);
    studioGroup.add(standBase);

    const standNeckGeo = trackGeo(new THREE.BoxGeometry(0.055, 0.34, 0.042));
    const standNeck = new THREE.Mesh(standNeckGeo, frameMat);
    standNeck.position.set(0, 0.915, 0.84);
    studioGroup.add(standNeck);

    const dpCableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.04, 1.02, 0.83),
      new THREE.Vector3(-0.03, 0.84, 0.91),
      new THREE.Vector3(-0.06, 0.72, 0.97),
      new THREE.Vector3(-0.08, 0.45, 0.98),
    ]);
    const dpCable = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(dpCableCurve, 16, 0.0048, 8, false)),
      frameMat,
    );
    studioGroup.add(dpCable);

    const monitorGroup = new THREE.Group();
    monitorGroup.position.set(0, 1.09, 0.80);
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
    screenPlane.position.set(0, 0.008, -0.0175);
    screenPlane.rotation.y = Math.PI;
    monitorGroup.add(screenPlane);

    studioGroup.add(monitorGroup);
    scene.add(studioGroup);

    // Hidden 3D Raycast Easter Eggs (Mug caffeine burst & Beanie glance — zero camera flyover)
    const raycaster = new THREE.Raycaster();
    const clickNdc = new THREE.Vector2();
    let caffeineBoostRemaining = 0;
    let headGlanceRemaining = 0;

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
    container.addEventListener('pointerdown', onPointerDown);

    let cancelFrame: () => void = () => {};
    let disposed = false;
    let tSec = 0;
    let lastNow = performance.now();
    let lastDrawScreenAt = -1;
    let lastAccentDrawn = accentColorRef.current;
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

      const activeAccent = accentColorRef.current;
      const isDark = themeRef.current === 'dark';
      renderer.setClearColor(0x000000, 0);

      // Keep stationary camera locked at baseCamPos
      camera.position.copy(baseCamPos);
      camera.lookAt(camTarget);

      // Sync accent material & desk lighting to picked universal color
      accentMat.uniforms.uBaseColor.value.set(activeAccent);
      palette.pointColor.set(activeAccent);

      if (isDark) {
        palette.fogColor.set('#07080B');
        palette.fogDensity = 0.0;
        palette.paperColor.set('#f5f7fc');
        palette.keyColor.set('#f4f8ff');
        palette.fillColor.set('#647da8');
        palette.pointIntensity =
          (caffeineBoostRemaining > 0 ? 2.45 : 1.85) + Math.sin(tSec * 4.5) * 0.15;
        woodMat.uniforms.uBaseColor.value.set('#686d7e');
        woodMat.uniforms.uShadowColor.value.set('#1f232e');
        chairMat.uniforms.uBaseColor.value.set('#353947');
        chairMat.uniforms.uShadowColor.value.set('#13161f');
      } else {
        palette.fogColor.set('#fbfbf9');
        palette.fogDensity = 0.0;
        palette.paperColor.set('#ffffff');
        palette.keyColor.set('#ffffff');
        palette.fillColor.set('#cbd5e1');
        palette.pointIntensity = caffeineBoostRemaining > 0 ? 1.1 : 0.52;
        woodMat.uniforms.uBaseColor.value.set('#dbd9d2');
        woodMat.uniforms.uShadowColor.value.set('#969ba8');
        chairMat.uniforms.uBaseColor.value.set('#3b404e');
        chairMat.uniforms.uShadowColor.value.set('#161822');
      }

      if (activeAccent !== lastAccentDrawn && phoneCtx) {
        drawPhoneScreen(phoneCtx, 160, 280, activeAccent);
        phoneTex.needsUpdate = true;
        lastAccentDrawn = activeAccent;
      }

      for (const hMat of halftoneMaterials) {
        syncHalftoneUniforms(hMat, palette, viewW, viewH, 0.25, 1.0, 8.5, anim ? tSec : 0);
      }
      for (const celMat of Object.values(mats)) {
        syncSmoothCelUniforms(celMat, palette);
      }
      outlineMat.uniforms.uFogColor.value.copy(palette.fogColor);
      outlineMat.uniforms.uFogDensity.value = palette.fogDensity;

      // Evaluate deterministic 54-bone typing pose synced to live monitor code cursor
      const poseState = evaluateBasePersonPose(tSec, 'typing', { slimmer: 0.25 });
      if (headGlanceRemaining > 0) {
        const glanceEnv = Math.sin((headGlanceRemaining / 2.0) * Math.PI);
        poseState.bones.neck[1] -= glanceEnv * 0.32;
        poseState.bones.head[1] -= glanceEnv * 0.42;
        poseState.bones.head[0] -= glanceEnv * 0.16;
      }
      applyGeometryPose(personRig, poseState);

      // Update live monitor code canvas (~15fps or immediate theme color change)
      if (screenCtx && (now - lastDrawScreenAt > 65 || !anim || activeAccent !== lastAccentDrawn)) {
        drawMonitorScreen(
          screenCtx,
          screenCanvas.width,
          screenCanvas.height,
          activeFileRef.current,
          tSec,
          activeAccent,
        );
        screenTex.needsUpdate = true;
        lastDrawScreenAt = now;
      }

      renderer.render(scene, camera);
    };

    const resize = (shouldDraw = true) => {
      const rect = container.getBoundingClientRect();
      if (rect.width < 4 || rect.height < 4) return;
      viewW = Math.floor(rect.width);
      viewH = Math.floor(rect.height);
      const targetDpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(targetDpr);
      const aspect = rect.width / rect.height;
      renderer.setSize(viewW, viewH, false);
      camera.aspect = aspect;
      // Wider responsive FOV ensures full desk width + chair casters + lamp never clip on narrower splits
      camera.fov = aspect < 1.25 ? 45 : aspect < 1.45 ? 40 : 37;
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
      container.removeEventListener('pointerdown', onPointerDown);

      hoodieDecal.dispose();
      woodTex.dispose();
      matTex.dispose();
      phoneTex.dispose();
      screenTex.dispose();
      outlineMat.dispose();
      Object.values(mats).forEach((m) => m.dispose());
      Object.values(personRig.geometries).forEach((g) => g.dispose());
      disposablesGeo.forEach((g) => g.dispose());
      halftoneMaterials.forEach((m) => m.dispose());
      screenPlaneMat.dispose();
      phoneScreenMat.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div className="relative flex flex-col">
      {/* Transparent 3D Comic Cel & Halftone viewport letting background waves & cursor dots flow behind BasePerson */}
      <div
        ref={containerRef}
        aria-label="Interactive 3D illustration of 54-bone BasePerson typing code at a studio workstation"
        className="h-[clamp(340px,56vh,620px)] w-full bg-transparent"
      />
    </div>
  );
}
