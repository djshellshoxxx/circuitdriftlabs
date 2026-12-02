import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

function renderProjectIndex(projects) {
  const escape = value => String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" })[c]);
  const seen = new Set();
  for (const p of projects) {
    if (!/^[A-Za-z0-9_.-]+$/.test(p.repository) || seen.has(p.repository.toLowerCase())) throw new Error("Invalid or duplicate repository");
    seen.add(p.repository.toLowerCase());
    if (p.source_url !== "https://github.com/djshellshoxxx/" + p.repository) throw new Error("Unexpected repository URL");
    for (const key of ["name", "description", "category"]) if (typeof p[key] !== "string" || !p[key].trim()) throw new Error("Missing project " + key);
    if (p.page_url !== null && !/^https:\/\/djshellshoxxx\.github\.io\/[A-Za-z0-9_./-]+\/$/.test(p.page_url)) throw new Error("Unexpected project page URL");
  }
  const categories = [...new Set(projects.map(p => p.category))].sort();
  const cards = projects.map(p => {
    const page = p.page_url ? `<a href="${escape(p.page_url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" aria-label="${escape(p.name)} project page">Project page ↗</a>` : "";
    return `          <article class="project-index-card" data-project="${escape(p.repository)}" data-category="${escape(p.category)}">
            <span class="project-category">${escape(p.category)}</span>
            <h3>${escape(p.name)}</h3>
            <p>${escape(p.description)}</p>
            <p class="project-repository">${escape(p.repository)}</p>
            <div class="project-links">${page}<a href="${escape(p.source_url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" aria-label="${escape(p.name)} source repository">Source ↗</a></div>
          </article>`;
  }).join("\n");
  return `      <section class="project-index section-space" id="projects" aria-labelledby="projects-title">
        <div class="section-heading">
          <div><span class="kicker">03 / COMPLETE PROJECT INDEX</span><h2 id="projects-title">Every corner of the lab.</h2></div>
          <p>Explore all ${projects.length} public projects: audio, privacy, community and developer tools. Project pages and source repositories link back to Circuit Drift Labs. Each repository describes its current development and release status.</p>
        </div>
        <div class="project-filters" id="project-filters" hidden>
          <label for="project-search">Find a project<input id="project-search" type="search" placeholder="Name, repository or description" autocomplete="off"></label>
          <label for="project-category">Category<select id="project-category"><option value="">All categories</option>${categories.map(c => `<option value="${escape(c)}">${escape(c)}</option>`).join("")}</select></label>
          <button id="project-reset" type="button">Show all</button>
        </div>
        <p id="project-count" class="project-count" aria-live="polite" aria-atomic="true">${projects.length} public projects</p>
        <div class="project-index-grid" id="project-index-grid">
${cards}
        </div>
        <p id="project-empty" hidden>No projects match. Clear the search or choose another category.</p>
      </section>`;
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const catalog = JSON.parse(readFileSync(resolve(root, "projects.json"), "utf8"));
if (catalog.schema_version !== 1 || !Array.isArray(catalog.projects)) throw new Error("Unsupported project catalog");
const path = resolve(root, "index.html");
const original = readFileSync(path, "utf8");
const start = "<!-- CDL_PROJECT_INDEX_START -->";
const end = "<!-- CDL_PROJECT_INDEX_END -->";
const from = original.indexOf(start);
const to = original.indexOf(end);
if (from < 0 || to <= from || original.indexOf(start, from + start.length) !== -1 || original.indexOf(end, to + end.length) !== -1) throw new Error("Expected exactly one catalog region");
const updated = original.slice(0, from + start.length) + "\n" + renderProjectIndex(catalog.projects) + "\n      " + original.slice(to);
if (process.argv.includes("--check")) {
  if (updated !== original) throw new Error("Run node tools/render-project-index.mjs to update index.html");
  console.log("Project index is current: " + catalog.projects.length + " projects");
} else {
  writeFileSync(path, updated, "utf8");
  console.log("Rendered " + catalog.projects.length + " projects");
}
