# Nha Do: personal website

Live at https://nhado401.github.io. Built with [Astro](https://astro.build).

| To change | Edit |
|---|---|
| Any wording, date, result or link | `src/content/site.ts` |
| Resume or notes | Replace the PDF in `public/files/`, keeping its name |
| Photo or logos | `src/assets/` |
| Colors and spacing | `src/styles/global.css` |

```bash
npm install       # once
npm run dev       # see the site at http://localhost:4321 while editing
npm test          # build, then check scrolling, menu, documents and links (needs Google Chrome)
```

Every push to `master` deploys the site through `.github/workflows/deploy.yml`.
The previous website is kept on the `old-site` branch.
