# Circuit Drift Labs identity

[![Circuit Drift Labs](assets/mark.svg)](https://djshellshoxxx.github.io/circuitdriftlabs/)

**Name:** Circuit Drift Labs · **Short form:** CDL  
**Homepage:** https://djshellshoxxx.github.io/circuitdriftlabs/  
**Public project index:** https://djshellshoxxx.github.io/circuitdriftlabs/#projects

This is the shared identity for the owner's repositories, product pages, applications and documentation. Keep each product's own name, licensing, status and established functional behavior.

## Official mark

Use [assets/mark.svg](assets/mark.svg), the existing waveform within a rounded circuit frame. The exact source blob is `8b2dc2e2ae48bd667cf089bf8bd3155d8588dcdf`. Copy the asset unchanged into each consuming project and package it locally. The current mark uses dark blue, black and gray; the interface palette below retains the approved orange and teal accents.

Do not redraw, generate or approximate the mark. A trusted inline copy is appropriate when a self-contained/offline build requires it and the application's existing content policy permits it. Put the logo beside readable Circuit Drift Labs text; decorative copies next to that text may use an empty alternative.

## Shared theme

| Token | Value |
| --- | --- |
| Background | `#0E1116` |
| Panel | `#171B22` |
| Border | `#2A303A` |
| Primary accent | `#E8532A` |
| Secondary accent | `#4FB6C4` |
| Text | `#E6E8EC` |
| Muted text | `#8A929E` |
| Success | `#7BC96F` |
| Warning | `#F2C14E` |

[branding/cdl-theme.css](branding/cdl-theme.css) supplies dependency-free web tokens and a small navigation strip. [theme.md](theme.md) retains the detailed audio-interface specification.

Use local or system font fallbacks: Inter / Space Grotesk / system sans-serif for interfaces and JetBrains Mono / IBM Plex Mono / system monospace for numeric readouts. Do not fetch fonts remotely. Keep readable contrast, keyboard focus, mobile reflow and existing light/high-contrast choices. Approved product accents may vary without losing the shared neutral palette and identity.

## Links on every page

Every user-facing product, demo, help and error page must show the CDL identity and a clearly named link to the homepage. Prefer the existing shared header/footer or application layout so nested routes inherit it. Include an **All projects** link to the index.

Use ordinary user-activated links. Do not add automatic navigation, tracking, runtime GitHub API calls or externally hosted branding assets. New-tab links use `rel="noopener noreferrer"`. Preserve privacy boundaries, CSP and safe-exit behavior; applications with a protected navigation contract need an explicit, narrowly scoped integration rather than a general exception for external content.

The public homepage indexes every public repository by its exact source URL. Add a project-page URL only from documented publishing configuration or existing source evidence. A catalog listing never implies stable, audited, or production-ready software. Private project details remain private.

## Maintenance

- Keep the linked official mark and homepage/index links in each repository README.
- Read each repository's branding integration guide before changing its layouts.
- Include local assets in explicit build, copy, single-file and offline-cache manifests.
- Update [projects.json](projects.json) when adding or renaming a public project, then run `node tools/render-project-index.mjs`.
- Run `node tools/render-project-index.mjs --check` to verify the committed static catalog matches the manifest.
- Check real nested paths, asset loading, keyboard and small-screen layouts, plus relevant builds and deployment results. Report unrun checks accurately.
