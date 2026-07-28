/**
 * صفحه فهرست سم‌ها — فیلتر دسته
 */
(function () {
  "use strict";

  var filters = document.querySelectorAll("[data-pest-filter]");
  var sections = document.querySelectorAll("[data-pest-category]");
  var cards = document.querySelectorAll(".pest-card");

  if (!filters.length) return;

  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var cat = btn.getAttribute("data-pest-filter") || "all";
      filters.forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
      });
      sections.forEach(function (sec) {
        var show = cat === "all" || sec.getAttribute("data-pest-category") === cat;
        sec.hidden = !show;
      });
      cards.forEach(function (card) {
        var show = cat === "all" || card.getAttribute("data-category") === cat;
        card.classList.toggle("is-hidden", !show);
      });
    });
  });
})();
