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
} as const

export type PreviewKey = keyof typeof previewImages
export type SearchItemIcon = 'radar' | 'codex' | 'antigravity' | 'healthy' | 'about' | 'contact'

export const searchItems: readonly {
  title: string
  description: string
  href: string
  type: string
  icon: SearchItemIcon
  keywords: string
}[] = [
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
