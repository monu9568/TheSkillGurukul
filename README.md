# The Skill Gurukul (TSG) — Website

Mobile-first, interactive storytelling website for **The Skill Gurukul** (`Aliganj, Lucknow & Online`).

## Local Development

```bash
npm install
npm run dev
```

## Production Build (Static Output)

```bash
npm run build
```

This generates a standalone static site in `dist/` that you can host anywhere with zero backend dependencies.

## Self-Hosting Options

- **Cloudflare Pages / Netlify / Vercel**: Connect this repository, set build command to `npm run build`, and publish directory to `dist`.
- **GitHub Pages / Static cPanel / Nginx / Apache**: Run `npm run build` and upload the contents of `dist/` to your web root (`public_html` or `/var/www/html`).
- **Custom Domain**: Point your DNS `A`/`CNAME` record to your chosen host and enable HTTPS.
