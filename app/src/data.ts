export const productUrl = 'https://codexpresence.giahuydevtrai.online/'
export const repoUrl = 'https://github.com/25020616/codex-presence'
export const release = repoUrl + '/releases/tag/build-2026.11.29'
export const releaseZip = repoUrl + '/releases/download/build-2026.11.29/CodexPresence-Windows-x64.zip'

export const antigravityUrl = '/antigravity-presence/'
export const antigravityRepoUrl = 'https://github.com/25020616/AntigravityPresence'
export const antigravityRelease = antigravityRepoUrl + '/releases/tag/build-2026.11.29'
export const antigravityReleaseZip = antigravityRepoUrl + '/releases/download/build-2026.11.29/AntigravityPresence-Windows-x64.zip'

export const radarUrl = '/ai-session-radar/'
export const radarRepoUrl = 'https://github.com/25020616/AISessionRadar'
export const radarRelease = radarRepoUrl + '/releases/tag/build-2026.11.30'
export const radarReleaseZip = radarRepoUrl + '/releases/download/build-2026.11.30/AISessionRadar-Windows-x64.zip'

export const healthyUrl = 'https://healthycalculator.giahuydevtrai.online/'
export const healthyRepoUrl = 'https://github.com/25020616/HealthyCalculator'

export const auraWallUrl = 'https://aurawallpaper.giahuydevtrai.online/'
export const auraWallRepoUrl = 'https://github.com/25020616/AuraWall'
export const auraWallRelease = auraWallRepoUrl + '/releases/tag/build-2026.12.02'
export const auraWallReleaseZip = auraWallRepoUrl + '/releases/download/build-2026.12.02/AuraWall-Windows-x64.zip'

export const ghsubUrl = 'https://ghsubstudio.giahuydevtrai.online/'
export const ghsubRepoUrl = 'https://github.com/25020616/GHSubStudio'
export const ghsubDownloadZip = ghsubRepoUrl + '/archive/refs/heads/main.zip'

export const profileUrl = 'https://github.com/25020616'
export const email = 'giahuydeeptry2007@gmail.com'

export const previewImages = {
  codex: {
    src: '/assets/codex-presence-overview-en.png',
    width: 1000,
    height: 719,
    title: 'Codex Presence preview',
    alt: 'English Codex Presence window showing the Discord activity card, four token progress bars, and sharing controls',
  },
  healthy: {
    src: '/assets/healthy-calculator.jpg',
    width: 962,
    height: 657,
    title: 'HealthyCalculator preview',
    alt: 'Screenshot of HealthyCalculator showing daily calorie total, nutrition history, and meal log',
  },
  antigravity: {
    src: '/assets/antigravity-presence.jpg',
    width: 956,
    height: 635,
    title: 'Antigravity Presence preview',
    alt: 'Screenshot of Antigravity Presence showing live Discord card, fresh tokens, cache hit rate, and session totals',
  },
  radar: {
    src: '/assets/ai-session-radar.jpg',
    width: 960,
    height: 641,
    title: 'AI Session Radar preview',
    alt: 'Screenshot of AI Session Radar showing token and cache telemetry, daily and per-repo breakdowns, cache alerts, and sidebar navigation including Account Vault and Discord Presence',
  },
  aurawall: {
    src: '/assets/aurawall.jpg?v=2',
    width: 1100,
    height: 800,
    title: 'AuraWall Studio preview',
    alt: 'English AuraWall Studio window running at 13.1 MB RAM with live 4K shaders, AMD CAS auto-sharpening below 2K, Zero-VRAM Game Mode Freeze, EN/VI switcher, and hover video preview',
  },
  ghsub: {
    src: '/assets/ghsub-studio.jpg',
    width: 1360,
    height: 850,
    title: 'GHSub Studio preview',
    alt: 'Screenshot of GHSub Studio showing auto-detected corner watermark ROI with live ZuuSub glass pill preview, hardsub removal controls, Gemini 3.8 failover, and bilingual script editor',
  },
} as const

export type PreviewKey = keyof typeof previewImages
export type SearchItemIcon = 'ghsub' | 'aurawall' | 'radar' | 'codex' | 'antigravity' | 'healthy' | 'about' | 'contact'

export const searchItems: readonly {
  title: string
  description: string
  href: string
  type: string
  icon: SearchItemIcon
  keywords: string
}[] = [
  { title: 'GHSub Studio', description: 'Windows app · AI Hardsub/Watermark → ZuuSub, EN/VI Translation (Gemini 3.x / Groq / Offline) & RTX Voice Cloning', href: ghsubUrl, type: 'Project', icon: 'ghsub', keywords: 'project app ghsub ghsub studio subviet zuusub subtitle hardsub watermark delogo lama ai inpainting dubbing voice clone seed-vc fish elevenlabs gemini 3.8 groq offline whisper rapidocr viet hoa long tieng video' },
  { title: 'Download GHSub Studio for Windows', description: 'Open Source ZIP · v2.0 · Electron + Python AI + FFmpeg', href: ghsubUrl + '#download', type: 'Download', icon: 'ghsub', keywords: 'ghsub download zip setup tai xuong cai dat' },
  { title: 'GHSub Studio on GitHub', description: '25020616 / GHSubStudio', href: ghsubRepoUrl, type: 'GitHub', icon: 'ghsub', keywords: 'ghsub source code git repo electron python ai ma nguon' },
  { title: 'AuraWall', description: 'Windows app · Ultra-light Direct3D 11 live wallpaper engine (~13 MB RAM, 0% GPU Game Mode, AMD CAS <2K)', href: auraWallUrl, type: 'Project', icon: 'aurawall', keywords: 'project app aurawall aura wallpaper engine live video 0% gpu game mode freeze amd cas 2k sharpen hover preview shader windows' },
  { title: 'Download AuraWall for Windows', description: 'Portable ZIP · 494 KB · English & Vietnamese UI', href: auraWallUrl + '#download', type: 'Download', icon: 'aurawall', keywords: 'aurawall wallpaper download exe zip tai xuong sha256' },
  { title: 'AuraWall on GitHub', description: '25020616 / AuraWall', href: auraWallRepoUrl, type: 'GitHub', icon: 'aurawall', keywords: 'aurawall source code git repo csharp direct3d hlsl ma nguon' },
  { title: 'AI Session Radar', description: 'Windows app · Search, Token Radar, Resume, Vault & Discord RPC', href: radarUrl, type: 'Project', icon: 'radar', keywords: 'project app ai session radar antigravity codex alt space fts5 search token cache handoff resume vault discord rich presence' },
  { title: 'Download AI Session Radar for Windows', description: 'Portable ZIP · Nov 30, 2026 build', href: radarUrl + '#download', type: 'Download', icon: 'radar', keywords: 'ai session radar download exe zip tai xuong sha256' },
  { title: 'AI Session Radar setup guide', description: 'Alt+Space Spotlight, Account Vault & Discord Presence', href: radarUrl + '#setup', type: 'Guide', icon: 'radar', keywords: 'ai session radar setup install help huong dan vault doi acc' },
  { title: 'AI Session Radar on GitHub', description: '25020616 / AISessionRadar', href: radarRepoUrl, type: 'GitHub', icon: 'radar', keywords: 'ai session radar source code git repo csharp ma nguon' },
  { title: 'Antigravity Presence', description: 'Windows app · Antigravity × Discord Rich Presence', href: antigravityUrl, type: 'Project', icon: 'antigravity', keywords: 'project app antigravity rich presence discord fresh token cache telemetry' },
  { title: 'Download Antigravity Presence for Windows', description: 'Portable ZIP · Nov 29, 2026 build', href: antigravityUrl + '#download', type: 'Download', icon: 'antigravity', keywords: 'antigravity download exe zip tai xuong sha256' },
  { title: 'Antigravity Presence setup guide', description: 'Download, extract, and share Antigravity tokens', href: antigravityUrl + '#setup', type: 'Guide', icon: 'antigravity', keywords: 'antigravity setup install help huong dan' },
  { title: 'Antigravity Presence on GitHub', description: '25020616 / AntigravityPresence', href: antigravityRepoUrl, type: 'GitHub', icon: 'antigravity', keywords: 'antigravity source code git repo csharp ma nguon' },
  { title: 'Codex Presence', description: 'Windows app · Codex desktop × Discord', href: productUrl, type: 'Project', icon: 'codex', keywords: 'project app ung dung rich presence discord' },
  { title: 'HealthyCalculator', description: 'Web app · Gram-based nutrition, TDEE & cloud sync', href: healthyUrl, type: 'Project', icon: 'healthy', keywords: 'project web nutrition calo calories tdee bmr usda food health dinh duong khau phan' },
  { title: 'Download Codex Presence for Windows', description: 'Portable ZIP · Nov 29, 2026 build', href: productUrl + '#download', type: 'Download', icon: 'codex', keywords: 'download exe zip tai xuong ban tai' },
  { title: 'Codex Presence setup guide', description: 'Download, extract, and connect to Discord', href: productUrl + '#setup', type: 'Guide', icon: 'codex', keywords: 'setup install help huong dan cai dat su dung' },
  { title: 'Codex Presence on GitHub', description: '25020616 / codex-presence', href: repoUrl, type: 'GitHub', icon: 'codex', keywords: 'source code git repo csharp ma nguon codex' },
  { title: 'HealthyCalculator on GitHub', description: '25020616 / HealthyCalculator', href: healthyRepoUrl, type: 'GitHub', icon: 'healthy', keywords: 'source code git repo react typescript firebase usda ma nguon healthy' },
  { title: 'About Gia Huy', description: 'Meet the developer behind this workspace', href: '/#about', type: 'About', icon: 'about', keywords: 'nguyen gia huy developer about' },
  { title: 'Contact Gia Huy', description: email, href: '/#contact', type: 'Contact', icon: 'contact', keywords: 'contact email mail lien he ket noi' },
]

export type View = 'home' | 'projects' | 'about' | 'contact'
export const viewFromHash = (): View => {
  const current = location.hash.slice(1)
  return current === 'projects' || current === 'about' || current === 'contact' ? current : 'home'
}
