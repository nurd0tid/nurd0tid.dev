# nurd0tid.dev

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT) [![Netlify Status](https://api.netlify.com/api/v1/badges/0a51d0e9-f611-4dd8-887f-fc1889e68540/deploy-status)](https://app.netlify.com/sites/nurd0tid/deploys)

Personal site of Muhamad Nur. Live at [nurd0tid.netlify.app](https://nurd0tid.netlify.app).

Gatsby, React, and one CSS file. Needs Node 20. Posts and pages are Markdown. Projects, shelves, and series are lists in `src/data`.

## Develop

```bash
npm install
npm run develop
```

| Command | What it does |
| --- | --- |
| `npm run develop` | Local site with hot reload |
| `npm run build` | Production build into `public/` |
| `npm run serve` | Serve the production build |
| `npm run clean` | Clear the Gatsby cache |

## Content

| Path | What goes there |
| --- | --- |
| `content/posts` | Blog posts |
| `content/pages` | About, resume, stack, design |
| `content/images` | Images used by those pages |
| `src/data` | Projects, shelves, series, topics, nav |

A new post is a Markdown file in `content/posts` with `template: post`, a `slug`, a `date`, and a `description`.

## License

[MIT](LICENSE). This repository is the source of one site, not a theme.
