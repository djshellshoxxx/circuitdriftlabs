(function initCirculaShowcase() {
  'use strict';

  const stageLinks = Array.from(document.querySelectorAll('.step-selector'));
  const flowNodes = Array.from(document.querySelectorAll('[data-flow-stage]'));
  const status = document.querySelector('#step-status');

  if (stageLinks.length === 0 || flowNodes.length === 0) return;

  function activateStage(link) {
    const stage = link.dataset.stage;

    stageLinks.forEach((candidate) => {
      const active = candidate === link;
      candidate.classList.toggle('is-active', active);
      if (active) {
        candidate.setAttribute('aria-current', 'step');
      } else {
        candidate.removeAttribute('aria-current');
      }
    });

    flowNodes.forEach((node) => {
      node.classList.toggle('is-active', node.dataset.flowStage === stage);
    });

    if (status && link.dataset.summary) {
      status.textContent = link.dataset.summary;
    }
  }

  stageLinks.forEach((link) => {
    link.addEventListener('click', () => activateStage(link));
  });
}());
