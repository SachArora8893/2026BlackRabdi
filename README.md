# Black Rabdi website

Static, Vercel-ready website with a shareable `/work/` portfolio route and YouTube videos that open in a large embedded modal.

## Repository structure

- `index.html` — full Black Rabdi website
- `work/index.html` — standalone Selected Work showcase
- `assets/` — locally cached, compressed imagery
- `vercel.json` — clean URLs, security headers and the referrer policy required by YouTube embeds
- `robots.txt` and `sitemap.xml` — SEO discovery files

## Publish with GitHub + Vercel

1. Create a new GitHub repository, for example `black-rabdi-website`.
2. Upload **the contents of this folder** to the repository root. `index.html` and `vercel.json` must sit at the top level.
3. In Vercel, choose **Add New → Project**, import the GitHub repository and click **Deploy**.
4. Framework Preset: **Other**. Leave Build Command and Output Directory blank. There are no environment variables.
5. Every push to the production branch will redeploy automatically. Pull requests and other branches receive preview URLs.
6. Test the Vercel HTTPS URL:
   - `/` for the full website
   - `/work/` for the shareable work showcase
   - Click each thumbnail and confirm the large embedded player opens and plays.
7. In Vercel Project Settings → Domains, connect `www.blackrabdi.com` and `blackrabdi.com`. Follow the DNS records Vercel shows. Do not change MX records used by email.

## Why this fixes YouTube error 153

YouTube error 153 means the iframe request did not provide an HTTP Referer or equivalent client identity. Direct `file://` previews cannot provide a valid website origin. This repository is configured to serve `Referrer-Policy: strict-origin-when-cross-origin` on Vercel, and the modal supplies the live origin dynamically to each YouTube iframe.

## Before connecting the final domain

The canonical URLs and social preview metadata already point to `https://www.blackrabdi.com/`. Test on the temporary Vercel URL first, then connect the final domain.
