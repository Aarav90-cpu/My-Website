import type {
  CreativeRelease,
  FieldMode,
  PortfolioView,
  ProjectCategory,
  ProjectItem,
} from './portfolio-data';

export interface GitHubSummaryStats {
  totalStars: number;
  totalForks: number;
  repositoryCount: number;
  byCategory: Record<Exclude<ProjectCategory, 'all'>, number>;
}

export interface NodeFieldDisplacement {
  dx: number;
  dy: number;
  intensity: number;
}

export const VIEW_ORDER: PortfolioView[] = ['home', 'work', 'about'];

export function getViewDirection(from: PortfolioView, to: PortfolioView): number {
  const fromIdx = VIEW_ORDER.indexOf(from);
  const toIdx = VIEW_ORDER.indexOf(to);
  if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return 1;
  return toIdx > fromIdx ? 1 : -1;
}

export function stepPortfolioTab(current: PortfolioView, step: -1 | 1): PortfolioView {
  const idx = VIEW_ORDER.indexOf(current);
  if (idx === -1) return 'home';
  const nextIdx = (idx + step + VIEW_ORDER.length) % VIEW_ORDER.length;
  return VIEW_ORDER[nextIdx];
}

export function filterProjects(
  projects: ProjectItem[],
  category: ProjectCategory,
  query = '',
): ProjectItem[] {
  const normalizedQuery = query.trim().toLowerCase();
  return projects.filter((project) => {
    const matchesCategory = category === 'all' || project.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    const subsystemText = project.subsystems
      ? project.subsystems.map((s) => `${s.name} ${s.summary}`).join(' ')
      : '';
    const haystack = [
      project.title,
      project.repo,
      project.tagline,
      project.language,
      project.status,
      ...project.stack,
      subsystemText,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

export function computeGitHubStats(projects: ProjectItem[]): GitHubSummaryStats {
  const byCategory: Record<Exclude<ProjectCategory, 'all'>, number> = {
    graphics: 0,
    systems: 0,
    tooling: 0,
  };

  let totalStars = 0;
  let totalForks = 0;

  for (const project of projects) {
    totalStars += project.stars;
    totalForks += project.forks;
    byCategory[project.category] += 1;
  }

  return {
    totalStars,
    totalForks,
    repositoryCount: projects.length,
    byCategory,
  };
}

export function upsertProjectItem(
  list: ProjectItem[],
  item: ProjectItem,
): ProjectItem[] {
  const idx = list.findIndex((p) => p.id === item.id);
  if (idx === -1) return [item, ...list];
  const next = [...list];
  next[idx] = item;
  return next;
}

export function removeProjectItem(list: ProjectItem[], id: string): ProjectItem[] {
  return list.filter((p) => p.id !== id);
}

export function upsertCreativeRelease(
  list: CreativeRelease[],
  item: CreativeRelease,
): CreativeRelease[] {
  const idx = list.findIndex((r) => r.id === item.id);
  if (idx === -1) return [item, ...list];
  const next = [...list];
  next[idx] = item;
  return next;
}

export function removeCreativeRelease(
  list: CreativeRelease[],
  id: string,
): CreativeRelease[] {
  return list.filter((r) => r.id !== id);
}

/**
 * Smooth 2D vector-field displacement and accent intensity for the subtle background lattice.
 */
export function computeNodeFieldDisplacement(params: {
  nodeX: number;
  nodeY: number;
  pointerX: number;
  pointerY: number;
  pointerActive: boolean;
  timeSec: number;
  mode: FieldMode;
  radius?: number;
  maxPush?: number;
}): NodeFieldDisplacement {
  const {
    nodeX,
    nodeY,
    pointerX,
    pointerY,
    pointerActive,
    timeSec,
    mode,
    radius = 220,
    maxPush = 22,
  } = params;

  let dx = 0;
  let dy = 0;
  let intensity = 0;

  if (mode === 'harmonic') {
    const wave = Math.sin(nodeX * 0.012 + timeSec * 1.4) * Math.cos(nodeY * 0.012 - timeSec);
    dx += wave * 5.5;
    dy += Math.cos(nodeX * 0.01 - timeSec * 1.1) * 5.5;
    intensity += Math.abs(wave) * 0.35;
  } else if (mode === 'flow') {
    const angle = Math.sin(nodeX * 0.006 + timeSec * 0.6) + Math.cos(nodeY * 0.006 + timeSec * 0.5);
    dx += Math.cos(angle) * 4.5;
    dy += Math.sin(angle) * 4.5;
  }

  if (pointerActive) {
    const vx = nodeX - pointerX;
    const vy = nodeY - pointerY;
    const distSq = vx * vx + vy * vy;
    const rSq = radius * radius;
    if (distSq > 0.0001 && distSq < rSq) {
      const dist = Math.sqrt(distSq);
      const falloff = 1 - dist / radius;
      const smooth = falloff * falloff * (3 - 2 * falloff);
      const push = smooth * maxPush;
      dx += (vx / dist) * push;
      dy += (vy / dist) * push;
      intensity = Math.min(1, intensity + smooth * 0.9);
    }
  }

  return { dx, dy, intensity };
}

/**
 * Computes curved dotted wave displacement and orange luminance for a click ripple
 * so halftone dots rise and glow in an expanding curved wave band that slowly dissipates.
 */
export function computeClickWaveInfluence(params: {
  nodeX: number;
  nodeY: number;
  originX: number;
  originY: number;
  ageSec: number;
  durationSec?: number;
  maxRadius?: number;
  bandWidth?: number;
}): NodeFieldDisplacement {
  const {
    nodeX,
    nodeY,
    originX,
    originY,
    ageSec,
    durationSec = 2.6,
    maxRadius = 560,
    bandWidth = 76,
  } = params;

  if (ageSec < 0 || ageSec >= durationSec || durationSec <= 0) {
    return { dx: 0, dy: 0, intensity: 0 };
  }

  const progress = ageSec / durationSec;
  const front = (1 - Math.pow(1 - progress, 2.4)) * maxRadius;
  const vx = nodeX - originX;
  const vy = nodeY - originY;
  const dist = Math.hypot(vx, vy);
  const delta = dist - front;

  const crest = Math.exp(-(delta * delta) / (2 * bandWidth * bandWidth));
  if (crest < 0.015) {
    return { dx: 0, dy: 0, intensity: 0 };
  }

  const attack = Math.min(1, ageSec / 0.14);
  const dissipate = Math.pow(1 - progress, 1.45);
  const intensity = Math.min(1, crest * attack * dissipate);

  if (dist < 0.001) {
    return { dx: 0, dy: 0, intensity };
  }

  const push = intensity * 15;
  return {
    dx: (vx / dist) * push,
    dy: (vy / dist) * push,
    intensity,
  };
}

export interface DockLetterTransform {
  scale: number;
  liftY: number;
  pushX: number;
  intensity: number;
}

/**
 * macOS Dock Gaussian/Cosine magnification across word glyphs:
 * smoothly enlarges letters near the pointer while gently pushing neighbors outward.
 */
export function computeMacOSDockMagnification(params: {
  letterCentersX: number[];
  pointerX: number | null;
  sigma?: number;
  maxScaleBonus?: number;
  maxLiftPx?: number;
  maxOutwardPushPx?: number;
}): DockLetterTransform[] {
  const {
    letterCentersX,
    pointerX,
    sigma = 46,
    maxScaleBonus = 0.34,
    maxLiftPx = 7.5,
    maxOutwardPushPx = 5.5,
  } = params;

  if (pointerX === null || letterCentersX.length === 0) {
    return letterCentersX.map(() => ({
      scale: 1,
      liftY: 0,
      pushX: 0,
      intensity: 0,
    }));
  }

  return letterCentersX.map((cx) => {
    const delta = cx - pointerX;
    const dist = Math.abs(delta);
    const bell = Math.exp(-(dist * dist) / (2 * sigma * sigma));
    const pushFactor =
      dist < 1 ? 0 : Math.sign(delta) * Math.sin(Math.min(1, dist / (sigma * 1.6)) * Math.PI);

    return {
      scale: 1 + bell * maxScaleBonus,
      liftY: -bell * maxLiftPx,
      pushX: pushFactor * maxOutwardPushPx,
      intensity: bell,
    };
  });
}

export interface ScrollLightState {
  progress: number;
  keyXRatio: number;
  keyYRatio: number;
  halftoneShiftX: number;
  halftoneShiftY: number;
}

/**
 * Computes top-left corner studio lighting coordinates and reactive UI halftone offsets
 * from page scroll progress.
 */
export function computeScrollLightState(params: {
  scrollY: number;
  maxScroll: number;
}): ScrollLightState {
  const progress =
    params.maxScroll > 0 ? Math.max(0, Math.min(1, params.scrollY / params.maxScroll)) : 0;

  return {
    progress,
    keyXRatio: 0.08 + progress * 0.14,
    keyYRatio: 0.05 + progress * 0.12,
    halftoneShiftX: Math.round(progress * 18 * 10) / 10,
    halftoneShiftY: Math.round(progress * 26 * 10) / 10,
  };
}

export interface WaveCardBounce {
  delayMs: number;
  peakLiftY: number;
  peakScale: number;
  intensity: number;
}

/**
 * Computes staggered physical ripple timing and amplitude when an expanding
 * halftone/theme wave passes across a UI element.
 */
export function computeWaveCardBounce(params: {
  cardCenterX: number;
  cardCenterY: number;
  waveOriginX: number;
  waveOriginY: number;
  waveSpeedPxPerSec?: number;
  strength?: number;
}): WaveCardBounce {
  const {
    cardCenterX,
    cardCenterY,
    waveOriginX,
    waveOriginY,
    waveSpeedPxPerSec = 1050,
    strength = 1,
  } = params;

  const dist = Math.hypot(cardCenterX - waveOriginX, cardCenterY - waveOriginY);
  const falloff = Math.max(0.28, 1 - dist / 1800);
  const delayMs = Math.round((dist / waveSpeedPxPerSec) * 1000);
  const amplitude = Math.min(1, falloff * Math.max(0.4, strength));

  return {
    delayMs,
    peakLiftY: Number((-9.5 * amplitude).toFixed(2)),
    peakScale: Number((1 + 0.018 * amplitude).toFixed(4)),
    intensity: Number(amplitude.toFixed(3)),
  };
}

export interface ThemeAccentTokens {
  sourceHex: string;
  lightHex: string;
  lightHoverHex: string;
  lightInkHex: string;
  lightRgb: string;
  darkHex: string;
  darkHoverHex: string;
  darkInkHex: string;
  darkRgb: string;
}

export function normalizeHexColor(input: string, fallback = '#0062D1'): string {
  const clean = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    const r = clean[0] + clean[0];
    const g = clean[1] + clean[1];
    const b = clean[2] + clean[2];
    return `#${r}${g}${b}`.toUpperCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return `#${clean}`.toUpperCase();
  }
  return fallback;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const norm = normalizeHexColor(hex);
  const n = parseInt(norm.slice(1), 16);
  return {
    r: (n >> 16) & 255,
    g: (n >> 8) & 255,
    b: n & 255,
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clampByte = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clampByte(r), clampByte(g), clampByte(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function hsvToHex(hDeg: number, sPct: number, vPct: number): string {
  const h = ((hDeg % 360) + 360) % 360;
  const s = Math.max(0, Math.min(100, sPct)) / 100;
  const v = Math.max(0, Math.min(100, vPct)) / 100;
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;

  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) {
    r = c;
    g = x;
  } else if (h < 120) {
    r = x;
    g = c;
  } else if (h < 180) {
    g = c;
    b = x;
  } else if (h < 240) {
    g = x;
    b = c;
  } else if (h < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }

  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

export function hexToHsv(hex: string): { h: number; s: number; v: number } {
  const { r: r255, g: g255, b: b255 } = hexToRgb(hex);
  const r = r255 / 255;
  const g = g255 / 255;
  const b = b255 / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;

  let h = 0;
  if (d > 1e-6) {
    if (max === r) h = 60 * (((g - b) / d) % 6);
    else if (max === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
  }
  if (h < 0) h += 360;

  const s = max === 0 ? 0 : (d / max) * 100;
  const v = max * 100;
  return {
    h: Math.round(h),
    s: Math.round(s),
    v: Math.round(v),
  };
}

function relativeLuminance(r: number, g: number, b: number): number {
  const linear = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

/**
 * Derives readable Light & Dark accent colors, hover shades, and contrasting text inks
 * from any universal color chosen in the scratch-built color picker.
 */
export function deriveThemeAccentTokens(hexInput: string): ThemeAccentTokens {
  const sourceHex = normalizeHexColor(hexInput);
  const hsv = hexToHsv(sourceHex);

  // Light mode: rich ink saturation, deep enough value to stand sharp on paper
  const lightV = Math.max(38, Math.min(72, hsv.v));
  const lightS = Math.max(45, hsv.s);
  const lightHex = hsvToHex(hsv.h, lightS, lightV);
  const lightHoverHex = hsvToHex(hsv.h, lightS, Math.max(26, lightV - 11));
  const lRgb = hexToRgb(lightHex);
  const lightInkHex = relativeLuminance(lRgb.r, lRgb.g, lRgb.b) > 0.44 ? '#09090B' : '#FFFFFF';

  // Dark mode: vibrant luminous accent popping cleanly off dark surfaces
  const darkV = Math.max(78, hsv.v);
  const darkS = Math.max(38, Math.min(92, hsv.s));
  const darkHex = hsvToHex(hsv.h, darkS, darkV);
  const darkHoverHex = hsvToHex(hsv.h, Math.max(24, darkS - 12), Math.min(100, darkV + 8));
  const dRgb = hexToRgb(darkHex);
  const darkInkHex = relativeLuminance(dRgb.r, dRgb.g, dRgb.b) > 0.36 ? '#07080B' : '#FFFFFF';

  return {
    sourceHex,
    lightHex,
    lightHoverHex,
    lightInkHex,
    lightRgb: `${lRgb.r}, ${lRgb.g}, ${lRgb.b}`,
    darkHex,
    darkHoverHex,
    darkInkHex,
    darkRgb: `${dRgb.r}, ${dRgb.g}, ${dRgb.b}`,
  };
}
