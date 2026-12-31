# Security Policy — giahuydevtrai.online

## Reporting a Vulnerability

If you discover a security, privacy, or integrity issue affecting **giahuydevtrai.online** or any of its subdomains (`codexpresence`, `healthycalculator`, `ghstudy`, `todolist`, `aurawallpaper`, `ghsubstudio`), please report it privately rather than publishing exploit details:

- **Email:** giahuydeeptry2007@gmail.com
- **GitHub Security Advisories:** https://github.com/25020616/codex-presence/security/advisories/new

## Active Security Controls

- **HTTPS Enforced:** All sites redirect HTTP to HTTPS over TLS.
- **Content Security Policy (CSP):** Strict per-app CSP policies block unauthorized script execution, object plugins, base hijacking, and unexpected form destinations.
- **Subresource Integrity (SRI):** Production JS and CSS assets across `giahuydevtrai.online` (`/`, `/crm/`, `/ai-session-radar/`, `/antigravity-presence/`, `/codex-presence.html`) and subdomains (`codexpresence`, `aurawallpaper`, `ghsubstudio`, `ghstudy`, `healthycalculator`) are verified with SHA-384 integrity hashes.
- **Link & Referrer Hardening:** External `target="_blank"` links enforce `rel="noopener noreferrer"` and all pages set `strict-origin-when-cross-origin`.
- **Clickjacking Protection:** Cross-origin framing is blocked on production domains.
- **Download Integrity:** Desktop releases publish SHA-256 checksums for binary verification.
