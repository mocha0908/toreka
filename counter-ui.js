/* PRICE COUNTER — presentation helpers only.
   Read-only observers: no network, no storage, no writes to source state/data.
   1) 絞り込み shows how many filters are active (data-count on #filterToggle, rendered by CSS ::after,
      so the source's own label updates in toggleFilters()/applyLanguage are never overwritten).
   2) #cards gets aria-busy while the initial skeleton is shown; source-owned aria-busy (loading-filters) is left alone. */
(function () {
  "use strict";
  var toggle = document.getElementById("filterToggle");
  var cards = document.getElementById("cards");
  if (!toggle || !cards) return;
  var queued = false;

  function selected(selector) { return document.querySelector(selector); }

  function activeCount() {
    var n = 0;
    var status = selected("#statusStrip .status-chip.active");
    var game = selected("#gameStrip .status-chip.active");
    var rarity = document.getElementById("raritySelect");
    var sort = document.getElementById("sortSelect");
    var min = document.getElementById("minPrice");
    var max = document.getElementById("maxPrice");
    if (status && status.dataset.status && status.dataset.status !== "all") n++;
    if (game && game.dataset.game) n++;
    if (rarity && (rarity.value || (rarity.dataset && rarity.dataset.restore))) n++;
    if (sort && sort.value && sort.value !== "default") n++;
    if ((min && min.value) || (max && max.value)) n++; /* price range counts once */
    return n;
  }

  function update() {
    queued = false;
    toggle.setAttribute("data-count", String(activeCount()));
    if (!toggle.hasAttribute("aria-controls")) toggle.setAttribute("aria-controls", "filters");
    var skeleton = !!cards.querySelector(".skeleton");
    if (skeleton) cards.setAttribute("aria-busy", "true");
    else if (!cards.classList.contains("loading-filters") && cards.getAttribute("aria-busy") === "true") cards.removeAttribute("aria-busy");
  }

  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }

  ["click", "change", "input"].forEach(function (type) { document.addEventListener(type, schedule, true); });
  if (typeof MutationObserver === "function") {
    var observer = new MutationObserver(schedule);
    ["statusStrip", "gameStrip"].forEach(function (id) {
      var node = document.getElementById(id);
      if (node) observer.observe(node, { attributes: true, attributeFilter: ["class"], subtree: true });
    });
    var count = document.getElementById("resultCount");
    if (count) observer.observe(count, { childList: true, characterData: true, subtree: true });
    observer.observe(toggle, { attributes: true, attributeFilter: ["class"] });
    observer.observe(cards, { childList: true, attributes: true, attributeFilter: ["class"] });
  }
  update();
})();
