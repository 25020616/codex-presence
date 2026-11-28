export const productUrl = 'https://codexpresence.giahuydevtrai.online/'
export const repoUrl = 'https://github.com/25020616/codex-presence'
export const release = repoUrl + '/releases/tag/build-2026.11.20'
export const releaseZip = repoUrl + '/releases/download/build-2026.11.20/CodexPresence-Windows-x64.zip'

export const healthyUrl = 'https://healthycalculator.giahuydevtrai.online/'
export const healthyRepoUrl = 'https://github.com/25020616/HealthyCalculator'
export const profileUrl = 'https://github.com/25020616'
export const email = 'giahuydeeptry2007@gmail.com'

export const previewImages = {
  codex: {
    src: '/assets/codex-presence.jpg',
    width: 962,
    height: 652,
    title: 'Codex Presence preview',
    alt: 'Screenshot of Codex Presence showing the Discord activity card',
  },
  healthy: {
    src: '/assets/healthy-calculator.jpg',
    width: 962,
    height: 657,
    title: 'HealthyCalculator preview',
    alt: 'Screenshot of HealthyCalculator showing daily calorie total, nutrition history, and meal log',
  },
} as const

export type PreviewKey = keyof typeof previewImages
export type SearchItemIcon = 'codex' | 'healthy' | 'about' | 'contact'

export const searchItems: readonly {
  title: string
  description: string
  href: string
  type: string
  icon: SearchItemIcon
  keywords: string
}[] = [
  { title: 'Codex Presence', description: 'Windows app · Codex desktop × Discord', href: productUrl, type: 'Project', icon: 'codex', keywords: 'project app ung dung rich presence discord' },
  { title: 'HealthyCalculator', description: 'Web app · Gram-based nutrition, TDEE & cloud sync', href: healthyUrl, type: 'Project', icon: 'healthy', keywords: 'project web nutrition calo calories tdee bmr usda food health dinh duong khau phan' },
  { title: 'Download Codex Presence for Windows', description: 'Portable ZIP · Nov 20, 2026 build', href: productUrl + '#download', type: 'Download', icon: 'codex', keywords: 'download exe zip tai xuong ban tai' },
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
