/**
 * باغ تورنگ — interactions, tools, search, filters, section focus nav
 */
(function loadNightSkyScript() {
  if (window.ToorangNightSky) return;
  if (document.querySelector('script[src*="night-sky.js"]')) return;
  var current = document.currentScript;
  var base = "js/";
  if (current && current.src) {
    base = current.src.replace(/main\.js(\?.*)?$/, "");
  } else {
    var found = document.querySelector('script[src*="main.js"]');
    if (found && found.getAttribute("src")) {
      base = found.getAttribute("src").replace(/main\.js(\?.*)?$/, "");
    }
  }
  var s = document.createElement("script");
  s.src = base + "night-sky.js";
  s.defer = true;
  document.head.appendChild(s);
})();

(function () {
  "use strict";

  const header = document.getElementById("header");
  const nav = document.getElementById("nav");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.querySelectorAll(".nav__link, .nav__sub a");
  const careTabs = document.querySelectorAll(".care-tab");
  const carePanels = document.querySelectorAll(".care-panel");
  const galleryItems = document.querySelectorAll(".gallery__item");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");
  const contactForm = document.getElementById("contactForm");
  const formSuccess = document.getElementById("formSuccess");
  const sections = document.querySelectorAll("main section[id]");
  const quickNav = document.getElementById("quickNav");
  const sideMenu = document.getElementById("sideMenu");
  const sideMenuFab = document.getElementById("sideMenuFab");
  const sideMenuOverlay = document.getElementById("sideMenuOverlay");
  const sectionFocusBar = document.getElementById("sectionFocusBar");
  const sectionFocusTitle = document.getElementById("sectionFocusTitle");

  let galleryIndex = 0;
  let visibleGallery = [];

  /* ---------- Section focus navigation ---------- */
  const SECTION_TITLES = {
    home: "صفحه اصلی و فهرست",
    about: "درباره باغ",
    owners: "مالکان باغ",
    care: "راهنمای نگهداری",
    products: "سم‌ها و کودها",
    tools: "ماشین‌حساب کود و سم",
    calendar: "تقویم مراقبتی",
    growth: "مراحل رشد درخت",
    people: "افراد موفق",
    pests: "آفات و بیماری‌ها",
    harvest: "برداشت و انبارداری",
    organic: "ارگانیک در برابر شیمیایی",
    faq: "سؤالات متداول",
    gallery: "گالری تصاویر",
    contact: "تماس و نقشه",
  };

  const VALID_SECTIONS = Object.keys(SECTION_TITLES);

  function isFocusMode() {
    return document.body.classList.contains("view-focus");
  }

  function setViewMode(mode) {
    document.body.classList.toggle("view-focus", mode === "focus");
    document.body.classList.toggle("view-all", mode === "all");
    const focusBtn = document.getElementById("viewFocusBtn");
    const allBtn = document.getElementById("viewAllBtn");
    if (focusBtn) focusBtn.classList.toggle("is-active", mode === "focus");
    if (allBtn) allBtn.classList.toggle("is-active", mode === "all");
    try {
      localStorage.setItem("toorang-view-mode", mode);
    } catch (e) { /* ignore */ }
    updateFocusBar();
    updateSideActive(document.body.getAttribute("data-active-section") || "home");
  }

  function updateFocusBar() {
    const active = document.body.getAttribute("data-active-section") || "home";
    if (!sectionFocusBar) return;
    if (isFocusMode() && active !== "home") {
      sectionFocusBar.hidden = false;
      if (sectionFocusTitle) {
        sectionFocusTitle.textContent = SECTION_TITLES[active] || active;
      }
    } else {
      sectionFocusBar.hidden = true;
    }
  }

  function updateSideActive(id) {
    document.querySelectorAll(".side-menu__link, .nav__list > li > a.nav__link").forEach(function (link) {
      const sid = link.getAttribute("data-nav-section");
      if (!sid) return;
      link.classList.toggle("is-active", sid === id || (id === "home" && sid === "home"));
    });
  }

  function closeSideMenu() {
    if (sideMenu) sideMenu.classList.remove("is-open");
    if (sideMenuFab) sideMenuFab.setAttribute("aria-expanded", "false");
    if (sideMenuOverlay) sideMenuOverlay.hidden = true;
    document.body.style.overflow = "";
  }

  function openSideMenu() {
    if (sideMenu) sideMenu.classList.add("is-open");
    if (sideMenuFab) sideMenuFab.setAttribute("aria-expanded", "true");
    if (sideMenuOverlay) sideMenuOverlay.hidden = false;
    if (window.innerWidth <= 1100) {
      document.body.style.overflow = "hidden";
    }
  }

  function goToSection(id, opts) {
    opts = opts || {};
    if (!id || VALID_SECTIONS.indexOf(id) === -1) id = "home";

    document.body.setAttribute("data-active-section", id);
    updateSideActive(id);
    updateFocusBar();

    if (isFocusMode()) {
      if (history.replaceState) {
        history.replaceState(null, "", id === "home" ? "#home" : "#" + id);
      } else {
        location.hash = id;
      }
      window.scrollTo({ top: 0, behavior: opts.instant ? "auto" : "smooth" });
    } else {
      const el = document.getElementById(id === "home" ? "home" : id);
      if (el) {
        el.scrollIntoView({ behavior: opts.instant ? "auto" : "smooth", block: "start" });
      }
      if (history.replaceState) history.replaceState(null, "", "#" + id);
    }

    closeSideMenu();
    closeNav();
  }

  function resolveHashSection() {
    var hash = (location.hash || "").replace(/^#/, "");
    if (hash === "directory") return "home";
    if (VALID_SECTIONS.indexOf(hash) !== -1) return hash;
    return "home";
  }

  document.getElementById("viewFocusBtn") &&
    document.getElementById("viewFocusBtn").addEventListener("click", function () {
      setViewMode("focus");
      goToSection(document.body.getAttribute("data-active-section") || "home");
    });

  document.getElementById("viewAllBtn") &&
    document.getElementById("viewAllBtn").addEventListener("click", function () {
      setViewMode("all");
      goToSection(document.body.getAttribute("data-active-section") || "home");
    });

  ["sideViewAllBtn", "directoryViewAllBtn", "focusAllBtn"].forEach(function (bid) {
    var b = document.getElementById(bid);
    if (b) {
      b.addEventListener("click", function () {
        setViewMode("all");
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  });

  document.getElementById("focusHomeBtn") &&
    document.getElementById("focusHomeBtn").addEventListener("click", function () {
      setViewMode("focus");
      goToSection("home");
    });

  document.addEventListener("click", function (e) {
    var navEl = e.target.closest("[data-nav-section]");
    if (!navEl) return;
    // allow real page/external links
    var href = navEl.getAttribute("href") || "";
    if (navEl.tagName === "A" && (href.indexOf("products/") === 0 || href.indexOf("shop.html") !== -1 || href.indexOf("http") === 0)) {
      return;
    }
    var sid = navEl.getAttribute("data-nav-section");
    if (!sid) return;
    e.preventDefault();
    if (!isFocusMode() && document.body.classList.contains("view-all")) {
      goToSection(sid);
      return;
    }
    if (!isFocusMode()) setViewMode("focus");
    goToSection(sid);
  });

  window.addEventListener("hashchange", function () {
    goToSection(resolveHashSection(), { instant: true });
  });

  if (sideMenuFab) {
    sideMenuFab.addEventListener("click", function () {
      if (sideMenu && sideMenu.classList.contains("is-open")) closeSideMenu();
      else openSideMenu();
    });
  }
  if (sideMenuOverlay) {
    sideMenuOverlay.addEventListener("click", closeSideMenu);
  }

  /* ---------- Header scroll ---------- */
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 12);
    if (quickNav) quickNav.classList.toggle("is-visible", window.scrollY > 420);
    if (!isFocusMode()) updateActiveNav();
  }

  function updateActiveNav() {
    const scrollPos = window.scrollY + 140;
    let current = "";
    sections.forEach(function (section) {
      if (section.offsetTop <= scrollPos) current = section.getAttribute("id");
    });
    if (current === "directory") current = "home";
    if (current) {
      document.body.setAttribute("data-active-section", current);
      updateSideActive(current);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile nav ---------- */
  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-open");
    document.body.style.overflow = "";
  }

  function openNav() {
    if (!nav || !navToggle) return;
    nav.classList.add("is-open");
    navToggle.setAttribute("aria-expanded", "true");
    document.body.classList.add("nav-open");
    document.body.style.overflow = "hidden";
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (nav.classList.contains("is-open")) closeNav();
      else openNav();
    });

    /* Close when any real menu link is tapped */
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        closeNav();
      });
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1100) closeNav();
    });
  }

  /* ---------- Submenus ---------- */
  document.querySelectorAll(".nav__sub-toggle").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      const item = btn.closest(".nav__item--has-sub");
      const open = item.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      document.querySelectorAll(".nav__item--has-sub").forEach(function (other) {
        if (other !== item) {
          other.classList.remove("is-open");
          const t = other.querySelector(".nav__sub-toggle");
          if (t) t.setAttribute("aria-expanded", "false");
        }
      });
    });
  });

  document.addEventListener("click", function (e) {
    if (!e.target.closest(".nav__item--has-sub")) {
      document.querySelectorAll(".nav__item--has-sub").forEach(function (item) {
        item.classList.remove("is-open");
      });
    }
  });

  /* ---------- Care tabs ---------- */
  careTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      const target = tab.getAttribute("data-tab");
      careTabs.forEach(function (t) {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      carePanels.forEach(function (panel) {
        const isMatch = panel.id === "panel-" + target;
        panel.classList.toggle("is-active", isMatch);
        if (isMatch) panel.removeAttribute("hidden");
        else panel.setAttribute("hidden", "");
      });
    });
  });

  /* ---------- Gallery + lightbox ---------- */
  function getVisibleGallery() {
    return Array.prototype.filter.call(galleryItems, function (item) {
      return !item.classList.contains("is-hidden") && item.offsetParent !== null;
    });
  }

  function openLightboxAt(index) {
    visibleGallery = getVisibleGallery();
    if (!visibleGallery.length || !lightbox || !lightboxImg) return;
    galleryIndex = (index + visibleGallery.length) % visibleGallery.length;
    const item = visibleGallery[galleryIndex];
    const img = item.querySelector("img");
    const cap = item.querySelector("figcaption");
    if (!img) return;
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt || "";
    if (lightboxCaption) lightboxCaption.textContent = cap ? cap.textContent : img.alt || "";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    if (lightboxImg) lightboxImg.src = "";
    document.body.style.overflow = "";
  }

  galleryItems.forEach(function (item, i) {
    item.setAttribute("tabindex", "0");
    item.setAttribute("role", "button");
    item.addEventListener("click", function () {
      visibleGallery = getVisibleGallery();
      const idx = visibleGallery.indexOf(item);
      openLightboxAt(idx >= 0 ? idx : 0);
    });
    item.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        item.click();
      }
    });
  });

  if (lightboxClose) lightboxClose.addEventListener("click", function (e) {
    e.stopPropagation();
    closeLightbox();
  });
  if (lightboxPrev) lightboxPrev.addEventListener("click", function (e) {
    e.stopPropagation();
    openLightboxAt(galleryIndex - 1);
  });
  if (lightboxNext) lightboxNext.addEventListener("click", function (e) {
    e.stopPropagation();
    openLightboxAt(galleryIndex + 1);
  });
  if (lightbox) lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeLightbox();
      closeNav();
    }
    if (lightbox && !lightbox.hidden) {
      if (e.key === "ArrowLeft") openLightboxAt(galleryIndex + 1);
      if (e.key === "ArrowRight") openLightboxAt(galleryIndex - 1);
    }
  });

  /* Gallery category filters */
  document.querySelectorAll("[data-gallery]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const cat = btn.getAttribute("data-gallery");
      document.querySelectorAll("[data-gallery]").forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
      });
      galleryItems.forEach(function (item) {
        const match = cat === "all" || item.getAttribute("data-category") === cat;
        item.classList.toggle("is-hidden", !match);
      });
    });
  });

  /* ---------- Calendar filters ---------- */
  const calendarRows = document.querySelectorAll("#careCalendar tbody tr");
  let seasonFilter = "all";
  let monthFilter = "all";

  function applyCalendarFilters() {
    calendarRows.forEach(function (row) {
      const season = row.getAttribute("data-season");
      const month = row.getAttribute("data-month");
      const seasonOk = seasonFilter === "all" || season === seasonFilter;
      const monthOk = monthFilter === "all" || month === monthFilter;
      row.hidden = !(seasonOk && monthOk);
    });
  }

  document.querySelectorAll(".calendar-filters .filter-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".calendar-filters .filter-btn").forEach(function (b) {
        b.classList.remove("is-active");
      });
      btn.classList.add("is-active");
      seasonFilter = btn.getAttribute("data-filter") || "all";
      const monthSelect = document.getElementById("monthFilter");
      if (monthSelect && seasonFilter !== "all") {
        monthSelect.value = "all";
        monthFilter = "all";
      }
      applyCalendarFilters();
    });
  });

  const monthSelect = document.getElementById("monthFilter");
  if (monthSelect) {
    monthSelect.addEventListener("change", function () {
      monthFilter = monthSelect.value;
      if (monthFilter !== "all") {
        seasonFilter = "all";
        document.querySelectorAll(".calendar-filters .filter-btn").forEach(function (b) {
          b.classList.toggle("is-active", b.getAttribute("data-filter") === "all");
        });
      }
      applyCalendarFilters();
    });
  }

  /* ---------- Fertilizer / pesticide calculator ---------- */
  /**
   * Base amounts are for a mature ~8–10 year tree.
   * Scale by age factor and multiply by tree count.
   */
  const calcMaterials = [
    {
      id: "manure",
      name: "کود حیوانی پوسیده",
      type: "fert",
      unit: "کیلوگرم",
      base: 20,
      href: "products/manure.html",
      note: "زمستان (بهمن–اسفند)",
    },
    {
      id: "vermicompost",
      name: "ورمی‌کمپوست",
      type: "fert",
      unit: "کیلوگرم",
      base: 7,
      href: "products/vermicompost.html",
      note: "زمستان / بهار",
    },
    {
      id: "urea",
      name: "اوره",
      type: "fert",
      unit: "گرم",
      base: 150,
      href: "products/urea.html",
      note: "فروردین–اردیبهشت",
    },
    {
      id: "npk",
      name: "کود کامل NPK",
      type: "fert",
      unit: "گرم",
      base: 200,
      href: "products/npk.html",
      note: "بهار",
    },
    {
      id: "potassium",
      name: "سولفات پتاسیم",
      type: "fert",
      unit: "گرم",
      base: 150,
      href: "products/potassium-sulfate.html",
      note: "خرداد–شهریور",
    },
    {
      id: "calcium",
      name: "کود کلسیم (محلول‌پاشی)",
      type: "fert",
      unit: "نوبت محلول‌پاشی",
      base: 2,
      href: "products/calcium.html",
      note: "خرداد–مرداد · طبق برچسب",
      perTreeFixed: true,
    },
    {
      id: "volk",
      name: "روغن ولک",
      type: "pest",
      unit: "لیتر محلول ۲٪",
      base: 3,
      href: "products/volk-oil.html",
      note: "بهمن–اسفند · پوشش تاج",
    },
    {
      id: "copper",
      name: "قارچ‌کش مسی",
      type: "pest",
      unit: "گرم (تقریبی ماده تجاری)",
      base: 40,
      href: "products/copper.html",
      note: "همراه سم زمستانه · طبق برچسب",
    },
    {
      id: "soap",
      name: "صابون کشاورزی",
      type: "pest",
      unit: "لیتر محلول",
      base: 2.5,
      href: "products/agri-soap.html",
      note: "بهار در صورت شته",
    },
  ];

  function ageFactor(age) {
    if (age <= 2) return 0.25;
    if (age <= 4) return 0.45;
    if (age <= 7) return 0.75;
    if (age <= 15) return 1;
    return 1.15;
  }

  function formatAmount(value, unit) {
    if (unit.indexOf("نوبت") !== -1) return Math.max(1, Math.round(value)) + " " + unit;
    if (unit.indexOf("کیلو") !== -1) return (Math.round(value * 10) / 10).toLocaleString("fa-IR") + " " + unit;
    if (unit.indexOf("لیتر") !== -1) return (Math.round(value * 10) / 10).toLocaleString("fa-IR") + " " + unit;
    return Math.round(value).toLocaleString("fa-IR") + " " + unit;
  }

  function runCalculator() {
    const ageEl = document.getElementById("treeAge");
    const countEl = document.getElementById("treeCount");
    const typeEl = document.getElementById("calcType");
    const results = document.getElementById("calcResults");
    if (!ageEl || !countEl || !results) return;

    const age = Math.min(40, Math.max(1, parseInt(ageEl.value, 10) || 1));
    const count = Math.min(5000, Math.max(1, parseInt(countEl.value, 10) || 1));
    const type = typeEl ? typeEl.value : "all";
    const factor = ageFactor(age);

    const items = calcMaterials.filter(function (m) {
      return type === "all" || m.type === type;
    });

    let html = '<div class="calc-summary">';
    html += "<p>برای <strong>" + count.toLocaleString("fa-IR") + " درخت</strong> با سن حدود <strong>" + age.toLocaleString("fa-IR") + " سال</strong> (ضریب سن: " + factor.toLocaleString("fa-IR") + ")</p>";
    html += "</div><div class='calc-table-wrap'><table class='calc-table'><thead><tr><th>ماده</th><th>مقدار تقریبی کل</th><th>زمان / نکته</th></tr></thead><tbody>";

    items.forEach(function (m) {
      let total;
      if (m.perTreeFixed) {
        total = m.base; // spray rounds per season, not scaled by count heavily
        total = m.base;
      } else {
        total = m.base * factor * count;
      }
      const display = m.perTreeFixed
        ? m.base.toLocaleString("fa-IR") + " " + m.unit + " (به ازای برنامه هر درخت)"
        : formatAmount(total, m.unit);

      html += "<tr><td><a class='product-link' href='" + m.href + "'>" + m.name + "</a></td>";
      html += "<td><strong>" + display + "</strong></td>";
      html += "<td>" + m.note + "</td></tr>";
    });

    html += "</tbody></table></div>";
    html += '<p class="calc-disclaimer">این اعداد نقطهٔ شروع آموزشی‌اند؛ همیشه برچسب محصول و شرایط باغ را مبنا قرار دهید.</p>';
    results.innerHTML = html;
  }

  const calcBtn = document.getElementById("calcBtn");
  if (calcBtn) calcBtn.addEventListener("click", runCalculator);

  /* ---------- Site search ---------- */
  const searchIndex = [];

  function buildSearchIndex() {
    searchIndex.length = 0;

    document.querySelectorAll("a.product-link, a.cal-link").forEach(function (a) {
      const text = (a.textContent || "").trim();
      if (!text || text.length < 2) return;
      searchIndex.push({
        title: text,
        desc: "سم / کود",
        href: a.getAttribute("href"),
        keywords: text,
      });
    });

    document.querySelectorAll(".pest-card, [data-pest-name]").forEach(function (el) {
      var title = el.getAttribute("data-pest-name") || "";
      var en = el.getAttribute("data-pest-en") || "";
      if (!title) {
        var h = el.querySelector(".pest-card__title, h1, h3");
        title = h ? h.textContent.trim() : "";
      }
      if (!title) return;
      var enEl = el.querySelector(".pest-card__en, .product-detail__en");
      if (!en && enEl) en = enEl.textContent.trim();
      var href = el.getAttribute("href") || (el.tagName === "ARTICLE" ? window.location.pathname : "");
      if (el.classList.contains("pest-detail") || el.getAttribute("data-pest-name")) {
        href = href || window.location.href;
      }
      searchIndex.push({
        title: title,
        desc: en || "سموم",
        href: href,
        keywords: (el.getAttribute("data-search") || "") + " " + title + " " + en + " سم pesticide",
      });
    });

    /* JSON تعبیه‌شده در صفحه سم‌ها */
    var pestDataEl = document.getElementById("pesticideSearchData");
    if (pestDataEl) {
      try {
        var pestList = JSON.parse(pestDataEl.textContent || "[]");
        pestList.forEach(function (p) {
          searchIndex.push({
            title: p.title,
            desc: p.desc || p.en || "سموم",
            href: p.href,
            keywords: (p.keywords || "") + " " + (p.en || "") + " " + p.title,
          });
        });
      } catch (e) { /* ignore */ }
    }

    document.querySelectorAll(".pest-id-card").forEach(function (card) {
      const h = card.querySelector("h3");
      if (!h) return;
      searchIndex.push({
        title: h.textContent.trim(),
        desc: "شناسایی آفت / بیماری",
        href: "#pests",
        keywords: (card.getAttribute("data-search") || "") + " " + h.textContent,
      });
    });

    document.querySelectorAll(".faq-item").forEach(function (item) {
      const s = item.querySelector("summary");
      if (!s) return;
      searchIndex.push({
        title: s.textContent.trim(),
        desc: "سؤالات متداول",
        href: "#faq",
        keywords: (item.getAttribute("data-search") || "") + " " + s.textContent,
      });
    });

    /* مسیر پایه نسبت به ریشه سایت (برای صفحات تو در تو) */
    var pathBase = "";
    var mainScript = document.querySelector('script[src*="main.js"]');
    if (mainScript && (mainScript.getAttribute("src") || "").indexOf("../") === 0) {
      pathBase = "../";
    }
    function rootHref(path) {
      if (!path) return path;
      if (path.charAt(0) === "#" || path.indexOf("http") === 0) return path;
      return pathBase + path;
    }

    const staticEntries = [
      { title: "ماشین‌حساب کود و سم", desc: "ابزار باغدار", href: rootHref("index.html#tools"), keywords: "ماشین حساب کود سم مقدار درخت" },
      { title: "تقویم مراقبتی سالانه", desc: "برنامه‌ریزی", href: rootHref("index.html#calendar"), keywords: "تقویم ماه فصل آبیاری هرس" },
      { title: "راهنمای نگهداری", desc: "مراقبت", href: rootHref("index.html#care"), keywords: "آبیاری کود هرس سمپاشی فصلی" },
      { title: "برداشت و انبارداری", desc: "پس از برداشت", href: rootHref("index.html#harvest"), keywords: "برداشت انبار نگهداری میوه" },
      { title: "ارگانیک در برابر شیمیایی", desc: "مقایسه روش‌ها", href: rootHref("index.html#organic"), keywords: "ارگانیک شیمیایی IPM" },
      { title: "تماس و نقشه باغ", desc: "آرش و جواد بارانی", href: rootHref("index.html#contact"), keywords: "تماس نقشه آرش جواد بارانی تلفن تلگرام" },
      { title: "مالکان باغ", desc: "اعتماد", href: rootHref("index.html#owners"), keywords: "مالک آرش جواد بارانی" },
      { title: "گالری تصاویر", desc: "تصاویر", href: rootHref("index.html#gallery"), keywords: "گالری عکس باغ میوه" },
      { title: "مراحل رشد درخت انار", desc: "از نهال تا باردهی", href: rootHref("index.html#growth"), keywords: "نهال رشد باردهی سن درخت" },
      { title: "تلگرام باغ تورنگ", desc: "@kovid_zist", href: "https://t.me/kovid_zist", keywords: "تلگرام kovid_zist پیام" },
      { title: "فروشگاه باغ تورنگ", desc: "نهال و محصولات", href: rootHref("shop.html"), keywords: "فروشگاه نهال انار انجیر گل ساعتی پشن فروت سپیدار صنوبر" },
      { title: "فهرست سم‌ها", desc: "حشره‌کش، قارچ‌کش، کنه‌کش، ارگانیک", href: rootHref("pesticides.html"), keywords: "سم سموم pesticide حشره‌کش قارچ‌کش کنه‌کش ارگانیک ولک" },
      { title: "امامکتین بنزوات", desc: "حشره‌کش", href: rootHref("pesticides/emamectin-benzoate.html"), keywords: "Emamectin benzoate امامکتین کرم گلوگاه" },
      { title: "اسپینوساد", desc: "حشره‌کش", href: rootHref("pesticides/spinosad.html"), keywords: "Spinosad اسپینوساد" },
      { title: "کلرانترانیلیپرول", desc: "حشره‌کش", href: rootHref("pesticides/chlorantraniliprole.html"), keywords: "Chlorantraniliprole کلرانترانیلیپرول" },
      { title: "لامبدا سای‌هالوترین", desc: "حشره‌کش", href: rootHref("pesticides/lambda-cyhalothrin.html"), keywords: "Lambda-cyhalothrin لامبدا" },
      { title: "سایپرمترین", desc: "حشره‌کش", href: rootHref("pesticides/cypermethrin.html"), keywords: "Cypermethrin سایپرمترین" },
      { title: "دلتامترین", desc: "حشره‌کش", href: rootHref("pesticides/deltamethrin.html"), keywords: "Deltamethrin دلتامترین" },
      { title: "ایمیداکلوپرید", desc: "حشره‌کش", href: rootHref("pesticides/imidacloprid.html"), keywords: "Imidacloprid ایمیداکلوپرید شته" },
      { title: "استامی‌پرید", desc: "حشره‌کش", href: rootHref("pesticides/acetamiprid.html"), keywords: "Acetamiprid استامیپرید" },
      { title: "تیامتوکسام", desc: "حشره‌کش", href: rootHref("pesticides/thiamethoxam.html"), keywords: "Thiamethoxam تیامتوکسام" },
      { title: "اسپیروتترامات", desc: "حشره‌کش", href: rootHref("pesticides/spirotetramat.html"), keywords: "Spirotetramat اسپیروتترامات شپشک" },
      { title: "آباکمتین", desc: "حشره‌کش / کنه‌کش", href: rootHref("pesticides/abamectin.html"), keywords: "Abamectin آباکمتین کنه" },
      { title: "مانکوزب", desc: "قارچ‌کش", href: rootHref("pesticides/mancozeb.html"), keywords: "Mancozeb مانکوزب" },
      { title: "اکسی‌کلرور مس", desc: "قارچ‌کش", href: rootHref("pesticides/copper-oxychloride.html"), keywords: "Copper oxychloride مس اکسیکلرور" },
      { title: "کاربندازیم", desc: "قارچ‌کش", href: rootHref("pesticides/carbendazim.html"), keywords: "Carbendazim کاربندازیم" },
      { title: "پروپیکونازول", desc: "قارچ‌کش", href: rootHref("pesticides/propiconazole.html"), keywords: "Propiconazole پروپیکونازول" },
      { title: "آزوکسی‌استروبین", desc: "قارچ‌کش", href: rootHref("pesticides/azoxystrobin.html"), keywords: "Azoxystrobin آزوکسیاستروبین" },
      { title: "تیوفانات متیل", desc: "قارچ‌کش", href: rootHref("pesticides/thiophanate-methyl.html"), keywords: "Thiophanate-methyl تیوفانات" },
      { title: "فوزتیل آلومینیوم", desc: "قارچ‌کش", href: rootHref("pesticides/fosetyl-al.html"), keywords: "Fosetyl-Al فوزتیل" },
      { title: "هگزیتیازوکس", desc: "کنه‌کش", href: rootHref("pesticides/hexythiazox.html"), keywords: "Hexythiazox هگزیتیازوکس کنه" },
      { title: "اسپیرو دیکلوفن", desc: "کنه‌کش", href: rootHref("pesticides/spirodiclofen.html"), keywords: "Spirodiclofen اسپیرو دیکلوفن" },
      { title: "فنپیروکسیمیت", desc: "کنه‌کش", href: rootHref("pesticides/fenpyroximate.html"), keywords: "Fenpyroximate فنپیروکسیمیت" },
      { title: "روغن ولک", desc: "کم‌خطر / ارگانیک", href: rootHref("pesticides/volk-oil.html"), keywords: "Volck oil روغن ولک زمستانه" },
      { title: "عصاره چریش", desc: "کم‌خطر / ارگانیک", href: rootHref("pesticides/neem-oil.html"), keywords: "Neem oil Azadirachtin چریش نیم" },
      { title: "باسیلوس تورینجینسیس", desc: "کم‌خطر / ارگانیک", href: rootHref("pesticides/bacillus-thuringiensis.html"), keywords: "Bt Bacillus thuringiensis باسیلوس" },
      { title: "صابون‌های حشره‌کش", desc: "کم‌خطر / ارگانیک", href: rootHref("pesticides/insecticidal-soap.html"), keywords: "Insecticidal soap صابون کشاورزی" },
    ];
    staticEntries.forEach(function (e) {
      searchIndex.push(e);
    });
  }

  function normalize(str) {
    return (str || "")
      .toString()
      .toLowerCase()
      .replace(/ي/g, "ی")
      .replace(/ك/g, "ک")
      .replace(/\s+/g, " ")
      .trim();
  }

  function runSearch(query, resultsEl) {
    if (!resultsEl) return;
    const q = normalize(query);
    if (q.length < 2) {
      resultsEl.hidden = true;
      resultsEl.innerHTML = "";
      return;
    }

    const seen = {};
    const matches = [];
    searchIndex.forEach(function (item) {
      const hay = normalize(item.title + " " + item.keywords + " " + item.desc);
      if (hay.indexOf(q) === -1) return;
      const key = item.title + "|" + item.href;
      if (seen[key]) return;
      seen[key] = true;
      matches.push(item);
    });

    if (!matches.length) {
      resultsEl.hidden = false;
      resultsEl.innerHTML = '<div class="search-empty">موردی یافت نشد.</div>';
      return;
    }

    resultsEl.hidden = false;
    resultsEl.innerHTML = matches
      .slice(0, 8)
      .map(function (m) {
        return (
          '<a class="search-result" href="' +
          m.href +
          '" role="option"><strong>' +
          m.title +
          "</strong><span>" +
          m.desc +
          "</span></a>"
        );
      })
      .join("");

    resultsEl.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function (e) {
        resultsEl.hidden = true;
        closeNav();
        var href = a.getAttribute("href") || "";
        if (href.charAt(0) === "#") {
          e.preventDefault();
          var sid = href.slice(1);
          if (sid === "directory") sid = "home";
          if (VALID_SECTIONS.indexOf(sid) !== -1) {
            if (!isFocusMode()) setViewMode("focus");
            goToSection(sid);
          }
        }
      });
    });
  }

  buildSearchIndex();

  function wireSearch(inputId, resultsId) {
    const input = document.getElementById(inputId);
    const results = resultsId ? document.getElementById(resultsId) : document.getElementById("searchResults");
    if (!input) return;

    input.addEventListener("input", function () {
      const box = results || document.getElementById("searchResults");
      runSearch(input.value, box);
    });
    input.addEventListener("focus", function () {
      if (input.value.length >= 2) runSearch(input.value, results || document.getElementById("searchResults"));
    });
  }

  wireSearch("siteSearch", "searchResults");
  wireSearch("siteSearchMobile", "searchResults");

  // Mobile search writes into main results panel if present in header
  const mobileSearch = document.getElementById("siteSearchMobile");
  if (mobileSearch) {
    let mobileBox = document.getElementById("searchResultsMobile");
    if (!mobileBox) {
      mobileBox = document.createElement("div");
      mobileBox.id = "searchResultsMobile";
      mobileBox.className = "search-results search-results--mobile";
      mobileBox.hidden = true;
      const wrap = mobileSearch.parentElement;
      if (wrap) wrap.appendChild(mobileBox);
    }
    mobileSearch.addEventListener("input", function () {
      runSearch(mobileSearch.value, mobileBox);
    });
  }

  document.addEventListener("click", function (e) {
    if (!e.target.closest(".header-search") && !e.target.closest(".nav-mobile-search")) {
      const r = document.getElementById("searchResults");
      if (r) r.hidden = true;
      const rm = document.getElementById("searchResultsMobile");
      if (rm) rm.hidden = true;
    }
  });

  /* ---------- Contact form ---------- */
  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (formSuccess) formSuccess.hidden = false;
      contactForm.reset();
      setTimeout(function () {
        if (formSuccess) formSuccess.hidden = true;
      }, 5000);
    });
  }

  /* ---------- Reveal animations ---------- */
  if ("IntersectionObserver" in window) {
    const revealEls = document.querySelectorAll(
      ".section__header, .product-card, .person-card, .pest-id-card, .info-block, .owner-card, .faq-item, .care-panel, .calculator, .about__grid, .growth-stage, .directory-card"
    );
    revealEls.forEach(function (el) {
      el.classList.add("reveal");
    });
    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  }

  if (document.body.classList.contains("page-product") && header) {
    header.classList.add("is-scrolled");
  }

  /* ---------- Dark mode ---------- */
  function applyTheme(theme) {
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    var meta = document.getElementById("metaThemeColor");
    if (meta) meta.setAttribute("content", theme === "dark" ? "#05060f" : "#9b1b30");
    try {
      localStorage.setItem("toorang-theme", theme);
    } catch (e) { /* ignore */ }
    if (window.ToorangNightSky && typeof window.ToorangNightSky.sync === "function") {
      window.ToorangNightSky.sync();
    }
  }

  (function initTheme() {
    var theme = "light";
    try {
      var saved = localStorage.getItem("toorang-theme");
      if (saved === "dark" || saved === "light") theme = saved;
      else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) theme = "dark";
    } catch (e) { /* ignore */ }
    applyTheme(theme);
  })();

  var themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var isDark = document.documentElement.getAttribute("data-theme") === "dark";
      applyTheme(isDark ? "light" : "dark");
    });
  }

  /* ---------- Floating contact dock ---------- */
  var floatToggle = document.getElementById("floatDockToggle");
  var floatMenu = document.getElementById("floatDockMenu");
  if (floatToggle && floatMenu) {
    floatToggle.addEventListener("click", function () {
      var open = floatMenu.hidden;
      floatMenu.hidden = !open;
      floatToggle.setAttribute("aria-expanded", open ? "true" : "false");
      floatToggle.classList.toggle("is-open", open);
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest("#floatDock")) {
        floatMenu.hidden = true;
        floatToggle.setAttribute("aria-expanded", "false");
        floatToggle.classList.remove("is-open");
      }
    });
  }

  /* ---------- PWA ---------- */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js").catch(function () { /* offline ok */ });
    });
  }

  var deferredPrompt = null;
  var pwaToast = document.getElementById("pwaToast");
  var pwaInstallBtn = document.getElementById("pwaInstallBtn");
  var pwaToastClose = document.getElementById("pwaToastClose");

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredPrompt = e;
    if (pwaToast) {
      try {
        if (localStorage.getItem("toorang-pwa-dismissed") === "1") return;
      } catch (err) { /* ignore */ }
      pwaToast.hidden = false;
    }
  });

  if (pwaInstallBtn) {
    pwaInstallBtn.addEventListener("click", function () {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      deferredPrompt.userChoice.finally(function () {
        deferredPrompt = null;
        if (pwaToast) pwaToast.hidden = true;
      });
    });
  }
  if (pwaToastClose) {
    pwaToastClose.addEventListener("click", function () {
      if (pwaToast) pwaToast.hidden = true;
      try {
        localStorage.setItem("toorang-pwa-dismissed", "1");
      } catch (e) { /* ignore */ }
    });
  }

  /* Init view mode after all helpers exist */
  (function initViewMode() {
    if (document.body.classList.contains("page-product")) return;
    if (!document.getElementById("sideMenu")) return;
    var mode = "focus";
    try {
      var saved = localStorage.getItem("toorang-view-mode");
      if (saved === "all" || saved === "focus") mode = saved;
    } catch (e) { /* ignore */ }
    setViewMode(mode);
    goToSection(resolveHashSection(), { instant: true });
  })();
})();
