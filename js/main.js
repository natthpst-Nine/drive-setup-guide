"use strict";
function render() {
  renderNav();
  // the Faults page has its own search box: the header one is hidden there. Not "data-tab": that attribute marks
  // the menu buttons (tap handler and pressed style), and on <body> it made every tap re-render and shrink the page
  document.body.dataset.page = S.tab;
  ({ set: renderSettings, fault: renderFault, param: renderParam, xref: renderXref, sim: renderSim })[S.tab]();
}
window.addEventListener("hashchange", () => { const t = location.hash.slice(1); if (ROUTES.includes(t) && t !== S.tab) { S.tab = t; render(); } });
render();
