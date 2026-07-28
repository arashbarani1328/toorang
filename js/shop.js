/**
 * فروشگاه باغ تورنگ — فیلتر و پنل تماس قیمت
 * پنل تماس زیر دکمه باز می‌شود تا هاور و کلیک پایدار باشد.
 */
(function () {
  "use strict";

  var CLOSE_DELAY_MS = 280;
  var cards = document.querySelectorAll(".shop-card");
  var filters = document.querySelectorAll("[data-shop-filter]");
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)");

  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var cat = btn.getAttribute("data-shop-filter") || "all";
      filters.forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
      });
      cards.forEach(function (card) {
        var match = cat === "all" || card.getAttribute("data-category") === cat;
        card.classList.toggle("is-hidden", !match);
      });
    });
  });

  function clearCloseTimer(box) {
    if (box._closeTimer) {
      clearTimeout(box._closeTimer);
      box._closeTimer = null;
    }
  }

  function setOpen(box, panel, trigger, open) {
    clearCloseTimer(box);
    if (open) {
      panel.hidden = false;
      trigger.setAttribute("aria-expanded", "true");
      box.classList.add("is-open");
    } else {
      panel.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
      box.classList.remove("is-open");
    }
  }

  function closeAllPanels(except) {
    document.querySelectorAll(".shop-price").forEach(function (box) {
      if (except && box === except) return;
      var panel = box.querySelector(".shop-price__panel");
      var trigger = box.querySelector(".shop-price__trigger");
      if (panel && trigger) setOpen(box, panel, trigger, false);
    });
  }

  function scheduleClose(box, panel, trigger) {
    clearCloseTimer(box);
    box._closeTimer = setTimeout(function () {
      setOpen(box, panel, trigger, false);
      box._closeTimer = null;
    }, CLOSE_DELAY_MS);
  }

  document.querySelectorAll(".shop-price").forEach(function (box) {
    var trigger = box.querySelector(".shop-price__trigger");
    var panel = box.querySelector(".shop-price__panel");
    if (!trigger || !panel) return;

    function openPanel() {
      closeAllPanels(box);
      setOpen(box, panel, trigger, true);
    }

    function togglePanel() {
      if (panel.hidden) openPanel();
      else setOpen(box, panel, trigger, false);
    }

    trigger.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      /* روی موبایل/تاچ فقط با کلیک؛ روی دسکتاپ هم کلیک پایدار است */
      togglePanel();
    });

    /* دسکتاپ: هاور باز می‌کند؛ با تاخیر می‌بندد تا موس به لینک‌ها برسد */
    box.addEventListener("mouseenter", function () {
      if (!canHover.matches) return;
      clearCloseTimer(box);
      openPanel();
    });

    box.addEventListener("mouseleave", function () {
      if (!canHover.matches) return;
      scheduleClose(box, panel, trigger);
    });

    /* اگر موس روی خود پنل/لینک‌هاست، نبند */
    panel.addEventListener("mouseenter", function () {
      if (!canHover.matches) return;
      clearCloseTimer(box);
      setOpen(box, panel, trigger, true);
    });

    panel.addEventListener("mouseleave", function () {
      if (!canHover.matches) return;
      scheduleClose(box, panel, trigger);
    });

    box.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        togglePanel();
      }
      if (e.key === "Escape") {
        setOpen(box, panel, trigger, false);
      }
    });
  });

  document.addEventListener("click", function (e) {
    if (!e.target.closest(".shop-price")) closeAllPanels();
  });

  /* جلوگیری از رفتن به صفحه محصول هنگام کلیک روی پنل تماس */
  document.querySelectorAll(".shop-card__footer .shop-price").forEach(function (box) {
    box.addEventListener("click", function (e) {
      e.stopPropagation();
    });
  });

  /* اگر دستگاه hover را تغییر داد (مثلاً تبلت) */
  if (canHover.addEventListener) {
    canHover.addEventListener("change", function () {
      closeAllPanels();
    });
  }
})();
