import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  Activity, ArrowDownToLine, ArrowRight, ArrowUpRight, Braces, CalendarDays, Captions, Cloud, Copy,
  Database, FolderCode, GitFork, Github, Globe, Leaf, Mail, Monitor, MonitorPlay, Plus, Radar, Scale,
  Search, Sparkles, Terminal, UserRound, ZoomIn,
  type LucideIcon,
} from 'lucide-react'
import { Button, Card, LinkButton, PageHeading, RevealRow } from './ui'
import {
  antigravityReleaseZip, antigravityRepoUrl, antigravityUrl, auraWallReleaseZip, auraWallRepoUrl, auraWallUrl,
  email, ghsubDownloadZip, ghsubRepoUrl, ghsubUrl, healthyRepoUrl, healthyUrl,
  previewImages, productUrl, profileUrl, radarReleaseZip, radarRepoUrl, radarUrl, repoUrl, type PreviewKey, type View,
} from './data'
import './views.css'

type PortfolioProps = {
  view: View
  onSearch: () => void
  onZoom: (preview: PreviewKey) => void
  onCopy: (text: string, label: string) => void | Promise<void>
}

const downloadUrl = productUrl + '#download'
const setupUrl = productUrl + '#setup'
const toolset = ['C# / WinForms', 'React / TypeScript', 'Tailwind CSS', 'Firebase', 'HTML / CSS', 'Git / GitHub']

function ShortcutMenu() {
  const [open, setOpen] = useState(false)
  const anchor = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    if (!open) return
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !anchor.current?.contains(event.target)) setOpen(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus({ preventScroll: true })
      }
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  return <div className="pv-shortcut-anchor" ref={anchor}>
    <Button ref={trigger} variant="icon" aria-label="Open shortcuts" aria-expanded={open} aria-controls={open ? 'pv-shortcuts' : undefined}
      onClick={() => setOpen(previous => !previous)}><Plus size={19} /></Button>
    <AnimatePresence>
      {open && <motion.div className="pv-shortcuts" id="pv-shortcuts" aria-label="Workspace shortcuts"
        initial={reduce ? false : { opacity: 0, y: -4, scale: .96, filter: 'blur(6px)' }}
        animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }} exit={{ opacity: 0 }}
        transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 430, damping: 31 }}>
        <p className="pv-eyebrow">Workspace shortcuts</p>
        <LinkButton variant="quiet" href={ghsubUrl} onClick={() => setOpen(false)}><Captions size={16} /> GHSub Studio</LinkButton>
        <LinkButton variant="quiet" href={auraWallUrl} onClick={() => setOpen(false)}><MonitorPlay size={16} /> AuraWall</LinkButton>
        <LinkButton variant="quiet" href={radarUrl} onClick={() => setOpen(false)}><Radar size={16} /> AI Session Radar</LinkButton>
        <LinkButton variant="quiet" href={antigravityUrl} onClick={() => setOpen(false)}><Sparkles size={16} /> Antigravity Presence</LinkButton>
        <LinkButton variant="quiet" href={healthyUrl} onClick={() => setOpen(false)}><Leaf size={16} /> HealthyCalculator</LinkButton>
        <LinkButton variant="quiet" href={setupUrl} onClick={() => setOpen(false)}><Terminal size={16} /> Codex setup guide</LinkButton>
        <LinkButton variant="quiet" href={profileUrl} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}><Github size={16} /> GitHub source</LinkButton>
        <LinkButton variant="quiet" href="./#contact" onClick={() => setOpen(false)}><Mail size={16} /> Get in touch</LinkButton>
      </motion.div>}
    </AnimatePresence>
  </div>
}

const workspaceFacts: readonly Fact[] = [
  { label: 'My projects', value: '06', note: 'GHSub · AuraWall · Radar · Codex · Healthy · Antigravity', Icon: FolderCode, href: './#projects', spotlight: true },
  { label: 'Platforms', value: 'Win · Web', note: 'Windows x64 · Direct3D 11 · Electron · SPA', Icon: Monitor, href: './#projects' },
  { label: 'Stack', value: 'C# · React · AI', note: 'Direct3D 11 · Electron · Python · TypeScript', Icon: Braces, href: './#about' },
  { label: 'Source code', value: 'GitHub', note: '25020616 · open source', Icon: GitFork, href: profileUrl, external: true },
]

type Fact = { label: string; value: string; note: string; Icon: LucideIcon; href: string; spotlight?: boolean; external?: boolean }

function FactCard({ fact }: { fact: Fact }) {
  const { label, value, note, Icon, href, spotlight, external } = fact
  return <Card className={'pv-fact ' + (spotlight ? 'pv-fact-primary' : '')}>
    <LinkButton variant="quiet" className="pv-fact-link" href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
      <span className="pv-fact-heading"><span className="pv-mark"><Icon size={15} /></span><span>{label}</span><span className="pv-corner" aria-hidden><ArrowUpRight size={15} /></span></span>
      <span className="pv-fact-value">{value}</span>
      <span className="pv-fact-note">{note}</span>
    </LinkButton>
  </Card>
}

function ProjectImage({ preview, href, openLabel, zoomLabel, onZoom, className = '' }: {
  preview: PreviewKey
  href: string
  openLabel: string
  zoomLabel: string
  onZoom: (preview: PreviewKey) => void
  className?: string
}) {
  const asset = previewImages[preview]
  return <div className={'pv-image ' + className}>
    <LinkButton variant="quiet" className="pv-image-link" href={href} aria-label={openLabel}>
      <img src={asset.src} alt={asset.alt} width={asset.width} height={asset.height} />
    </LinkButton>
    <Button variant="icon" className="pv-zoom" aria-label={zoomLabel} title="Enlarge screenshot" onClick={() => onZoom(preview)}><ZoomIn size={17} /></Button>
  </div>
}

function Home({ onSearch, onZoom }: Pick<PortfolioProps, 'onSearch' | 'onZoom'>) {
  return <>
    <PageHeading title="What would you like" emphasis="to explore?" eyebrow="Gia Huy / Developer"
      description="I build software and share my projects here."
      actions={<>
        <LinkButton variant="secondary" href="./#projects"><FolderCode size={16} /> My projects</LinkButton>
        <LinkButton variant="primary" href={downloadUrl}><ArrowDownToLine size={16} /> Download for Windows</LinkButton>
      </>} />
    <RevealRow className="pv-facts" aria-label="Workspace at a glance">
      {workspaceFacts.map(fact => <FactCard key={fact.label} fact={fact} />)}
    </RevealRow>
    <RevealRow className="pv-home-row">
      <Card className="pv-featured">
        <div className="pv-feature-body">
          <div className="pv-panel-top"><span className="pv-index">#01</span><span className="pv-eyebrow">Featured project</span></div>
          <div className="pv-feature-title">
            <span className="pv-feature-mark"><Terminal size={22} strokeWidth={1.8} /></span>
            <h2>Codex <em className="float-text float-secondary">Presence</em></h2>
          </div>
          <p>Show your Codex activity on Discord.</p>
          <LinkButton variant="quiet" className="pv-feature-link" href={productUrl}>Explore Codex Presence <ArrowUpRight size={16} /></LinkButton>
        </div>
        <ProjectImage preview="codex" href={productUrl} openLabel="View Codex Presence" zoomLabel="Enlarge the Codex Presence screenshot" onZoom={onZoom} className="pv-feature-image" />
      </Card>
      <Card className="pv-command">
        <div className="pv-panel-top"><span className="pv-index">#02</span><span className="pv-eyebrow">Quick navigation</span></div>
        <div className="pv-command-title"><FolderCode size={19} /><h2>gia-huy <em>/ personal</em></h2></div>
        <Button variant="quiet" className="pv-search-field" onClick={onSearch}>
          <Search size={17} /><span>Search projects, downloads, and guides…</span><kbd>Ctrl K</kbd>
        </Button>
        <div className="pv-command-bottom">
          <div className="pv-shortcut"><ShortcutMenu /><span>Search the site</span></div>
          <LinkButton variant="quiet" className="pv-context-project" href={healthyUrl}>HealthyCalculator <ArrowUpRight size={14} /></LinkButton>
        </div>
      </Card>
    </RevealRow>
    <RevealRow className="pv-resource-row" aria-label="Project shortcuts">
      <ResourceCard icon={Captions} label="GHSub Studio" detail="AI Hardsub/Watermark → ZuuSub · RTX Voice Cloning" href={ghsubUrl} />
      <ResourceCard icon={MonitorPlay} label="AuraWall" detail="~13 MB RAM · 0% GPU Game Freeze · AMD CAS <2K" href={auraWallUrl} />
      <ResourceCard icon={FolderCode} label="All projects (#01 – #06)" detail="GHSub · AuraWall · Radar · Codex · Healthy · Antigravity" href="./#projects" />
    </RevealRow>
  </>
}

function ResourceCard({ icon: Icon, label, detail, href, external }: { icon: LucideIcon; label: string; detail: string; href: string; external?: boolean }) {
  return <Card className="pv-resource">
    <LinkButton variant="quiet" className="pv-resource-link" href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
      <span className="pv-mark"><Icon size={18} /></span><span className="pv-resource-copy"><strong>{label}</strong><small>{detail}</small></span><span className="pv-corner" aria-hidden><ArrowUpRight size={15} /></span>
    </LinkButton>
  </Card>
}

type ProjectSpec = { Icon: LucideIcon; label: string; value: ReactNode }
type ProjectAction = { label: string; href: string; external?: boolean; variant?: 'secondary' | 'primary' }
type ProjectShowcase = {
  id: string
  index: string
  category: string
  Icon: LucideIcon
  title: string
  subtitle: string
  url: string
  openLabel: string
  zoomLabel: string
  preview: PreviewKey
  description: string
  ctaLabel: string
  detailsEyebrow: string
  detailsLead: string
  detailsEmphasis: string
  specs: readonly ProjectSpec[]
  detailsActions: readonly ProjectAction[]
}

const projectShowcases: readonly ProjectShowcase[] = [
  {
    id: 'codex-presence',
    index: '#01',
    category: 'Desktop application',
    Icon: Terminal,
    title: 'Codex Presence',
    subtitle: 'C# · WinForms · Windows x64',
    url: productUrl,
    openLabel: 'Open Codex Presence',
    zoomLabel: 'Enlarge the Codex Presence screenshot',
    preview: 'codex',
    description: 'Share Codex desktop activity on Discord. Preview your status, choose which model details to show, and pause sharing anytime.',
    ctaLabel: 'Explore project',
    detailsEyebrow: 'Release details',
    detailsLead: 'Codex desktop',
    detailsEmphasis: '× Discord',
    specs: [
      { Icon: Monitor, label: 'Platform', value: 'Windows x64' },
      { Icon: CalendarDays, label: 'Release date', value: <time dateTime="2026-11-29">Nov 29, 2026</time> },
      { Icon: FolderCode, label: 'Format', value: 'Portable ZIP' },
    ],
    detailsActions: [
      { label: 'Setup guide', href: setupUrl },
      { label: 'Source code', href: repoUrl, external: true },
    ],
  },
  {
    id: 'healthy-calculator',
    index: '#02',
    category: 'Web application',
    Icon: Leaf,
    title: 'HealthyCalculator',
    subtitle: 'React · TypeScript · Firebase',
    url: healthyUrl,
    openLabel: 'Open HealthyCalculator',
    zoomLabel: 'Enlarge the HealthyCalculator screenshot',
    preview: 'healthy',
    description: 'Calculate meal nutrition per gram with USDA FoodData, track daily calorie history, estimate BMR/TDEE energy needs, and sync cloud backups via Email or Google sign-in.',
    ctaLabel: 'Open web app',
    detailsEyebrow: 'Application details',
    detailsLead: 'Nutrition',
    detailsEmphasis: 'by the gram',
    specs: [
      { Icon: Globe, label: 'Platform', value: 'Desktop & mobile web' },
      { Icon: Database, label: 'Nutrition data', value: 'USDA FoodData Central' },
      { Icon: Cloud, label: 'Sync & auth', value: 'Email · Google · Firestore' },
      { Icon: Scale, label: 'License', value: 'MIT Open Source' },
    ],
    detailsActions: [
      { label: 'Source on GitHub', href: healthyRepoUrl, external: true },
    ],
  },
  {
    id: 'antigravity-presence',
    index: '#03',
    category: 'Desktop application',
    Icon: Sparkles,
    title: 'Antigravity Presence',
    subtitle: 'C# · WinForms · Windows x64',
    url: antigravityUrl,
    openLabel: 'Open Antigravity Presence',
    zoomLabel: 'Enlarge the Antigravity Presence screenshot',
    preview: 'antigravity',
    description: 'Share live Antigravity desktop phases, model, fresh tokens, cache hit percentage, context size, and cumulative session counters to Discord with a Navy Spatial Glass UI.',
    ctaLabel: 'Explore project',
    detailsEyebrow: 'Release details',
    detailsLead: 'Antigravity',
    detailsEmphasis: '× Discord',
    specs: [
      { Icon: Monitor, label: 'Platform', value: 'Windows x64' },
      { Icon: CalendarDays, label: 'Release date', value: <time dateTime="2026-11-29">Nov 29, 2026</time> },
      { Icon: Activity, label: 'Telemetry', value: 'Fresh · Cache · Context' },
      { Icon: Scale, label: 'License', value: 'MIT Open Source' },
    ],
    detailsActions: [
      { label: 'Setup guide', href: antigravityUrl + '#setup' },
      { label: 'Download ZIP', href: antigravityReleaseZip, external: true, variant: 'primary' },
      { label: 'Source on GitHub', href: antigravityRepoUrl, external: true },
    ],
  },
  {
    id: 'ai-session-radar',
    index: '#04',
    category: 'Desktop application',
    Icon: Radar,
    title: 'AI Session Radar',
    subtitle: 'C# · WinForms · SQLite FTS5 · Windows x64',
    url: radarUrl,
    openLabel: 'Open AI Session Radar',
    zoomLabel: 'Enlarge the AI Session Radar screenshot',
    preview: 'radar',
    description: 'All-in-one productivity hub for Antigravity & Codex: Alt+Space FTS5 search, token & cache telemetry, zero-waste quota resume, Account Vault snapshots, and integrated Antigravity Discord Rich Presence.',
    ctaLabel: 'Explore project',
    detailsEyebrow: 'Release details',
    detailsLead: 'Antigravity × Codex',
    detailsEmphasis: 'Command Hub',
    specs: [
      { Icon: Monitor, label: 'Platform', value: 'Windows x64' },
      { Icon: CalendarDays, label: 'Release date', value: <time dateTime="2026-11-30">Nov 30, 2026</time> },
      { Icon: Activity, label: 'Core suite', value: 'Search · Cache · Vault · RPC' },
      { Icon: Scale, label: 'License', value: 'MIT Open Source' },
    ],
    detailsActions: [
      { label: 'Setup guide', href: radarUrl + '#setup' },
      { label: 'Download ZIP', href: radarReleaseZip, external: true, variant: 'primary' },
      { label: 'Source on GitHub', href: radarRepoUrl, external: true },
    ],
  },
  {
    id: 'aurawall',
    index: '#05',
    category: 'Desktop application',
    Icon: MonitorPlay,
    title: 'AuraWall',
    subtitle: 'C# · Direct3D 11 · HLSL · Media Foundation · Windows x64',
    url: auraWallUrl,
    openLabel: 'Open AuraWall',
    zoomLabel: 'Enlarge the AuraWall Studio screenshot',
    preview: 'aurawall',
    description: 'Ultra-light Windows live wallpaper engine (~13 MB RAM) with Zero-VRAM Game Mode Freeze (video turns into a 0% GPU static image in games and resumes at the exact second), automatic AMD FidelityFX CAS sharpening below 2K, 6 built-in 4K shaders, and hover-to-play video previews.',
    ctaLabel: 'Explore AuraWall',
    detailsEyebrow: 'Release details',
    detailsLead: 'Direct3D 11',
    detailsEmphasis: 'Live Wallpapers',
    specs: [
      { Icon: Monitor, label: 'Platform', value: 'Windows 11 24H2 / 10 x64' },
      { Icon: CalendarDays, label: 'Release date', value: <time dateTime="2026-12-02">Dec 2, 2026</time> },
      { Icon: Activity, label: 'Engine', value: '~13 MB RAM · 0% GPU Freeze · CAS <2K' },
      { Icon: Scale, label: 'License', value: 'MIT Open Source' },
    ],
    detailsActions: [
      { label: 'Setup guide', href: auraWallUrl + '#setup' },
      { label: 'Download ZIP', href: auraWallReleaseZip, external: true, variant: 'primary' },
      { label: 'Source on GitHub', href: auraWallRepoUrl, external: true },
    ],
  },
  {
    id: 'ghsub-studio',
    index: '#06',
    category: 'Desktop application',
    Icon: Captions,
    title: 'GHSub Studio',
    subtitle: 'Electron · Python AI · DirectML · RTX CUDA · FFmpeg',
    url: ghsubUrl,
    openLabel: 'Open GHSub Studio',
    zoomLabel: 'Enlarge the GHSub Studio screenshot',
    preview: 'ghsub',
    description: 'Windows AI video localization studio: LaMa AI hardsub removal, offline 4-corner auto watermark detection & ZuuSub replacement, sense-for-sense VI/EN translation (Offline, Groq Free, Gemini 3.x 9-model failover), VFR-safe export, and RTX Seed-VC + Cloud cross-lingual voice cloning.',
    ctaLabel: 'Explore GHSub Studio',
    detailsEyebrow: 'Release details',
    detailsLead: 'AI Localization',
    detailsEmphasis: '× Voice Cloning',
    specs: [
      { Icon: Monitor, label: 'Platform', value: 'Windows 11 / 10 x64' },
      { Icon: CalendarDays, label: 'Release date', value: <time dateTime="2026-12-02">Dec 2, 2026</time> },
      { Icon: Activity, label: 'AI Engine', value: 'LaMa · Whisper · Seed-VC · Gemini 3.x' },
      { Icon: Scale, label: 'License', value: 'MIT Open Source' },
    ],
    detailsActions: [
      { label: 'Setup guide', href: ghsubUrl + '#setup' },
      { label: 'Download ZIP', href: ghsubDownloadZip, external: true, variant: 'primary' },
      { label: 'Source on GitHub', href: ghsubRepoUrl, external: true },
    ],
  },
]

function ProjectRow({ project, onZoom }: { project: ProjectShowcase; onZoom: (preview: PreviewKey) => void }) {
  const { Icon } = project
  return <RevealRow className="pv-project-grid">
    <Card className="pv-project-view">
      <div className="pv-panel-top"><span className="pv-index">{project.index}</span><span className="pv-eyebrow">{project.category}</span></div>
      <div className="pv-project-heading">
        <span className="pv-project-mark"><Icon size={26} /></span>
        <div><h2>{project.title}</h2><p>{project.subtitle}</p></div>
        <LinkButton variant="icon" className="pv-project-corner" href={project.url} aria-label={project.openLabel}><ArrowUpRight size={17} /></LinkButton>
      </div>
      <ProjectImage preview={project.preview} href={project.url} openLabel={project.openLabel} zoomLabel={project.zoomLabel} onZoom={onZoom} />
      <div className="pv-project-footer">
        <p>{project.description}</p>
        <LinkButton variant="primary" href={project.url}>{project.ctaLabel} <ArrowRight size={16} /></LinkButton>
      </div>
    </Card>
    <Card className="pv-project-details">
      <div className="pv-panel-top"><span className="pv-index">{project.index}</span><span className="pv-eyebrow">{project.detailsEyebrow}</span></div>
      <h2>{project.detailsLead} <em>{project.detailsEmphasis}</em></h2>
      <dl>
        {project.specs.map(({ Icon: SpecIcon, label, value }) => (
          <div key={label}><dt><SpecIcon size={16} /> {label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      <div className="pv-details-actions">
        {project.detailsActions.map(action => (
          <LinkButton key={action.label} variant={action.variant ?? 'secondary'} href={action.href}
            target={action.external ? '_blank' : undefined} rel={action.external ? 'noopener noreferrer' : undefined}>
            {action.label} <ArrowUpRight size={15} />
          </LinkButton>
        ))}
      </div>
    </Card>
  </RevealRow>
}

function Projects({ onZoom }: Pick<PortfolioProps, 'onZoom'>) {
  return <>
    <PageHeading title="Things" emphasis="I build." eyebrow="Projects"
      description="Small ideas turned into desktop and web tools you can open and use every day."
      actions={<>
        <LinkButton variant="secondary" href={profileUrl} target="_blank" rel="noopener noreferrer"><Github size={17} /> All on GitHub</LinkButton>
        <LinkButton variant="primary" href={healthyUrl}><Leaf size={16} /> HealthyCalculator</LinkButton>
      </>} />
    {projectShowcases.map(project => <ProjectRow key={project.id} project={project} onZoom={onZoom} />)}
  </>
}

function About() {
  return <>
    <PageHeading title="Hi, I’m" emphasis="Gia Huy." eyebrow="About me"
      description="I like turning small, practical problems into tools you can open and use."
      actions={<><LinkButton variant="secondary" href={profileUrl} target="_blank" rel="noopener noreferrer"><Github size={17} /> My GitHub</LinkButton><LinkButton variant="primary" href="./#contact"><Mail size={16} /> Get in touch</LinkButton></>} />
    <RevealRow className="pv-about-grid">
      <Card className="pv-about-bio">
        <div className="pv-about-avatar float-text float-secondary" aria-hidden>GH</div>
        <h2>Nguyễn Gia Huy</h2>
        <p>I’m Nguyễn Gia Huy. I write software, experiment with interfaces, and care about the details that make everyday work easier.</p>
        <p>I built AI Session Radar, Codex Presence, and Antigravity Presence to power local AI session search, token/cache telemetry, quota recovery, account snapshots, and Discord Rich Presence, alongside HealthyCalculator for gram-level nutrition and cloud-synced meal logs.</p>
      </Card>
      <Card className="pv-about-tools">
        <div className="pv-panel-top"><span className="pv-index">#01</span><span className="pv-eyebrow">Toolkit</span></div>
        <h2>Tools <em>I use</em></h2>
        <ul>{toolset.map(tool => <li key={tool}>{tool}</li>)}</ul>
      </Card>
    </RevealRow>
  </>
}

function Contact({ onCopy }: Pick<PortfolioProps, 'onCopy'>) {
  return <>
    <PageHeading title="Start with" emphasis="a hello." eyebrow="Contact"
      description="Send feedback, talk about building something together, or just say hello." />
    <RevealRow className="pv-contact-grid">
      <Card className="pv-contact-card">
        <div className="pv-panel-top"><span className="pv-mark"><Mail size={18} /></span><span className="pv-eyebrow">My email</span></div>
        <a className="pv-email" href={'mailto:' + email}>{email}</a>
        <div className="pv-contact-actions">
          <LinkButton variant="primary" href={'mailto:' + email}><Mail size={17} /> Send an email</LinkButton>
          <Button variant="secondary" onClick={() => void onCopy(email, 'email')}><Copy size={17} /> Copy</Button>
        </div>
      </Card>
      <ResourceCard icon={Github} label="Find me on GitHub / 25020616" detail="Profile and public repositories" href={profileUrl} external />
    </RevealRow>
  </>
}

export function PortfolioView({ view, onSearch, onZoom, onCopy }: PortfolioProps) {
  const contents: Record<View, ReactNode> = {
    home: <Home onSearch={onSearch} onZoom={onZoom} />,
    projects: <Projects onZoom={onZoom} />,
    about: <About />,
    contact: <Contact onCopy={onCopy} />,
  }
  return <div className={'portfolio-view portfolio-view-' + view}>{contents[view]}</div>
}
