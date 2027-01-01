# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in this repository, please do **not** open a public issue containing exploit details or credentials.

Instead, report it privately to the maintainer:
- **Email:** shrikantchauhan0207@gmail.com

Please include a brief description of the issue, steps to reproduce, and potential impact.

## Security Practices

- Never commit `.env`, `.env.local`, or `firebase-service-account.json` files.
- Always configure `FRONTEND_URL` in production so CORS restricts API access to trusted origins.
- Verify Firebase ID tokens on all authenticated endpoints via `server/middleware/auth.js`.
- Rotate API secrets immediately if they are ever exposed outside local environment configuration.
