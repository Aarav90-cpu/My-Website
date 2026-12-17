export type PortfolioView = 'home' | 'work' | 'about';
export type ThemeMode = 'light' | 'dark';
export type FieldMode = 'flow' | 'grid' | 'harmonic';
export type ProjectCategory = 'all' | 'graphics' | 'systems' | 'tooling';
export type ProjectStatus =
  | 'Active'
  | 'Active / Alpha'
  | 'In Development'
  | 'Archived'
  | 'Profile Repository';

export type RemotionAnimPreset =
  | 'ark-os'
  | 'characters'
  | 'aphysics'
  | 'aworld'
  | 'musicskills'
  | 'fetchit'
  | 'expressive'
  | 'bootloader'
  | 'profile'
  | 'songs';

export interface ArkSubsystem {
  name: string;
  summary: string;
}

export interface CategoryMeta {
  id: Exclude<ProjectCategory, 'all'>;
  label: string;
  shortLabel: string;
  lightHex: string;
  darkHex: string;
  textClass: string;
  dotClass: string;
  bgSoftClass: string;
  borderClass: string;
}

export const ACCENT_COLOR = {
  name: 'Signal Vermilion',
  rationale: 'Creative craft & systems-level velocity against stark monochrome',
  lightHex: '#C8370E',
  darkHex: '#FF5A26',
} as const;

export const CATEGORY_COLOR_MAP: Record<Exclude<ProjectCategory, 'all'>, CategoryMeta> = {
  systems: {
    id: 'systems',
    label: 'OS & Systems',
    shortLabel: 'Systems',
    lightHex: ACCENT_COLOR.lightHex,
    darkHex: ACCENT_COLOR.darkHex,
    textClass: 'text-[#C8370E] dark:text-[#FF5A26]',
    dotClass: 'bg-[#C8370E] dark:bg-[#FF5A26]',
    bgSoftClass: 'bg-zinc-950/5 dark:bg-white/8',
    borderClass: 'border-zinc-900/20 dark:border-white/20',
  },
  graphics: {
    id: 'graphics',
    label: 'Remotion & 3D',
    shortLabel: 'Motion',
    lightHex: ACCENT_COLOR.lightHex,
    darkHex: ACCENT_COLOR.darkHex,
    textClass: 'text-[#C8370E] dark:text-[#FF5A26]',
    dotClass: 'bg-[#C8370E] dark:bg-[#FF5A26]',
    bgSoftClass: 'bg-zinc-950/5 dark:bg-white/8',
    borderClass: 'border-zinc-900/20 dark:border-white/20',
  },
  tooling: {
    id: 'tooling',
    label: 'Tools & Audio',
    shortLabel: 'Tooling',
    lightHex: ACCENT_COLOR.lightHex,
    darkHex: ACCENT_COLOR.darkHex,
    textClass: 'text-[#C8370E] dark:text-[#FF5A26]',
    dotClass: 'bg-[#C8370E] dark:bg-[#FF5A26]',
    bgSoftClass: 'bg-zinc-950/5 dark:bg-white/8',
    borderClass: 'border-zinc-900/20 dark:border-white/20',
  },
};

export interface HeroKeywordSpec {
  id: string;
  word: string;
  category: Exclude<ProjectCategory, 'all'>;
  summary: string;
  targetFieldMode: FieldMode;
  targetView: PortfolioView;
}

export const HERO_INTERACTIVE_KEYWORDS: Record<string, HeroKeywordSpec> = {
  swift: {
    id: 'swift',
    word: 'Swift OS',
    category: 'systems',
    summary:
      'ARK-OS: A Linux-kernel operating system with a Swift userspace, libark POSIX primitives, and sash shell.',
    targetFieldMode: 'harmonic',
    targetView: 'work',
  },
  motion: {
    id: 'motion',
    word: 'Remotion',
    category: 'graphics',
    summary:
      'Characters, aPhysics, and aWorld — programmatic TypeScript & C physics animations powering synth-pop visuals.',
    targetFieldMode: 'flow',
    targetView: 'work',
  },
  opensource: {
    id: 'opensource',
    word: 'open-source',
    category: 'tooling',
    summary:
      'fetchIt docs crawler, MusicSkills MIDI toolkit, My-Songs archive, and archived Android/bootloader guides.',
    targetFieldMode: 'grid',
    targetView: 'about',
  },
};

export interface ProjectItem {
  id: string;
  repo: string;
  title: string;
  tagline: string;
  description: string;
  category: Exclude<ProjectCategory, 'all'>;
  status: ProjectStatus;
  license: string;
  language: string;
  stars: number;
  forks: number;
  year: string;
  featured: boolean;
  animPreset: RemotionAnimPreset;
  architectureHighlights: string[];
  stack: string[];
  githubUrl: string;
  liveUrl?: string;
  demoSnippet: string;
  subsystems?: ArkSubsystem[];
}

export interface CreativeRelease {
  id: string;
  title: string;
  format: string;
  platform: string;
  note: string;
  url: string;
}

export const DEVELOPER_PROFILE = {
  name: 'Aarav Kharade',
  fullName: 'Aarav Ravindra Kharade',
  alias: 'ARK · ARKHandlesIt',
  handle: '@Aarav90-cpu',
  aurHandle: 'Arphd4',
  age: 13,
  role: 'Indie Developer, OS Tinkerer & Animator',
  location: 'Kalyan (West), Maharashtra, India · Age 13',
  timezone: 'IST · UTC+5:30',
  email: 'aarav.kharade1234@gmail.com',
  githubUrl: 'https://github.com/Aarav90-cpu',
  instagramHandle: '@aarav.kharade',
  instagramUrl: 'https://www.instagram.com/aarav.kharade/',
  bio: '13-year-old developer & creator from Kalyan, India building ARK-OS in Swift on Linux, Remotion character worlds, and open-source tools — just because I can.',
  metrics: [
    { label: 'Creator & Age', value: '13 y/o' },
    { label: 'GitHub Orgs', value: '3 Active' },
    { label: 'Primary Licenses', value: 'Apache · MIT' },
  ],
};

export const ARK_OS_SUBSYSTEMS: ArkSubsystem[] = [
  { name: 'ark-os', summary: 'Main ARK-OS source and integration repository.' },
  { name: 'libark', summary: 'Swift-native foundational layer over Linux POSIX primitives.' },
  { name: 'sash', summary: 'Modern, memory-safe shell written in Swift, powered by libark.' },
  { name: 'ark-os-components', summary: 'Collection of modular OS userspace components.' },
  { name: 'ark-os-host-tools', summary: 'Host-side build and developer utilities for ARK-OS.' },
  { name: 'ark-os-manifests', summary: 'Build and source manifests coordinating the OS tree.' },
  { name: 'ark-os-docs', summary: 'Official ARK-OS engineering and setup documentation.' },
  { name: 'ark-os-website', summary: 'Official ARK-OS website source code.' },
  { name: 'ark-os-packaging', summary: 'OS packaging formats and distribution infrastructure.' },
  { name: 'ark-os-external', summary: 'External upstream source and dependency integration.' },
  { name: 'ark-os-tests', summary: 'Automated kernel and userspace testing suite.' },
  { name: 'ark-os-sdk', summary: 'Software development kit for building ARK-OS apps.' },
  { name: 'ark-os-devtools', summary: 'Developer debugging and inspection tools.' },
  { name: 'ark-os-kernel-compilation-station', summary: 'Automated Linux kernel compilation pipelines.' },
  { name: 'ark-os-sysbuilts-compilation-station', summary: 'System build-tools compilation station.' },
  { name: '.github', summary: 'Organization-wide community health and workflow configuration.' },
];

export const INITIAL_PROJECTS: ProjectItem[] = [
  {
    id: 'ark-os-unified',
    repo: 'ARK-OS-Swift-and-Linux',
    title: 'ARK-OS (Unified OS Project)',
    tagline: 'Linux-based operating system with a Swift userspace across 16 coordinated subsystem repos',
    description:
      'Aarav’s largest software project: a Linux-kernel operating system engineered around a clean Swift userspace. Rather than treating its 16 subsystem repositories as separate inventions, ARK-OS unifies libark (Swift POSIX primitives), sash (memory-safe Swift shell), host tools, SDK, kernel build stations, and packaging into one cohesive OS.',
    category: 'systems',
    status: 'Active',
    license: 'Apache 2.0',
    language: 'Swift · Linux Kernel',
    stars: 4,
    forks: 1,
    year: '2026',
    featured: true,
    animPreset: 'ark-os',
    architectureHighlights: [
      'Unifies 16 focused repositories under github.com/ARK-OS-Swift-and-Linux',
      'libark provides Swift-native POSIX bindings; sash delivers a memory-safe Swift shell',
      'Dedicated SDK, kernel compilation station, manifests, docs, and QEMU boot target',
    ],
    stack: ['Swift', 'Linux Kernel', 'libark', 'sash', 'QEMU'],
    githubUrl: 'https://github.com/ARK-OS-Swift-and-Linux',
    demoSnippet: `$ sash --ark-boot\n[libark] POSIX layer mounted · [sash] Swift shell ready`,
    subsystems: ARK_OS_SUBSYSTEMS,
  },
  {
    id: 'characters-remotion',
    repo: 'ARKHandlesMusic/Characters',
    title: 'Characters',
    tagline: 'Remotion & Three.js animation studio featuring the 54-bone BasePerson (Guy) rig',
    description:
      'Active TypeScript & Remotion repository under ARKHandlesMusic containing the 54-bone articulated BasePerson (Guy) rig, cel/halftone GLSL shaders, procedural biomechanics, and animated music video scenes.',
    category: 'graphics',
    status: 'Active',
    license: 'MIT',
    language: 'TypeScript · Remotion',
    stars: 2,
    forks: 0,
    year: '2026',
    featured: true,
    animPreset: 'characters',
    architectureHighlights: [
      'Home of the 54-bone articulated BasePerson (Guy) rig with crimson beanie & crewneck',
      'Custom halftone & smooth cel GLSL shaders with deterministic kinematic evaluation',
      'Powers music animations under ARKHandlesMusic & YouTube @HandleITP',
    ],
    stack: ['TypeScript', 'Remotion', 'Motion Physics', 'React'],
    githubUrl: 'https://github.com/ARKHandlesMusic/Characters',
    demoSnippet: `// BasePerson 54-bone rig from ARKHandlesMusic/Characters\nconst pose = evaluateBasePersonPose(tSec, 'typing', { slimmer: 0.25 });`,
  },
  {
    id: 'aphysics',
    repo: 'Aarav90-cpu/aPhysics',
    title: 'aPhysics',
    tagline: 'C physics engine simulating cloth, collisions & deformation for Remotion & Three.js',
    description:
      'In-development C physics engine built to bake cloth movement, crash dynamics, soft deformation, and physical constraints so Remotion and Three.js animations feel natural instead of static.',
    category: 'graphics',
    status: 'In Development',
    license: 'Open Source',
    language: 'C · Animation Physics',
    stars: 1,
    forks: 0,
    year: '2026',
    featured: true,
    animPreset: 'aphysics',
    architectureHighlights: [
      'Simulates cloth constraints, rigid collisions, and deformation dynamics in C',
      'Designed specifically to drive Remotion and Three.js keyframes',
      'Includes live GitHub Pages project showcase website',
    ],
    stack: ['C', 'Physics Solver', 'Remotion', 'Three.js'],
    githubUrl: 'https://github.com/Aarav90-cpu/aPhysics',
    liveUrl: 'https://aarav90-cpu.github.io/aPhysics/website/index.html',
    demoSnippet: `solve_cloth_constraints(mesh, gravity, dt);\napply_collision_impulse(bodyA, bodyB);`,
  },
  {
    id: 'aworld',
    repo: 'Aarav90-cpu/aWorld',
    title: 'aWorld',
    tagline: 'Interactive TypeScript island world & scenery sandbox for Remotion animations',
    description:
      'A TypeScript creative scene repository featuring an island surrounded by water with a live GitHub Pages website—built as an open stage for Remotion animations, characters, and scenery.',
    category: 'graphics',
    status: 'Active',
    license: 'Open Source',
    language: 'TypeScript · Live Website',
    stars: 1,
    forks: 0,
    year: '2026',
    featured: false,
    animPreset: 'aworld',
    architectureHighlights: [
      'Published live showcase via GitHub Pages (aarav90-cpu.github.io/aWorld/)',
      'Built in TypeScript as a staging island for Remotion scenes and characters',
    ],
    stack: ['TypeScript', 'Remotion', 'GitHub Pages'],
    githubUrl: 'https://github.com/Aarav90-cpu/aWorld',
    liveUrl: 'https://aarav90-cpu.github.io/aWorld/',
    demoSnippet: `// Island world stage for Remotion scenes\nmountIslandScene({ character: 'BasePerson', waterRipple: true });`,
  },
  {
    id: 'fetchit',
    repo: 'Aarav90-cpu/fetchIt',
    title: 'fetchIt',
    tagline: 'Documentation downloader converting multi-page web docs into clean Markdown or HTML',
    description:
      'Active alpha Python utility that crawls documentation websites, downloads linked pages, saves local images cleanly, and compiles everything into readable Markdown or HTML archives.',
    category: 'tooling',
    status: 'Active / Alpha',
    license: 'Apache-2.0',
    language: 'Python',
    stars: 1,
    forks: 0,
    year: '2026',
    featured: false,
    animPreset: 'fetchit',
    architectureHighlights: [
      'Crawls multi-page documentation trees and preserves offline image assets',
      'Exports clean, unified Markdown or HTML bundles under Apache-2.0 license',
    ],
    stack: ['Python', 'Crawler', 'Markdown', 'Apache-2.0'],
    githubUrl: 'https://github.com/Aarav90-cpu/fetchIt',
    demoSnippet: `$ python fetchit.py https://docs.example.dev --format=md --save-images\n  Exported 42 clean Markdown pages`,
  },
  {
    id: 'musicskills',
    repo: 'Aarav90-cpu/MusicSkills',
    title: 'MusicSkills',
    tagline: 'Code-driven music creation toolkit powered by Python mido with DAW & player roadmap',
    description:
      'A code-first musical creation repository pairing Python’s mido MIDI synthesis with TypeScript tooling, expanding toward a custom browser/desktop DAW and music player.',
    category: 'tooling',
    status: 'Active',
    license: 'Open Source',
    language: 'TypeScript · Python (mido)',
    stars: 1,
    forks: 0,
    year: '2026',
    featured: false,
    animPreset: 'musicskills',
    architectureHighlights: [
      'Uses Python mido library to compose and sequence MIDI tracks programmatically',
      'Active roadmap toward custom DAW controls and standalone music player',
    ],
    stack: ['TypeScript', 'Python', 'mido', 'MIDI'],
    githubUrl: 'https://github.com/Aarav90-cpu/MusicSkills',
    demoSnippet: `track.append(Message('note_on', note=64, velocity=84, time=240))\nmid.save('synth_sketch.mid')`,
  },
  {
    id: 'my-songs',
    repo: 'Aarav90-cpu/My-Songs',
    title: 'My-Songs',
    tagline: 'Backup archive of original synth-pop tracks & playlists tied to ARKHandlesMusic',
    description:
      'Active personal music repository storing backups of original compositions and curated playlists connected to Aarav’s ARKHandlesMusic creative work.',
    category: 'tooling',
    status: 'Active',
    license: 'Personal Archive',
    language: 'Audio Archive',
    stars: 1,
    forks: 0,
    year: '2026',
    featured: false,
    animPreset: 'songs',
    architectureHighlights: [
      'Stores original song backups and favorite playlists connected to ARKHandlesMusic',
      'Pairs with @HandleITP YouTube animated music releases',
    ],
    stack: ['Audio', 'Synth-Pop', 'ARKHandlesMusic'],
    githubUrl: 'https://github.com/Aarav90-cpu/My-Songs',
    demoSnippet: `# Tracks backed up for ARKHandlesMusic:\n# - Worst Case Scenario\n# - I will Never Leave You On Read`,
  },
  {
    id: 'expressive-glass',
    repo: 'Aarav90-cpu/Expressive-Glass',
    title: 'Expressive-Glass',
    tagline: 'Jetpack Compose UI library fusing Apple Liquid Glass with Material 3 Expressive',
    description:
      'Archived Kotlin & Jetpack Compose library exploring spring-driven translucent glass paired with Google Material 3 Expressive geometry (19 stars). Read-only since stepping away from Android development.',
    category: 'graphics',
    status: 'Archived',
    license: 'Apache 2.0',
    language: 'Kotlin · 19 stars',
    stars: 19,
    forks: 2,
    year: '2026',
    featured: false,
    animPreset: 'expressive',
    architectureHighlights: [
      'Combines Liquid Glass refractive optics with Material 3 Expressive tokens',
      '19 GitHub stars; archived read-only under Apache 2.0',
    ],
    stack: ['Kotlin', 'Jetpack Compose', 'Material 3'],
    githubUrl: 'https://github.com/Aarav90-cpu/Expressive-Glass',
    demoSnippet: `ExpressiveGlassCard(spring = MotionScheme.Expressive) {\n  Text("Material 3 × Liquid Glass")\n}`,
  },
  {
    id: 'oneplus7-bootloader',
    repo: 'Aarav90-cpu/Oneplus-7---Unlocking-the-Bootloader',
    title: 'OnePlus 7 Bootloader Guide',
    tagline: 'Clear guide & companion files for unlocking the OnePlus 7 bootloader',
    description:
      'Archived reference repository containing step-by-step instructions and helper files to make unlocking a OnePlus 7 bootloader straightforward and approachable.',
    category: 'tooling',
    status: 'Archived',
    license: 'Open Source',
    language: 'Docs · Fastboot',
    stars: 3,
    forks: 0,
    year: '2026',
    featured: false,
    animPreset: 'bootloader',
    architectureHighlights: [
      'Step-by-step fastboot sequence with companion files bundled in repo',
      'Completed and archived as read-only reference documentation',
    ],
    stack: ['Fastboot', 'ADB', 'Markdown'],
    githubUrl: 'https://github.com/Aarav90-cpu/Oneplus-7---Unlocking-the-Bootloader',
    demoSnippet: `$ adb reboot bootloader\n$ fastboot oem unlock`,
  },
];

export const INITIAL_CREATIVE_RELEASES: CreativeRelease[] = [
  {
    id: 'video-worst-case-scenario',
    title: 'Worst Case Scenario',
    format: 'Original Music Video',
    platform: 'YouTube (@HandleITP)',
    note: 'Official animated music video pairing synth-pop songwriting with custom Remotion / Three.js visuals.',
    url: 'https://www.youtube.com/watch?v=Mg-3vINYYLA',
  },
  {
    id: 'song-never-leave-on-read',
    title: 'I will Never Leave You On Read',
    format: 'Original Synth-Pop Song',
    platform: 'YouTube (@HandleITP)',
    note: 'Original emotional synth-pop track published under ARKHandlesMusic on YouTube.',
    url: 'https://www.youtube.com/watch?v=vXw81amXvrs',
  },
];

export const SOCIAL_DIRECTORY = [
  {
    platform: 'GitHub (Main)',
    handle: 'Aarav90-cpu',
    detail: 'fetchIt, MusicSkills, aPhysics, aWorld & archived repos',
    url: 'https://github.com/Aarav90-cpu',
  },
  {
    platform: 'GitHub (OS Org)',
    handle: 'ARK-OS-Swift-and-Linux',
    detail: '16 coordinated Swift-on-Linux OS repositories',
    url: 'https://github.com/ARK-OS-Swift-and-Linux',
  },
  {
    platform: 'GitHub (Creative)',
    handle: 'ARKHandlesMusic',
    detail: 'Characters & Remotion animation source code',
    url: 'https://github.com/ARKHandlesMusic',
  },
  {
    platform: 'Instagram',
    handle: '@aarav.kharade',
    detail: 'Developer & creator updates',
    url: 'https://www.instagram.com/aarav.kharade/',
  },
  {
    platform: 'YouTube',
    handle: 'ARKHandlesIt (@HandleITP)',
    detail: 'Original synth-pop tracks & animated videos',
    url: 'https://www.youtube.com/@HandleITP',
  },
  {
    platform: 'Reddit',
    handle: 'r/ARKEverything',
    detail: 'ARK project discussions & Linux/Swift OS notes',
    url: 'https://www.reddit.com/r/ARKEverything/',
  },
];

export const ENGINEERING_PILLARS = [
  {
    index: '01.',
    title: 'ARK-OS — Swift & Linux Userspace',
    category: 'systems' as const,
    summary:
      'Building a unified Linux-kernel OS across 16 repos: libark POSIX primitives, the sash Swift shell, SDK, and kernel build stations.',
  },
  {
    index: '02.',
    title: 'Remotion, 3D Rigs & Physics',
    category: 'graphics' as const,
    summary:
      'Building the 54-bone BasePerson rig in ARKHandlesMusic/Characters alongside aPhysics (C) and aWorld (TypeScript).',
  },
  {
    index: '03.',
    title: 'Developer Tools & Synth-Pop Audio',
    category: 'tooling' as const,
    summary:
      'Shipping fetchIt doc crawlers, MusicSkills MIDI composition tools, and animated synth-pop releases on @HandleITP.',
  },
];
