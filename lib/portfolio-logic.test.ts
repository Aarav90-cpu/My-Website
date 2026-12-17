import test from 'node:test';
import assert from 'node:assert/strict';
import { DEVELOPER_PROFILE, INITIAL_PROJECTS } from './portfolio-data';
import {
  extractGitHubOpenGraphMeta,
  resolveGitHubRepoSlug,
} from './github-og';
import {
  computeClickWaveInfluence,
  computeGitHubStats,
  computeMacOSDockMagnification,
  computeNodeFieldDisplacement,
  computeScrollLightState,
  computeWaveCardBounce,
  deriveThemeAccentTokens,
  filterProjects,
  getViewDirection,
  hsvToHex,
  removeProjectItem,
  stepPortfolioTab,
  upsertProjectItem,
} from './portfolio-logic';
import * as THREE from 'three';
import {
  applyPoseToSkeleton,
  buildBasePersonRig,
} from './repo-characters/basePersonGeometry';
import {
  evaluateBasePersonPose,
  evaluateTypingCodeCursor,
} from './repo-characters/basePersonRig';

test('filterProjects searches subsystems inside unified ARK-OS and removes deleted music/bootloader repos', () => {
  const all = filterProjects(INITIAL_PROJECTS, 'all');
  assert.equal(all.length, 6);
  assert.equal(
    all.some((p) => p.id === 'musicskills' || p.id === 'my-songs' || p.id === 'oneplus7-bootloader'),
    false,
  );
  assert.equal(DEVELOPER_PROFILE.metrics.length, 0);

  const sashMatch = filterProjects(INITIAL_PROJECTS, 'all', 'sash');
  assert.equal(sashMatch.length, 1);
  assert.equal(sashMatch[0].id, 'ark-os-unified');

  const kotlinMatches = filterProjects(INITIAL_PROJECTS, 'all', 'kotlin');
  assert.equal(kotlinMatches.length, 1);
  assert.equal(kotlinMatches[0].id, 'expressive-glass');
});

test('upsertProjectItem and removeProjectItem support live portfolio management', () => {
  const created = upsertProjectItem(INITIAL_PROJECTS, {
    ...INITIAL_PROJECTS[0],
    id: 'custom-test-repo',
    title: 'Custom Test Tool',
  });
  assert.equal(created.length, INITIAL_PROJECTS.length + 1);
  assert.equal(created[0].title, 'Custom Test Tool');

  const updated = upsertProjectItem(created, {
    ...created[0],
    title: 'Renamed Tool',
  });
  assert.equal(updated.length, INITIAL_PROJECTS.length + 1);
  assert.equal(updated[0].title, 'Renamed Tool');

  const removed = removeProjectItem(updated, 'custom-test-repo');
  assert.equal(removed.length, INITIAL_PROJECTS.length);
});

test('computeGitHubStats totals repository distribution accurately', () => {
  const stats = computeGitHubStats(INITIAL_PROJECTS);
  assert.equal(stats.repositoryCount, INITIAL_PROJECTS.length);
  assert.equal(
    stats.byCategory.graphics + stats.byCategory.systems + stats.byCategory.tooling,
    INITIAL_PROJECTS.length,
  );
});

test('getViewDirection and stepPortfolioTab switch cleanly across Home, Projects, and About', () => {
  assert.equal(getViewDirection('home', 'work'), 1);
  assert.equal(getViewDirection('work', 'about'), 1);
  assert.equal(getViewDirection('about', 'home'), -1);

  assert.equal(stepPortfolioTab('home', 1), 'work');
  assert.equal(stepPortfolioTab('work', 1), 'about');
  assert.equal(stepPortfolioTab('about', 1), 'home');
  assert.equal(stepPortfolioTab('home', -1), 'about');
});

test('computeNodeFieldDisplacement leaves distant nodes calm', () => {
  const far = computeNodeFieldDisplacement({
    nodeX: 800,
    nodeY: 800,
    pointerX: 100,
    pointerY: 100,
    pointerActive: true,
    timeSec: 0,
    mode: 'grid',
  });
  assert.equal(far.dx, 0);
  assert.equal(far.dy, 0);
});

test('computeClickWaveInfluence expands along a curved crest and dissipates', () => {
  const mid = computeClickWaveInfluence({
    nodeX: 300,
    nodeY: 100,
    originX: 100,
    originY: 100,
    ageSec: 0.45,
    durationSec: 2.6,
    maxRadius: 560,
    bandWidth: 76,
  });
  assert.ok(mid.intensity > 0.25);
  assert.ok(mid.dx > 0);

  const expired = computeClickWaveInfluence({
    nodeX: 300,
    nodeY: 100,
    originX: 100,
    originY: 100,
    ageSec: 2.7,
    durationSec: 2.6,
  });
  assert.equal(expired.intensity, 0);
  assert.equal(expired.dx, 0);
});

test('computeMacOSDockMagnification swells centered letter and pushes neighbors outward', () => {
  const res = computeMacOSDockMagnification({
    letterCentersX: [100, 120, 140, 160],
    pointerX: 120,
  });
  assert.ok(res[1].scale > res[0].scale);
  assert.ok(res[1].scale > res[2].scale);
  assert.ok(res[0].pushX < 0);
  assert.ok(res[2].pushX > 0);
});

test('computeScrollLightState shifts corner lighting smoothly with scroll', () => {
  const top = computeScrollLightState({ scrollY: 0, maxScroll: 1000 });
  const bot = computeScrollLightState({ scrollY: 1000, maxScroll: 1000 });
  assert.ok(bot.keyXRatio > top.keyXRatio);
  assert.ok(bot.halftoneShiftY > top.halftoneShiftY);
});

test('computeWaveCardBounce delays distant cards longer and produces upward bounce', () => {
  const near = computeWaveCardBounce({
    cardCenterX: 140,
    cardCenterY: 100,
    waveOriginX: 100,
    waveOriginY: 100,
  });
  const far = computeWaveCardBounce({
    cardCenterX: 900,
    cardCenterY: 700,
    waveOriginX: 100,
    waveOriginY: 100,
  });
  assert.ok(far.delayMs > near.delayMs);
  assert.ok(near.peakLiftY < 0);
  assert.ok(near.peakScale > 1);
});

test('resolveGitHubRepoSlug maps orgs and rejects unsafe slugs', () => {
  assert.equal(resolveGitHubRepoSlug('ARK-OS-Swift-and-Linux'), 'ARK-OS-Swift-and-Linux/libark');
  assert.equal(resolveGitHubRepoSlug('Aarav90-cpu/fetchIt'), 'Aarav90-cpu/fetchIt');
  assert.equal(resolveGitHubRepoSlug('../bad/path/extra'), null);
});

test('extractGitHubOpenGraphMeta parses og:image, og:title, and og:description cleanly', () => {
  const sampleHtml = `
    <meta property="og:image" content="https://opengraph.githubassets.com/abc123/Aarav90-cpu/fetchIt" />
    <meta property="og:title" content="GitHub - Aarav90-cpu/fetchIt: Documentation downloader &amp; archiver" />
    <meta content="Downloads docs cleanly - Aarav90-cpu/fetchIt" property="og:description" />
  `;
  const parsed = extractGitHubOpenGraphMeta(sampleHtml, 'Aarav90-cpu/fetchIt');
  assert.equal(parsed.ogImage, 'https://opengraph.githubassets.com/abc123/Aarav90-cpu/fetchIt');
  assert.equal(parsed.ogTitle, 'Aarav90-cpu/fetchIt');
  assert.equal(parsed.ogDescription, 'Downloads docs cleanly');
  assert.equal(parsed.source, 'extracted');
});

test('deriveThemeAccentTokens and hsvToHex generate valid universal light/dark tokens', () => {
  const coral = hsvToHex(14, 88, 92);
  const tokens = deriveThemeAccentTokens(coral);
  assert.match(tokens.lightHex, /^#[0-9A-F]{6}$/);
  assert.match(tokens.darkHex, /^#[0-9A-F]{6}$/);
  assert.match(tokens.lightRgb, /^\d+, \d+, \d+$/);
  assert.match(tokens.darkRgb, /^\d+, \d+, \d+$/);
});

test('evaluateTypingCodeCursor scans lines across code and keeps typing fingertips above keycaps without phasing', () => {
  const early = evaluateTypingCodeCursor(0.15, [12, 0, 20, 32]);
  const later = evaluateTypingCodeCursor(0.95, [12, 0, 20, 32]);
  assert.notEqual(early.scanYaw, later.scanYaw);

  const rig = buildBasePersonRig({ slimmer: 0.25 });
  for (const t of [0.2, 1.1, 2.4]) {
    const pose = evaluateBasePersonPose(t, 'typing', { slimmer: 0.25 });
    applyPoseToSkeleton(rig, pose);
    rig.rootBone.updateMatrixWorld(true);
    for (const boneName of ['indexL3', 'middleL3', 'ringL3', 'indexR3', 'middleR3', 'ringR3']) {
      const b = rig.skeleton.bones.find((x) => x.name === boneName);
      assert.ok(b, `Expected bone ${boneName}`);
      const wp = new THREE.Vector3();
      b.getWorldPosition(wp);
      assert.ok(wp.y >= 0.758 && wp.y <= 0.79, `${boneName} y=${wp.y.toFixed(4)} out of keycap range`);
      assert.ok(wp.z >= 0.42 && wp.z <= 0.51, `${boneName} z=${wp.z.toFixed(4)} out of keyboard Z`);
    }
  }
});
