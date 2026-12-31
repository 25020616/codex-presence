export const auraPlayUrl = '/auraplay/'
export const auraPlayRepoUrl = 'https://github.com/25020616/AuraPlay'
export const auraPlayRelease = auraPlayRepoUrl + '/releases/tag/v1.0.0'
export const auraPlayInstaller = auraPlayRepoUrl + '/releases/download/v1.0.0/AuraPlay-Setup.exe'

export const radarUrl = '/ai-session-radar/'
export const radarRepoUrl = 'https://github.com/25020616/AISessionRadar'
export const radarRelease = radarRepoUrl + '/releases/tag/build-2026.11.30'
export const radarReleaseZip = radarRepoUrl + '/releases/download/build-2026.11.30/AISessionRadar-Windows-x64.zip'

export const healthyUrl = 'https://healthycalculator.giahuydevtrai.online/'
export const healthyRepoUrl = 'https://github.com/25020616/HealthyCalculator'

export const ghsubUrl = 'https://ghsubstudio.giahuydevtrai.online/'
export const ghsubRepoUrl = 'https://github.com/25020616/GHSubStudio'
export const ghsubDownloadZip = ghsubRepoUrl + '/archive/refs/heads/main.zip'

export const profileUrl = 'https://github.com/25020616'
export const email = 'giahuydeeptry2007@gmail.com'

export const previewImages = {
  auraplay: {
    src: '/assets/auraplay.jpg',
    width: 1360,
    height: 820,
    title: 'AuraPlay preview',
    alt: 'AuraPlay Spatial Liquid Glass Spotify stage with word-by-word lyrics, live desktop music wallpaper status, queue sidebar, and floating glass controls',
  },
  healthy: {
    src: '/assets/healthy-calculator.jpg',
    width: 962,
    height: 657,
    title: 'HealthyCalculator preview',
    alt: 'Screenshot of HealthyCalculator showing daily calorie total, nutrition history, and meal log',
  },
  radar: {
    src: '/assets/ai-session-radar.jpg',
    width: 960,
    height: 641,
    title: 'AI Session Radar preview',
    alt: 'Screenshot of AI Session Radar showing token and cache telemetry, daily and per-repo breakdowns, cache alerts, Account Vault, and Codex and Antigravity Rich Presence for Discord',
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
export type SearchItemIcon = 'auraplay' | 'ghsub' | 'radar' | 'healthy' | 'about' | 'contact'

export const searchItems: readonly {
  title: string
  description: string
  href: string
  type: string
  icon: SearchItemIcon
  keywords: string
}[] = [
  { title: 'AuraPlay', description: 'Windows app · Spatial Liquid Glass Spotify Stage, Word-by-Word Lyrics, Live Music Wallpaper & 200% Audio Booster', href: auraPlayUrl, type: 'Project', icon: 'auraplay', keywords: 'project app auraplay spotify lyrics karaoke ttml krc live music wallpaper audio booster 200% wasapi mini player liquid glass windows' },
  { title: 'Download AuraPlay for Windows', description: '1-Click Installer · v1.0.0 · AuraPlay-Setup.exe (1.83 MiB)', href: auraPlayUrl + '#download', type: 'Download', icon: 'auraplay', keywords: 'auraplay download setup exe installer tai xuong sha256 spotify' },
  { title: 'AuraPlay setup & hotkeys', description: 'Zero-auth Spotify sync, shortcuts & Live Wallpaper controls', href: auraPlayUrl + '#setup', type: 'Guide', icon: 'auraplay', keywords: 'auraplay setup guide hotkeys shortcuts huong dan cai dat' },
  { title: 'AuraPlay on GitHub', description: '25020616 / AuraPlay', href: auraPlayRepoUrl, type: 'GitHub', icon: 'auraplay', keywords: 'auraplay source code git repo csharp wasapi smtc ma nguon' },
  { title: 'AI Session Radar (Codex and Antigravity Rich Presence for Discord)', description: 'Windows app · Codex & Antigravity Discord RPC, Alt+Space FTS5 Search, Token Radar, Resume & Vault', href: radarUrl, type: 'Project', icon: 'radar', keywords: 'project app ai session radar antigravity codex rich presence discord rpc alt space fts5 search token cache handoff resume vault' },
  { title: 'Download AI Session Radar for Windows', description: 'Portable ZIP · Nov 30, 2026 build', href: radarUrl + '#download', type: 'Download', icon: 'radar', keywords: 'ai session radar download exe zip tai xuong sha256 codex antigravity' },
  { title: 'AI Session Radar setup guide', description: 'Alt+Space Spotlight, Account Vault & Codex/Antigravity Discord RPC', href: radarUrl + '#setup', type: 'Guide', icon: 'radar', keywords: 'ai session radar setup install help huong dan vault doi acc discord presence' },
  { title: 'AI Session Radar on GitHub', description: '25020616 / AISessionRadar', href: radarRepoUrl, type: 'GitHub', icon: 'radar', keywords: 'ai session radar source code git repo csharp ma nguon' },
  { title: 'GHSub Studio', description: 'Windows app · AI Hardsub/Watermark → ZuuSub, EN/VI Translation (Gemini 3.x / Groq / Offline) & RTX Voice Cloning', href: ghsubUrl, type: 'Project', icon: 'ghsub', keywords: 'project app ghsub ghsub studio subviet zuusub subtitle hardsub watermark delogo lama ai inpainting dubbing voice clone seed-vc fish elevenlabs gemini 3.8 groq offline whisper rapidocr viet hoa long tieng video' },
  { title: 'Download GHSub Studio for Windows', description: 'Open Source ZIP · v2.0 · Electron + Python AI + FFmpeg', href: ghsubUrl + '#download', type: 'Download', icon: 'ghsub', keywords: 'ghsub download zip setup tai xuong cai dat' },
  { title: 'GHSub Studio on GitHub', description: '25020616 / GHSubStudio', href: ghsubRepoUrl, type: 'GitHub', icon: 'ghsub', keywords: 'ghsub source code git repo electron python ai ma nguon' },
  { title: 'HealthyCalculator', description: 'Web app · Gram-based nutrition, TDEE & cloud sync', href: healthyUrl, type: 'Project', icon: 'healthy', keywords: 'project web nutrition calo calories tdee bmr usda food health dinh duong khau phan' },
  { title: 'HealthyCalculator on GitHub', description: '25020616 / HealthyCalculator', href: healthyRepoUrl, type: 'GitHub', icon: 'healthy', keywords: 'source code git repo react typescript firebase usda ma nguon healthy' },
  { title: 'About Gia Huy', description: 'Meet the developer behind this workspace', href: '/#about', type: 'About', icon: 'about', keywords: 'nguyen gia huy developer about' },
  { title: 'Contact Gia Huy', description: email, href: '/#contact', type: 'Contact', icon: 'contact', keywords: 'contact email mail lien he ket noi' },
]

export type View = 'home' | 'projects' | 'about' | 'contact'
export const viewFromHash = (): View => {
  const current = location.hash.slice(1)
  return current === 'projects' || current === 'about' || current === 'contact' ? current : 'home'
}
