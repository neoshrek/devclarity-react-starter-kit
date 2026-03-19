# Security Policy

## Supported versions

| Version | Supported |
|---|---|
| v3.x (Tailwind v4) | ✅ Current |
| v2.x | ❌ No longer maintained |
| v1.x | ❌ No longer maintained |

## Reporting a vulnerability

Please **do not** open a public GitHub issue for security vulnerabilities.

Report them privately by emailing **macleod@devclarity.dev** with:

- A description of the vulnerability
- Steps to reproduce
- Potential impact
- Any suggested fix (optional)

You can expect an acknowledgement within 48 hours and a resolution timeline within 7 days for confirmed issues.

## Scope

This is a **frontend-only** React component starter kit. It contains no backend code, no database access, no authentication logic, and makes no external API calls at runtime.

### In scope
- XSS vulnerabilities in components
- Insecure default configurations
- Dependency vulnerabilities with direct user impact

### Out of scope
- Vulnerabilities in devDependencies that only affect the build pipeline (not shipped to users)
- Issues that require physical access to a user's machine
- Social engineering attacks

## Known considerations

### Clipboard API
`CopyButton` uses the `navigator.clipboard` API which requires an HTTPS context (or `localhost`). On non-secure origins the copy silently fails — this is intentional browser behaviour, not a vulnerability.

### `document.execCommand` removed
Previous versions used `document.execCommand('copy')` as a clipboard fallback. This was removed in v3.x as the API is deprecated and can expose content to the page context. Clipboard functionality now requires HTTPS.

### Demo data
The demo page (`src/demo/Demo.jsx`) contains a fake API key string (`sk-dc-a1b2...`) used solely to demonstrate the `SensitiveField` component. It is not a real credential.
