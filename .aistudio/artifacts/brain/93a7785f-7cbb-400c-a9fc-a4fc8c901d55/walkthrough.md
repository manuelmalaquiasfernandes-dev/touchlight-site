# Security Summary

**Reviewed Files**: 11
**Issues Resolved**: 3

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Missing Static Security Headers & CSP | `public/_headers`, `netlify.toml`, `vite.config.ts` | 1 | Static deployments lacked HTTP security headers (`Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security`). | Medium | Fixed | Added `public/_headers` (for Netlify Drop), `netlify.toml` (for Git-connected Netlify builds), `<meta name="referrer">` in `index.html`, and a build-only production CSP `<meta>` injection in `vite.config.ts` for GitHub Pages compatibility. |
| Unbounded Contact Form Inputs & Missing Iframe Referrer Policy | `src/components/ContactSection.tsx`, `src/components/DemoSection.tsx` | 216, 117 | Contact inputs had no length limits for `mailto:` URI generation, and the embedded demo iframe did not set an explicit `referrerPolicy`. | Low | Fixed | Added explicit `maxLength` caps on all form fields (with `encodeURIComponent` already in place) and set `referrerPolicy="strict-origin-when-cross-origin"` on the demo iframe. |
| Missing Integrity Verification & Release Metadata Validation | `src/utils/releaseInfo.ts`, `src/components/DownloadSection.tsx` | 39, 250 | Visitors had no displayed SHA-256 checksums, publisher attribution, or verification instructions before running downloaded binaries, and live release metadata required strict validation before rendering. | Medium | Fixed | Added verified SHA-256 checksums for `TouchLight.exe` and `TouchLight.apk` synced from the public GitHub Releases API with strict 64-hex digest validation, trusted GitHub URL prefix checks, PowerShell `Get-FileHash` / `sha256sum` instructions, and honest SmartScreen guidance. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Dependency Security | `package.json`, `bun.lock` | Read-only `bun audit` checked 258 packages and reported 0 known vulnerabilities. |
| HTTPS & External Links | `src/config.ts`, `index.html`, `src/components/DownloadSection.tsx`, `src/components/DemoSection.tsx` | All external links, Google Fonts, demo iframe, and GitHub Release downloads use explicit `https://` URLs with `rel="noopener noreferrer"` and zero mixed-content references. |
| Safe Rendering & Clean Client Code | `src/components/*.tsx`, `src/utils/releaseInfo.ts` | Pure React text rendering throughout with zero raw HTML injection, zero obfuscated scripts, zero `eval`, and zero disguised downloads or popups. |
| Untrusted API Data Validation | `src/utils/releaseInfo.ts` | Validates `tag_name`, enforces an exact `https://github.com/manuelmalaquiasfernandes-dev/touchlight-releases/releases/` prefix on `html_url`, validates SHA-256 digests against a 64-character hexadecimal pattern, and enforces a 6-second fetch timeout with verified fallback data. |

## PoC Verification

### Untrusted External URL or Malformed Checksum in Release API Response

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unsafe URL / Malformed Metadata Handling |
| Impact | Medium |
| Affected File | `src/utils/releaseInfo.ts:44` |
| Test Scenario | Simulated API payload returning `html_url: "javascript:alert(1)"` and `digest: "sha256:<script>alert(1)</script>"` |

#### How It Was Fixed
Added strict allowlist validation in `isTrustedReleaseUrl` (requiring the exact official HTTPS GitHub Releases prefix) and `parseSha256Digest` (requiring exactly 64 hexadecimal characters after the optional `sha256:` prefix), falling back to trusted static values whenever validation fails.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Untrusted JSON response arrives in `fetchLatestReleaseMetadata()` at `src/utils/releaseInfo.ts:68` | Payload enters parser |
| 2 | `html_url` is checked by `isTrustedReleaseUrl()` at `src/utils/releaseInfo.ts:47` | `"javascript:alert(1)"` fails the official HTTPS prefix check and falls back to `TOUCHLIGHT_CONFIG.releasesPageUrl` |
| 3 | Asset `digest` is checked by `parseSha256Digest()` at `src/utils/releaseInfo.ts:41` | Non-hex payload returns `null`, asset is skipped, and verified fallback SHA-256 is preserved |
| 4 | React renders validated strings as plain text in `src/components/DownloadSection.tsx` | **Handled Safely** |

#### Conclusion
**Fix Verified** - Malicious links or malformed digests cannot enter the rendered DOM or download links even if an external API response is altered.

### Clickjacking & Unauthorized Script Execution on Static Hosting

#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Browser Security Headers & Content Security Policy |
| Impact | Medium |
| Affected File | `public/_headers:1`, `netlify.toml:5`, `vite.config.ts:31` |
| Test Scenario | Third-party site attempting to frame the landing page or inject an unauthorized external script `<script src="https://untrusted.example/x.js">` |

#### How It Was Fixed
Configured strict `Content-Security-Policy` (`script-src 'self'`, `object-src 'none'`, `frame-ancestors 'self'`, `frame-src https://touchlight-dmx.netlify.app`, `connect-src 'self' https://api.github.com`), `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `Strict-Transport-Security` across both `public/_headers` and `netlify.toml`, plus a production-only CSP `<meta>` tag in `vite.config.ts` for hosts like GitHub Pages.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Static site is served from Netlify / Netlify Drop (`dist/_headers` or `netlify.toml`) or GitHub Pages (`dist/index.html`) | Browser receives security headers and CSP |
| 2 | Cross-origin frame attempt hits `frame-ancestors 'self'` and `X-Frame-Options: SAMEORIGIN` | Framing is blocked by the browser |
| 3 | Unauthorized external or inline script hits `script-src 'self'` | Script execution is blocked by CSP |
| 4 | Official demo iframe (`https://touchlight-dmx.netlify.app`), Google Fonts, and `https://api.github.com` match explicit allowlists | **Handled Safely** |

#### Conclusion
**Fix Verified** - Static deployments enforce strict script, framing, referrer, MIME-sniffing, and HTTPS protections while keeping all legitimate TouchLight features working.
