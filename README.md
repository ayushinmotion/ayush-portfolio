# Ayush — Portfolio

Astro static site, deployed on **Vercel**, media on **Cloudflare R2**.

## Local development

```bash
npm install
npm run dev
```

Open the URL Astro prints (usually `http://localhost:4321`).  
Videos/images are served from local `videos/` and `images/` folders during dev.

## Build

```bash
npm run build
npm run preview
```

The production build does **not** include video/image files. Set `PUBLIC_MEDIA_URL` to your R2 domain so assets load from the CDN.

## Environment

Copy `.env.example` to `.env`:

```bash
PUBLIC_MEDIA_URL=
```

- **Local:** leave empty (dev server serves `/videos` and `/images`)
- **Production (Vercel):** `PUBLIC_MEDIA_URL=https://media.yourdomain.com`

## Content

Edit projects in `src/data/projects.js`.  
Homepage copy lives in `src/pages/index.astro`.

## Deploy stack

| Piece | Service |
|---|---|
| Code | GitHub → Vercel |
| Media | Cloudflare R2 (`media.` subdomain) |
| Site domain | Vercel |

### First-time setup

1. Push this repo to GitHub  
2. Create R2 bucket, upload `videos/` + `images/`, attach `media.` domain  
3. Import repo in Vercel, set `PUBLIC_MEDIA_URL`, deploy  
4. Point apex/www domain to Vercel  
