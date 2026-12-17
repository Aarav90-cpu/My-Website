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
