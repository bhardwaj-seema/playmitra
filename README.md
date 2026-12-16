# PlayMitra

Install dependencies with `npm install`, start development with `npm run dev`, and create the production site with `npm run build`.

## Search and deployment

The production build prerenders public pages and generates `dist/sitemap.xml` from the game and category catalog. Canonical and sitemap URLs use `https://playmitra.com`; update `SITE_URL` in `src/seo.js` and the sitemap URL in `public/robots.txt` if the production domain changes.

Deploy the contents of `dist` with directory index pages enabled (for example, `/games/snake/` serves `/games/snake/index.html`). Redirect slashless page URLs to their trailing-slash versions. Configure unknown paths to return `404.html` with an HTTP 404 status rather than a blanket 200 response. Configure HTTPS and redirect other hostnames to the canonical domain. The games require JavaScript.

Favorites and recently played are device-specific and marked `noindex`. The social metadata has no preview image yet. Replace the example contact email in the contact page before publishing.

## Advertising

Ads are disabled by default. To configure them, set the following Vite environment variables before building (for local development, use an uncommitted `.env.local`):

- `VITE_ADS_ENABLED=true` enables the advertising system.
- `VITE_ADS_PUBLISHER_ID=ca-pub-...` is the AdSense publisher ID (16 digits after `ca-pub-`).
- `VITE_ADS_HOME_SLOT` and `VITE_ADS_GAME_SLOT` are the corresponding 10-digit AdSense ad unit IDs.
- `VITE_ADS_HOME_ENABLED=false` or `VITE_ADS_GAME_ENABLED=false` disables either placement independently.
- `VITE_ADS_DIRECTORY_ENABLED=true` optionally enables the directory/category placement; set its 10-digit ID in `VITE_ADS_DIRECTORY_SLOT`.

With ads enabled, the development server shows labeled placeholders and never requests real ads. Production builds load ads only for enabled placements with correctly formatted IDs. These variables are public build-time configuration, not secrets; rebuild after changing them. Invalid or missing IDs prevent that placement from loading, and script failures leave the rest of the site usable.

Before enabling live ads, obtain AdSense approval, update the site's privacy policy to describe advertising and data use, and implement any applicable consent requirements. In particular, use a Google-certified consent management platform where Google requires one for visitors in the EEA, UK, or Switzerland. This project does not provide a consent management platform; do not enable live advertising until the appropriate consent flow is in place. Review Google's current publisher and ad placement policies for the deployed site. Keep AdSense Auto ads disabled unless their placements have also been reviewed for gameplay and policy compliance.
