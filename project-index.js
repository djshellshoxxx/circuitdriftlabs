(() => {
  "use strict";
  const region = document.getElementById("projects");
  if (!region) return;
  const controls = region.querySelector("#project-filters");
  const input = region.querySelector("#project-search");
  const category = region.querySelector("#project-category");
  const reset = region.querySelector("#project-reset");
  const count = region.querySelector("#project-count");
  const empty = region.querySelector("#project-empty");
  if (!controls || !input || !category || !reset || !count || !empty) return;
  const cards = Array.from(region.querySelectorAll("[data-project]"));
  const entries = cards.map(card => ({ card, text: (card.dataset.project + " " + card.textContent).toLowerCase(), category: card.dataset.category }));
  function update() {
    const query = input.value.trim().toLowerCase();
    const terms = query ? query.split(/\s+/) : [];
    let visible = 0;
    for (const entry of entries) {
      const match = (!category.value || entry.category === category.value) && terms.every(term => entry.text.includes(term));
      entry.card.hidden = !match;
      if (match) visible++;
    }
    count.textContent = visible === cards.length ? cards.length + " public projects" : visible + " of " + cards.length + " projects";
    empty.hidden = visible !== 0;
  }
  input.addEventListener("input", update);
  category.addEventListener("change", update);
  reset.addEventListener("click", () => { input.value = ""; category.value = ""; update(); input.focus(); });
  controls.hidden = false;
  update();
})();
