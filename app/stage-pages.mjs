import { createHash } from 'node:crypto'
import { copyFile, cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const app = fileURLToPath(new URL('./', import.meta.url))
const site = path.resolve(app, '..')
const crmBuild = path.resolve(site, '../lumen-crm/dist')
const portfolioBuild = path.join(app, 'dist')

async function cleanStaleBundles(dir) {
  let entries = []
  try {
    entries = await readdir(dir)
  } catch {
    return
  }
  await Promise.all(
    entries
      .filter((name) => /^index-[A-Za-z0-9_-]+\.(js|css)$/.test(name))
      .map((name) => rm(path.join(dir, name), { force: true })),
  )
}

async function computeSri(filePath) {
  const raw = await readFile(filePath, 'utf8')
  const normalized = raw.replace(/\r\n/g, '\n')
  if (normalized !== raw) {
    await writeFile(filePath, normalized, 'utf8')
  }
  const digest = createHash('sha384').update(Buffer.from(normalized, 'utf8')).digest('base64')
  return `sha384-${digest}`
}

async function writeHtmlWithSri(srcHtmlPath, dstHtmlPath, baseDir) {
  let html = (await readFile(srcHtmlPath, 'utf8')).replace(/\r\n/g, '\n')

  const injectIntegrity = async (tag, attr, assetUrl) => {
    if (!assetUrl || /^(https?:|data:|blob:)/i.test(assetUrl)) return tag
    const cleanUrl = assetUrl.split(/[?#]/)[0]
    const abs = cleanUrl.startsWith('/')
      ? path.join(site, cleanUrl.slice(1))
      : path.resolve(baseDir, cleanUrl)
    const sri = await computeSri(abs)
    let updated = tag.replace(/\s+integrity="[^"]*"/gi, '').replace(/\s+crossorigin(?:="[^"]*")?/gi, '')
    updated = updated.replace(
      new RegExp(`(${attr}="${assetUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}")`),
      `crossorigin="anonymous" integrity="${sri}" $1`,
    )
    return updated
  }

  const scriptMatches = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*>/gi)]
  for (const m of scriptMatches) {
    const replacement = await injectIntegrity(m[0], 'src', m[1])
    html = html.replace(m[0], replacement)
  }

  const linkMatches = [...html.matchAll(/<link\b[^>]*\brel="(?:stylesheet|modulepreload)"[^>]*\bhref="([^"]+)"[^>]*>/gi)]
  for (const m of linkMatches) {
    const replacement = await injectIntegrity(m[0], 'href', m[1])
    html = html.replace(m[0], replacement)
  }

  await writeFile(dstHtmlPath, html, 'utf8')
}

await mkdir(path.join(site, 'portfolio'), { recursive: true })
await mkdir(path.join(site, 'crm', 'assets'), { recursive: true })

await cleanStaleBundles(path.join(site, 'portfolio'))
await cleanStaleBundles(path.join(site, 'crm', 'assets'))

await cp(path.join(portfolioBuild, 'portfolio'), path.join(site, 'portfolio'), { recursive: true })
await cp(path.join(crmBuild, 'assets'), path.join(site, 'crm', 'assets'), { recursive: true })
await copyFile(path.join(crmBuild, 'lumen.svg'), path.join(site, 'crm', 'lumen.svg'))
await copyFile(path.join(app, 'node_modules/@fontsource-variable/plus-jakarta-sans/LICENSE'), path.join(site, 'portfolio/plus-jakarta-sans-OFL.txt'))
await copyFile(path.join(app, 'node_modules/@fontsource/instrument-serif/LICENSE'), path.join(site, 'portfolio/instrument-serif-OFL.txt'))

await writeHtmlWithSri(path.join(crmBuild, 'index.html'), path.join(site, 'crm', 'index.html'), path.join(site, 'crm'))
await writeHtmlWithSri(path.join(portfolioBuild, 'index.html'), path.join(site, 'index.html'), site)
await writeHtmlWithSri(path.join(site, 'auraplay', 'index.html'), path.join(site, 'auraplay', 'index.html'), path.join(site, 'auraplay'))
await writeHtmlWithSri(path.join(site, 'ai-session-radar', 'index.html'), path.join(site, 'ai-session-radar', 'index.html'), path.join(site, 'ai-session-radar'))
