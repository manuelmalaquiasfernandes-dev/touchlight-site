# TouchLight security

- API keys and signing credentials are server/CI secrets only. They must never use `VITE_` or be committed to the client bundle.
- `GEMINI_API_KEY`, release tokens, keystores and signing passwords are read only from process environment or GitHub Actions Secrets.
- The example environment file contains names only; `.env` files are ignored.
- The web deployments use CSP, HSTS, frame protection, `nosniff`, restrictive permissions and no wildcard API origin.
- Before release, run `npm audit` and inspect the generated bundle for key-shaped values.

If a key has ever been committed or exposed, revoke and rotate it at the provider before the next release.
