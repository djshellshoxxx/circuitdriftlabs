# Circuit Drift Labs site instructions

Read [BRAND.md](BRAND.md) before changing branding or navigation. Keep every public project indexed in projects.json and the generated #projects section of index.html. Reuse assets/mark.svg and local theme assets. All nested pages must link to the canonical homepage and project index. Preserve existing product status, licenses, privacy boundaries and concurrent work. Never add private repository details to this public site.

After catalog edits run node tools/render-project-index.mjs and node tools/render-project-index.mjs --check. The site remains static, with a complete catalog usable without JavaScript and no runtime repository API requests.
