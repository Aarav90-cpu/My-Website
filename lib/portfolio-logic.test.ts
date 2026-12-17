import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_PROJECTS } from './portfolio-data';
import {
  extractGitHubOpenGraphMeta,
  resolveGitHubRepoSlug,
} from './github-og';
import {
  computeClickWaveInfluence,
  computeGitHubStats,
  computeNodeFieldDisplacement,
  filterProjects,
  getViewDirection,
  removeProjectItem,
  upsertProjectItem,
} from './portfolio-logic';

test('filterProjects searches subsystems inside unified ARK-OS and personal repos', () => {
  const all = filterProjects(INITIAL_PROJECTS, 'all');
  assert.equal(all.length, INITIAL_PROJECTS.length);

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

test('getViewDirection returns directional polarity across Home, Projects, and About', () => {
  assert.equal(getViewDirection('home', 'work'), 1);
  assert.equal(getViewDirection('work', 'about'), 1);
  assert.equal(getViewDirection('about', 'home'), -1);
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
