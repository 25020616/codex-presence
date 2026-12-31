import { createHash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const appDir = fileURLToPath(new URL('./', import.meta.url))
const siteDir = path.resolve(appDir, '..')

const htmlTargets = [
  { file: 'index.html', requireSri: true, baseDir: siteDir },
  { file: 'crm/index.html', requireSri: true, baseDir: path.join(siteDir, 'crm') },
  { file: 'ai-session-radar/index.html', requireSri: true, baseDir: path.join(siteDir, 'ai-session-radar') },
  { file: 'antigravity-presence/index.html', requireSri: true, baseDir: path.join(siteDir, 'antigravity-presence') },
  { file: 'codex-presence.html', requireSri: true, baseDir: siteDir },
]

const errors = []
const checks = []

for (const target of htmlTargets) {
  const full = path.join(siteDir, target.file)
  const html = await readFile(full, 'utf8')

  const cspMatch = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i)
  if (!cspMatch) {
    errors.push(`${target.file}: Missing Content-Security-Policy meta tag`)
  } else {
    const csp = cspMatch[1]
    if (/unsafe-eval/i.test(csp)) errors.push(`${target.file}: CSP allows unsafe-eval`)
    if (/frame-ancestors|report-uri|report-to/i.test(csp)) {
      errors.push(`${target.file}: CSP meta tag contains directive ignored in <meta>`)
    }
    if (!/object-src\s+'none'/i.test(csp)) errors.push(`${target.file}: CSP missing object-src 'none'`)
    if (!/base-uri\s+'self'/i.test(csp)) errors.push(`${target.file}: CSP missing base-uri 'self'`)
    checks.push(`CSP OK: ${target.file}`)
  }

  if (!/<meta\s+name="referrer"\s+content="strict-origin-when-cross-origin"/i.test(html)) {
    errors.push(`${target.file}: Missing strict-origin-when-cross-origin referrer meta`)
  }

  const blankLinks = [...html.matchAll(/<a\b[^>]*\btarget="_blank"[^>]*>/gi)]
  for (const m of blankLinks) {
    const tag = m[0]
    if (!/\brel="[^"]*\bnoopener\b[^"]*\bnoreferrer\b[^"]*"|\brel="[^"]*\bnoreferrer\b[^"]*\bnoopener\b[^"]*"/i.test(tag)) {
      errors.push(`${target.file}: target="_blank" link missing rel="noopener noreferrer": ${tag.slice(0, 120)}`)
    }
  }

  if (target.requireSri) {
    const assetTags = [
      ...[...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*>/gi)].map((m) => ({ tag: m[0], url: m[1] })),
      ...[...html.matchAll(/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"[^>]*>/gi)].map((m) => ({ tag: m[0], url: m[1] })),
    ]
    for (const item of assetTags) {
      const sriMatch = item.tag.match(/\bintegrity="(sha384-[A-Za-z0-9+/=]+)"/i)
      if (!sriMatch) {
        errors.push(`${target.file}: Missing SHA-384 SRI integrity attribute on ${item.url}`)
        continue
      }
      const cleanUrl = item.url.split(/[?#]/)[0]
      const assetPath = cleanUrl.startsWith('/')
        ? path.join(siteDir, cleanUrl.slice(1))
        : path.resolve(target.baseDir, cleanUrl)
      const assetBuf = await readFile(assetPath)
      if (assetBuf.includes(0x0d)) {
        errors.push(`${target.file}: Asset ${item.url} contains CR (CRLF) bytes; must be LF for SRI parity`)
      }
      const actual = `sha384-${createHash('sha384').update(assetBuf).digest('base64')}`
      if (actual !== sriMatch[1]) {
        errors.push(`${target.file}: SRI mismatch on ${item.url} (expected ${actual}, got ${sriMatch[1]})`)
      } else {
        checks.push(`SRI SHA-384 verified: ${item.url}`)
      }
    }
  }
}

// Check .well-known/security.txt
try {
  const secTxt = await readFile(path.join(siteDir, '.well-known', 'security.txt'), 'utf8')
  const exp = secTxt.match(/^Expires:\s*(.+)$/m)
  if (!exp || Number.isNaN(Date.parse(exp[1])) || Date.parse(exp[1]) <= Date.now()) {
    errors.push('.well-known/security.txt: Missing or expired Expires field')
  } else {
    checks.push('.well-known/security.txt OK')
  }
} catch {
  errors.push('Missing .well-known/security.txt')
}

// Check stale bundles in portfolio/ and crm/assets/
for (const bundleDir of ['portfolio', 'crm/assets']) {
  const entries = await readdir(path.join(siteDir, bundleDir))
  const jsCount = entries.filter((f) => /^index-[A-Za-z0-9_-]+\.js$/.test(f)).length
  const cssCount = entries.filter((f) => /^index-[A-Za-z0-9_-]+\.css$/.test(f)).length
  if (jsCount !== 1 || cssCount !== 1) {
    errors.push(`${bundleDir}: Expected exactly 1 JS and 1 CSS bundle, found ${jsCount} JS / ${cssCount} CSS`)
  } else {
    checks.push(`No stale bundles in ${bundleDir}`)
  }
}

// Scan for accidental hardcoded API keys/tokens
const secretRe = /AIza[0-9A-Za-z_-]{35}|ghp_[0-9A-Za-z]{36}|sk-[0-9A-Za-z]{20,}|AKIA[0-9A-Z]{16}/
async function walkAndScan(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  for (const e of entries) {
    if (e.name === '.git' || e.name === 'node_modules' || e.name === 'dist') continue
    const p = path.join(dir, e.name)
    if (e.isDirectory()) {
      await walkAndScan(p)
    } else if (/\.(html|js|mjs|css|ts|tsx|json|txt|md)$/i.test(e.name)) {
      const content = await readFile(p, 'utf8')
      if (secretRe.test(content)) {
        errors.push(`Potential hardcoded secret matched in ${path.relative(siteDir, p)}`)
      }
    }
  }
}
await walkAndScan(siteDir)
checks.push('Secret scan clean')

for (const line of checks) console.log('[PASS]', line)
if (errors.length > 0) {
  for (const err of errors) console.error('[FAIL]', err)
  process.exit(1)
}
console.log(`\nAll ${checks.length} security checks passed.`)
