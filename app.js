/**
 * S.R.S Thavudu Mill — Interactive Application Logic
 * Zero external dependencies • Accessible • Mobile-First • EN / தமிழ்
 */
(() => {
  "use strict";

  const DATA = window.SHOP_DATA;
  if (!DATA) return;

  const STORAGE_LANG_KEY = "srs_thavudu_lang";
  const STORAGE_PREORDERS_KEY = "srs_thavudu_preorders";

  let currentLang = getSavedLang();
  let activeCategory = "all";
  let searchQuery = "";
  let productViewMode = "cards"; // "cards" | "table"

  // Pre-order interactive state
  let poState = {
    activeTab: "preorder", // "preorder" | "bulk"
    productId: DATA.products[0]?.id || "",
    pack: "bag50",         // "bag50" | "bag25" | "kg"
    qty: 2,
    fulfill: "pickup",     // "pickup" | "delivery"
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function getSavedLang() {
    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY);
      if (saved === "en" || saved === "ta") return saved;
    } catch (_) {
      /* ignore storage errors */
    }
    return "en";
  }

  function t(key) {
    return (DATA.i18n[currentLang] && DATA.i18n[currentLang][key]) || DATA.i18n.en[key] || "";
  }

  function loc(obj, baseKey) {
    return currentLang === "ta" ? obj[`${baseKey}Ta`] : obj[`${baseKey}En`];
  }

  function buildWhatsAppUrl(message) {
    const digits = String(DATA.contact.whatsappDigits || "").replace(/\D/g, "");
    return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function formatINR(num) {
    return `₹${Math.round(num).toLocaleString("en-IN")}`;
  }

  /* ========================================================================
     Centralized Media Binding & Automatic Graceful Image Fallbacks
     ======================================================================== */
  function attachFallback(img, fallbackSrc) {
    if (!img || img.dataset.fallbackBound === "1") return;
    img.dataset.fallbackBound = "1";
    img.addEventListener("error", () => {
      if (img.dataset.fallbackUsed === "1") return;
      img.dataset.fallbackUsed = "1";
      img.src = fallbackSrc;
    });
  }

  function bindMediaAssets() {
    const media = DATA.media || {};
    const logoSrc = media.logo || media.defaultLogoFallback;
    const logoFallback = media.defaultLogoFallback;
    const defaultProd = media.defaultProductImage;

    $$("[data-media-logo]").forEach((img) => {
      img.src = logoSrc;
      attachFallback(img, logoFallback);
    });

    const heroImg = $("#hero-banner-img");
    if (heroImg && media.heroBanner) {
      heroImg.src = media.heroBanner;
      attachFallback(heroImg, defaultProd);
    }

    const storefrontImg = $("#storefront-img");
    if (storefrontImg && media.storefront) {
      storefrontImg.src = media.storefront;
      attachFallback(storefrontImg, defaultProd);
    }
  }

  function bindProductFallbacks(root = document) {
    const fallback = DATA.media?.defaultProductImage || "";
    if (!fallback) return;
    $$("[data-product-img]", root).forEach((img) => attachFallback(img, fallback));
  }

  /* ========================================================================
     Toast Notifications
     ======================================================================== */
  let toastTimer = null;
  function showToast(msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2800);
  }

  /* ========================================================================
     Contact Details, Links & Live IST Open / Closed Status
     ======================================================================== */
  function syncContactInfo() {
    const info = window.shopInfo || DATA.contact;
    const phoneHref = `tel:${info.phoneHref || DATA.contact.phoneHref}`;
    const phoneDisplay = info.phoneDisplay || DATA.contact.phoneDisplay;
    const waDisplay = info.whatsappDisplay || DATA.contact.whatsappDisplay || phoneDisplay;

    $$("[data-phone-link]").forEach((a) => a.setAttribute("href", phoneHref));
    $$("[data-phone-text]").forEach((el) => {
      el.textContent = phoneDisplay;
    });
    $$("[data-wa-text]").forEach((el) => {
      el.textContent = waDisplay;
    });

    const shopName = currentLang === "ta" ? DATA.brand.nameTa : DATA.brand.nameEn;
    const shopTag = currentLang === "ta" ? DATA.brand.taglineTa : DATA.brand.taglineEn;
    const cName = $("#contact-shop-name");
    const cTag = $("#contact-shop-tagline");
    if (cName) cName.textContent = shopName;
    if (cTag) cTag.textContent = shopTag;

    ["#shop-email-link", "#footer-email-link"].forEach((sel) => {
      const a = $(sel);
      if (a) {
        a.href = `mailto:${DATA.contact.email}`;
        a.textContent = DATA.contact.email;
      }
    });

    ["#directions-link", "#bottom-map-link"].forEach((sel) => {
      const a = $(sel);
      if (a) a.href = DATA.contact.googleMapsUrl;
    });

    const mapIframe = $("#google-map-iframe");
    if (mapIframe) {
      mapIframe.src =
        DATA.contact.mapEmbedUrl ||
        `https://maps.google.com/maps?q=${encodeURIComponent(DATA.contact.mapQuery)}&t=&z=13&ie=UTF8&iwloc=&output=embed`;
    }

    const defaultWaMsg =
      currentLang === "ta"
        ? "வணக்கம்! எஸ்.ஆர்.எஸ் தவுடு மில்லில் இன்றைய விலை மற்றும் இருப்பு விவரம் அறிய விரும்புகிறேன்."
        : "Hello! I would like to know today's rates and stock availability at S.R.S Thavudu Mill.";
    const waUrl = buildWhatsAppUrl(defaultWaMsg);

    ["#contact-wa-link", "#contact-wa-text-link", "#footer-wa-link", "#mobile-wa-link", "#bottom-wa-link"].forEach(
      (sel) => {
        const a = $(sel);
        if (a) a.href = waUrl;
      }
    );

    const addressEl = $("#shop-address-text");
    const landmarkEl = $("#shop-landmark-text");
    const footerAddr = $("#footer-address-short");
    if (addressEl) addressEl.textContent = currentLang === "ta" ? DATA.contact.addressTa : DATA.contact.addressEn;
    if (landmarkEl) landmarkEl.textContent = currentLang === "ta" ? DATA.contact.landmarkTa : DATA.contact.landmarkEn;
    if (footerAddr) {
      footerAddr.textContent =
        currentLang === "ta"
          ? DATA.contact.addressTa.split(",").slice(0, 3).join(", ")
          : DATA.contact.addressEn.split(",").slice(0, 3).join(", ");
    }

    renderHoursAndStatus();
  }

  function isShopOpenNow() {
    try {
      const now = new Date();
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: DATA.hours.timezone || "Asia/Kolkata",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).formatToParts(now);

      const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
      const dayLookup = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      const dayIdx = dayLookup[map.weekday];
      const minsNow = (parseInt(map.hour, 10) % 24) * 60 + parseInt(map.minute, 10);

      const entry = DATA.hours.schedule.find((s) => s.days.includes(dayIdx));
      if (!entry) return false;

      const [oh, om] = entry.open.split(":").map(Number);
      const [ch, cm] = entry.close.split(":").map(Number);
      return minsNow >= oh * 60 + om && minsNow < ch * 60 + cm;
    } catch (_) {
      return true;
    }
  }

  function renderHoursAndStatus() {
    const hoursList = $("#hours-list");
    if (hoursList) {
      hoursList.innerHTML = DATA.hours.schedule
        .map(
          (row) =>
            `<li><span>${escapeHtml(loc(row, "label"))}</span><strong>${escapeHtml(row.timeText)}</strong></li>`
        )
        .join("");
    }

    const open = isShopOpenNow();
    const pill = $("#live-status-pill");
    const statusText = $("#live-status-text");
    if (pill && statusText) {
      pill.classList.toggle("is-closed", !open);
      statusText.textContent = open ? t("openNow") : t("closedNow");
    }
  }

  /* ========================================================================
     Language Switching (EN ↔ தமிழ்)
     ======================================================================== */
  function applyLanguage(lang, animate = false) {
    if (lang !== "en" && lang !== "ta") return;
    currentLang = lang;
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch (_) {
      /* ignore */
    }

    const updateDom = () => {
      document.documentElement.lang = lang;
      document.title = t("pageTitle");

      const brandName = lang === "ta" ? DATA.brand.nameTa : DATA.brand.nameEn;
      const brandTag = lang === "ta" ? DATA.brand.taglineTa : DATA.brand.taglineEn;
      ["#header-brand-name", "#mobile-brand-name", "#footer-brand-name", "#footer-copyright-brand"].forEach((sel) => {
        const el = $(sel);
        if (el) el.textContent = brandName;
      });
      ["#header-brand-sub", "#footer-brand-sub"].forEach((sel) => {
        const el = $(sel);
        if (el) el.textContent = brandTag;
      });

      $$(".lang-toggle").forEach((group) => group.setAttribute("data-lang", lang));
      $$("[data-set-lang]").forEach((btn) => {
        const active = btn.dataset.setLang === lang;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", String(active));
      });

      $$("[data-i18n]").forEach((el) => {
        const key = el.getAttribute("data-i18n");
        const value = t(key);
        if (value) el.textContent = value;
      });

      // Placeholders & ARIA
      const setPH = (sel, key) => {
        const el = $(sel);
        if (el) el.placeholder = t(key);
      };
      setPH("#product-search", "searchPlaceholder");
      setPH("#inq-name", "placeholderName");
      setPH("#inq-phone", "placeholderPhone");
      setPH("#inq-message", "placeholderMessage");
      setPH("#po-name", "placeholderName");
      setPH("#po-phone", "placeholderPhone");
      setPH("#po-address", "poAddressPlaceholder");
      setPH("#bk-name", "bkNamePlaceholder");
      setPH("#bk-phone", "placeholderPhone");
      setPH("#bk-location", "bkLocationPlaceholder");
      setPH("#bk-notes", "bkNotesPlaceholder");

      $("#open-menu-btn")?.setAttribute("aria-label", t("menuLabel"));
      $("#close-menu-btn")?.setAttribute("aria-label", t("closeMenuLabel"));
      $("#chat-close-btn")?.setAttribute("aria-label", t("chatClose"));
      const chatLangMini = $("#chat-lang-switch");
      if (chatLangMini) chatLangMini.textContent = lang === "en" ? "தமிழ்" : "EN";

      syncAnnouncementBar();
      syncContactInfo();
      syncRatesUpdatedBanner();
      renderCategories();
      renderProducts();
      populateInquirySelect();
      populatePreorderControls();
      updatePreorderSummary();
      populateBulkControls();
      updateVideoCaptionsAndChapters();
      renderChatOptions();
      syncChatbotUI();
    };

    if (animate) {
      document.body.classList.add("lang-switching");
      setTimeout(() => {
        updateDom();
        requestAnimationFrame(() => {
          document.body.classList.remove("lang-switching");
        });
      }, 120);
    } else {
      updateDom();
    }
  }

  function setupLanguageToggles() {
    $$("[data-set-lang]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.setLang;
        if (target !== currentLang) applyLanguage(target, true);
      });
    });

    $("#chat-lang-switch")?.addEventListener("click", () => {
      applyLanguage(currentLang === "en" ? "ta" : "en", true);
    });
  }

  /* ========================================================================
     Header Scroll State, Scroll-Spy & Mobile Dialog Navigation
     ======================================================================== */
  function setupNavigation() {
    const header = $(".site-header");
    const onScroll = () => {
      header?.classList.toggle("scrolled", window.scrollY > 16);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const dialog = $("#mobile-nav-dialog");
    const openBtn = $("#open-menu-btn");
    const closeBtn = $("#close-menu-btn");

    const openDialog = () => {
      if (!dialog) return;
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
      openBtn?.setAttribute("aria-expanded", "true");
    };

    const closeDialog = () => {
      if (!dialog) return;
      if (typeof dialog.close === "function" && dialog.open) dialog.close();
      else dialog.removeAttribute("open");
      openBtn?.setAttribute("aria-expanded", "false");
    };

    openBtn?.addEventListener("click", openDialog);
    closeBtn?.addEventListener("click", closeDialog);
    dialog?.addEventListener("close", () => openBtn?.setAttribute("aria-expanded", "false"));
    dialog?.addEventListener("click", (e) => {
      if (e.target === dialog) closeDialog();
    });
    $$("[data-close-menu]").forEach((el) => el.addEventListener("click", closeDialog));

    const sections = ["home", "products", "preorder", "video", "location", "contact"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
      const spy = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((e) => e.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
          if (!visible) return;
          const id = visible.target.id;
          $$(".desktop-nav .nav-link").forEach((link) => {
            link.classList.toggle("active", link.dataset.section === id);
          });
        },
        { rootMargin: "-35% 0px -50% 0px", threshold: [0.1, 0.35, 0.6] }
      );
      sections.forEach((s) => spy.observe(s));
    }
  }

  /* ========================================================================
     Scroll Reveal Animations
     ======================================================================== */
  function setupReveals() {
    const els = $$(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
    );

    els.forEach((el) => observer.observe(el));
  }

  /* ========================================================================
     Products Catalog (Filter, Search, Cards / Rate Table, Pre-Order Link)
     ======================================================================== */
  function renderCategories() {
    const container = $("#category-pills");
    if (!container) return;
    container.innerHTML = DATA.categories
      .map((cat) => {
        const active = cat.id === activeCategory;
        return `<button type="button" role="tab" aria-selected="${active}" class="cat-pill${active ? " active" : ""}" data-cat="${escapeHtml(cat.id)}">${escapeHtml(loc(cat, "label"))}</button>`;
      })
      .join("");

    $$(".cat-pill", container).forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.dataset.cat;
        renderCategories();
        renderProducts();
      });
    });
  }

  function getFilteredProducts() {
    const q = searchQuery.trim().toLowerCase();
    return DATA.products.filter((p) => {
      const catOk = activeCategory === "all" || p.category === activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      const hay = [p.nameEn, p.nameTa, p.localHint, p.descEn, p.descTa, p.useEn, p.useTa]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }

  function productWaUrl(product) {
    const name = loc(product, "name");
    const msg =
      currentLang === "ta"
        ? `வணக்கம்! "${name}" (₹${product.ratePerKg} / கிலோ | 50 கிலோ மூட்டை ₹${product.bagRate}) இன்றைய விலை மற்றும் ஆர்டர் விவரம் தெரிவிக்கவும்.`
        : `Hello! I'd like to ask today's exact rate for "${name}" (Indicative: ₹${product.ratePerKg}/kg | ${product.bagLabelEn}: ₹${product.bagRate}).`;
    return buildWhatsAppUrl(msg);
  }

  function jumpToPreorderWithProduct(productId, tab = "preorder") {
    if (productId) trackAnonymous("product_view", productId);
    switchPreorderTab(tab);
    if (productId) {
      poState.productId = productId;
      const sel = $("#po-product");
      if (sel) sel.value = productId;
      updatePreorderSummary();
    }
    const section = $("#preorder");
    section?.scrollIntoView({ behavior: "smooth", block: "start" });
    const summary = $(".po-summary-card");
    if (summary && tab === "preorder") {
      summary.classList.remove("preorder-highlight");
      void summary.offsetWidth;
      summary.classList.add("preorder-highlight");
    }
  }

  function syncAnnouncementBar() {
    const bar = $("#announcement-bar");
    const ann = window.announcementData;
    if (!bar) return;
    const text = ann && ann.enabled ? (currentLang === "ta" ? ann.textTa : ann.textEn) : "";
    if (text && text.trim()) {
      bar.textContent = text.trim();
      bar.hidden = false;
    } else {
      bar.textContent = "";
      bar.hidden = true;
    }
  }

  function syncRatesUpdatedBanner() {
    const meta = window.ratesMeta;
    const labelEl = $("#rates-updated-label");
    const valEl = $("#rates-updated-value");
    if (!meta || !labelEl || !valEl) return;
    labelEl.textContent = currentLang === "ta" ? meta.lastUpdatedLabelTa : meta.lastUpdatedLabelEn;
    valEl.textContent = currentLang === "ta" ? meta.lastUpdatedTa : meta.lastUpdatedEn;
  }

  function getAvailabilityInfo(p) {
    const status = p.status || (p.inStock === false ? "out_of_stock" : "in_stock");
    if (status === "low_stock") {
      return {
        cls: " status-low",
        label: (currentLang === "ta" ? p.availabilityTa : p.availabilityEn) || (currentLang === "ta" ? "குறைந்த இருப்பு" : "Low Stock"),
      };
    }
    if (status === "out_of_stock" || p.inStock === false) {
      return {
        cls: " status-out",
        label: (currentLang === "ta" ? p.availabilityTa : p.availabilityEn) || (currentLang === "ta" ? "இருப்பில் இல்லை" : "Out of Stock"),
      };
    }
    return {
      cls: "",
      label: (currentLang === "ta" ? p.availabilityTa : p.availabilityEn) || t("inStockLabel"),
    };
  }

  function renderProducts() {
    const grid = $("#products-grid");
    const tableWrap = $("#products-table-wrap");
    const tableBody = $("#products-table-body");
    const emptyEl = $("#products-empty");
    if (!grid || !tableWrap || !tableBody || !emptyEl) return;

    const items = getFilteredProducts();

    if (items.length === 0) {
      grid.hidden = true;
      tableWrap.hidden = true;
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    const showCards = productViewMode === "cards";
    grid.hidden = !showCards;
    tableWrap.hidden = showCards;

    if (showCards) {
      grid.innerHTML = items
        .map((p) => {
          const avail = getAvailabilityInfo(p);
          return `
        <article class="product-card">
          <div class="product-media">
            <img src="${escapeHtml(p.image)}" alt="${escapeHtml(loc(p, "name"))}" data-product-img loading="lazy" decoding="async">
            <span class="product-badge">${escapeHtml(loc(p, "badge"))}</span>
            <span class="product-stock${avail.cls}">${escapeHtml(avail.label)}</span>
          </div>
          <div class="product-body">
            <span class="product-use">${escapeHtml(loc(p, "use"))}</span>
            <h3 class="product-name">${escapeHtml(loc(p, "name"))}</h3>
            <p class="product-hint">${escapeHtml(p.localHint)}</p>
            <p class="product-desc">${escapeHtml(loc(p, "desc"))}</p>
            <div class="product-rates">
              <div>
                <span class="rate-box-label">${escapeHtml(t("looseLabel"))}</span>
                <span class="rate-box-val">₹${p.ratePerKg} <span class="rate-box-unit">${escapeHtml(loc(p, "unit"))}</span></span>
              </div>
              <div class="rate-box-bag">
                <span class="rate-box-label">${escapeHtml(loc(p, "bagLabel"))}</span>
                <span class="rate-box-val">${formatINR(p.bagRate)}</span>
              </div>
            </div>
            <div class="product-actions">
              <button type="button" class="btn btn-primary btn-sm" data-preorder-id="${escapeHtml(p.id)}">${escapeHtml(t("preorderShortBtn"))}</button>
              <a href="${escapeHtml(productWaUrl(p))}" class="btn btn-whatsapp btn-sm" target="_blank" rel="noopener">${escapeHtml(t("whatsappBtn"))}</a>
            </div>
          </div>
        </article>`;
        })
        .join("");

      bindProductFallbacks(grid);
      $$("[data-preorder-id]", grid).forEach((btn) => {
        btn.addEventListener("click", () => jumpToPreorderWithProduct(btn.dataset.preorderId));
      });
    } else {
      tableBody.innerHTML = items
        .map(
          (p) => `
        <tr>
          <td>
            <span class="table-prod-name">${escapeHtml(loc(p, "name"))}</span>
            <span class="table-prod-hint">${escapeHtml(p.localHint)}</span>
          </td>
          <td>${escapeHtml(loc(p, "use"))}</td>
          <td class="num">₹${p.ratePerKg} ${escapeHtml(loc(p, "unit"))}</td>
          <td class="num">${formatINR(p.bagRate)}</td>
          <td class="action-col">
            <span class="table-actions-cell">
              <button type="button" class="btn btn-primary btn-sm" data-preorder-id="${escapeHtml(p.id)}">${escapeHtml(t("preorderShortBtn"))}</button>
              <a href="${escapeHtml(productWaUrl(p))}" class="btn btn-whatsapp btn-sm" target="_blank" rel="noopener">${escapeHtml(t("bottomWa"))}</a>
            </span>
          </td>
        </tr>`
        )
        .join("");

      $$("[data-preorder-id]", tableBody).forEach((btn) => {
        btn.addEventListener("click", () => jumpToPreorderWithProduct(btn.dataset.preorderId));
      });
    }
  }

  function setupCatalogControls() {
    const searchInput = $("#product-search");
    const cardsBtn = $("#view-cards-btn");
    const tableBtn = $("#view-table-btn");
    const clearBtn = $("#clear-search-btn");

    searchInput?.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderProducts();
    });

    clearBtn?.addEventListener("click", () => {
      searchQuery = "";
      activeCategory = "all";
      if (searchInput) searchInput.value = "";
      renderCategories();
      renderProducts();
    });

    const setMode = (mode) => {
      productViewMode = mode;
      cardsBtn?.classList.toggle("active", mode === "cards");
      cardsBtn?.setAttribute("aria-pressed", String(mode === "cards"));
      tableBtn?.classList.toggle("active", mode === "table");
      tableBtn?.setAttribute("aria-pressed", String(mode === "table"));
      renderProducts();
    };

    cardsBtn?.addEventListener("click", () => setMode("cards"));
    tableBtn?.addEventListener("click", () => setMode("table"));
  }

  /* ========================================================================
     Bilingual Pre-Order & Bulk Enquiry Section
     ======================================================================== */
  function switchPreorderTab(tab) {
    poState.activeTab = tab === "bulk" ? "bulk" : "preorder";
    const isPO = poState.activeTab === "preorder";

    const tabPo = $("#tab-preorder-btn");
    const tabBk = $("#tab-bulk-btn");
    const panelPo = $("#panel-preorder");
    const panelBk = $("#panel-bulk");

    tabPo?.classList.toggle("active", isPO);
    tabPo?.setAttribute("aria-selected", String(isPO));
    tabBk?.classList.toggle("active", !isPO);
    tabBk?.setAttribute("aria-selected", String(!isPO));
    if (panelPo) panelPo.hidden = !isPO;
    if (panelBk) panelBk.hidden = isPO;
  }

  function getSelectedPoProduct() {
    return DATA.products.find((p) => p.id === poState.productId) || DATA.products[0];
  }

  function getPoUnitRate(product) {
    if (poState.pack === "bag50") return product.bagRate;
    if (poState.pack === "bag25") return product.bag25Rate || Math.round(product.bagRate * 0.51);
    return product.ratePerKg;
  }

  function getPoPackLabel() {
    if (poState.pack === "bag50") return t("poPack50");
    if (poState.pack === "bag25") return t("poPack25");
    return t("poPackKg");
  }

  function populatePreorderControls() {
    const sel = $("#po-product");
    if (sel) {
      sel.innerHTML = DATA.products
        .map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(loc(p, "name"))} — ${formatINR(p.bagRate)} / 50kg</option>`)
        .join("");
      sel.value = poState.productId;
    }

    const dateIn = $("#po-date");
    if (dateIn && !dateIn.value) {
      const today = new Date().toISOString().split("T")[0];
      dateIn.min = today;
      dateIn.value = today;
    }
  }

  function updatePreorderSummary() {
    const product = getSelectedPoProduct();
    if (!product) return;

    const unitRate = getPoUnitRate(product);
    const total = unitRate * poState.qty;
    const packLabel = getPoPackLabel();
    const fulfillLabel = poState.fulfill === "delivery" ? t("poDelivery") : t("poPickup");

    const img = $("#po-preview-img");
    if (img) {
      img.dataset.fallbackUsed = "0";
      img.src = product.image;
      img.alt = loc(product, "name");
      attachFallback(img, DATA.media?.defaultProductImage || "");
    }

    const nameEl = $("#po-summary-name");
    const packEl = $("#po-summary-pack");
    const unitEl = $("#po-summary-unit");
    const fulEl = $("#po-summary-fulfill");
    const totEl = $("#po-summary-total");
    if (nameEl) nameEl.textContent = loc(product, "name");
    if (packEl) packEl.textContent = `${poState.qty} × ${packLabel}`;
    if (unitEl) unitEl.textContent = formatINR(unitRate);
    if (fulEl) fulEl.textContent = fulfillLabel;
    if (totEl) totEl.textContent = formatINR(total);
  }

  function populateBulkControls() {
    const typeSel = $("#bk-type");
    const volSel = $("#bk-volume");
    const freqSel = $("#bk-freq");
    const checksWrap = $("#bk-products-group");

    const fillSelect = (sel, arr) => {
      if (!sel || !Array.isArray(arr)) return;
      const idx = sel.selectedIndex >= 0 ? sel.selectedIndex : 0;
      sel.innerHTML = arr.map((v, i) => `<option value="${escapeHtml(v)}"${i === idx ? " selected" : ""}>${escapeHtml(v)}</option>`).join("");
    };

    fillSelect(typeSel, DATA.i18n[currentLang].bkTypes);
    fillSelect(volSel, DATA.i18n[currentLang].bkVolumes);
    fillSelect(freqSel, DATA.i18n[currentLang].bkFreqs);

    if (checksWrap) {
      const checkedIds = new Set($$("input:checked", checksWrap).map((c) => c.value));
      checksWrap.innerHTML = DATA.products
        .map((p) => {
          const isChecked = checkedIds.has(p.id) || (checkedIds.size === 0 && p.id === DATA.products[0]?.id);
          return `<label class="bulk-check-pill">
            <input type="checkbox" name="bulkProducts" value="${escapeHtml(p.id)}"${isChecked ? " checked" : ""}>
            <span>${escapeHtml(loc(p, "name"))}</span>
          </label>`;
        })
        .join("");
    }
  }

  function buildPreorderMessage(refCode = "") {
    const product = getSelectedPoProduct();
    const unitRate = getPoUnitRate(product);
    const total = unitRate * poState.qty;
    const packLabel = getPoPackLabel();
    const fulfillLabel = poState.fulfill === "delivery" ? t("poDelivery") : t("poPickup");
    const dateVal = $("#po-date")?.value || "-";
    const nameVal = $("#po-name")?.value.trim() || "-";
    const phoneVal = $("#po-phone")?.value.trim() || "-";
    const addrVal = $("#po-address")?.value.trim() || "";

    if (currentLang === "ta") {
      return [
        `வணக்கம் எஸ்.ஆர்.எஸ் தவுடு மில்!`,
        `📦 *முன்பதிவு (Pre-Order)*${refCode ? ` [${refCode}]` : ""}`,
        `பொருள்: ${loc(product, "name")}`,
        `அளவு: ${poState.qty} × ${packLabel}`,
        `பெறும் முறை: ${fulfillLabel}`,
        `தேதி: ${dateVal}`,
        `மதிப்பீடு: ${formatINR(total)}`,
        `பெயர்: ${nameVal}`,
        `தொலைபேசி: ${phoneVal}`,
        addrVal ? `குறிப்பு: ${addrVal}` : "",
      ]
        .filter(Boolean)
        .join("\n");
    }
    return [
      `Hello S.R.S Thavudu Mill!`,
      `📦 *Pre-Order Request*${refCode ? ` [${refCode}]` : ""}`,
      `Product: ${loc(product, "name")}`,
      `Quantity: ${poState.qty} × ${packLabel}`,
      `Collection: ${fulfillLabel}`,
      `Preferred Date: ${dateVal}`,
      `Est. Total: ${formatINR(total)}`,
      `Name: ${nameVal}`,
      `Phone: ${phoneVal}`,
      addrVal ? `Note: ${addrVal}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  }

  function setupPreorderAndBulk() {
    $("#tab-preorder-btn")?.addEventListener("click", () => switchPreorderTab("preorder"));
    $("#tab-bulk-btn")?.addEventListener("click", () => switchPreorderTab("bulk"));

    $("#po-product")?.addEventListener("change", (e) => {
      poState.productId = e.target.value;
      updatePreorderSummary();
    });

    $$("#po-pack-group [data-pack]").forEach((btn) => {
      btn.addEventListener("click", () => {
        poState.pack = btn.dataset.pack;
        $$("#po-pack-group .choice-pill").forEach((b) => b.classList.toggle("active", b === btn));
        updatePreorderSummary();
      });
    });

    $$("#po-fulfill-group [data-fulfill]").forEach((btn) => {
      btn.addEventListener("click", () => {
        poState.fulfill = btn.dataset.fulfill;
        $$("#po-fulfill-group .choice-pill").forEach((b) => b.classList.toggle("active", b === btn));
        updatePreorderSummary();
      });
    });

    const qtyInput = $("#po-qty");
    const syncQty = (val) => {
      const clamped = Math.min(500, Math.max(1, parseInt(val, 10) || 1));
      poState.qty = clamped;
      if (qtyInput) qtyInput.value = String(clamped);
      updatePreorderSummary();
    };
    $("#po-qty-minus")?.addEventListener("click", () => syncQty(poState.qty - 1));
    $("#po-qty-plus")?.addEventListener("click", () => syncQty(poState.qty + 1));
    qtyInput?.addEventListener("input", (e) => syncQty(e.target.value));

    const validateFields = (nameIn, phoneIn, errName, errPhone) => {
      let ok = true;
      if (!nameIn.value.trim()) {
        errName.textContent = t("formErrorName");
        nameIn.classList.add("has-error");
        ok = false;
      } else {
        errName.textContent = "";
        nameIn.classList.remove("has-error");
      }
      if (phoneIn.value.replace(/\D/g, "").length < 10) {
        errPhone.textContent = t("formErrorPhone");
        phoneIn.classList.add("has-error");
        ok = false;
      } else {
        errPhone.textContent = "";
        phoneIn.classList.remove("has-error");
      }
      return ok;
    };

    const poForm = $("#preorder-form");
    const poName = $("#po-name");
    const poPhone = $("#po-phone");
    const poErrName = $("#po-err-name");
    const poErrPhone = $("#po-err-phone");
    const refTicket = $("#po-ref-ticket");
    const refCodeEl = $("#po-ref-code");
    const refWaLink = $("#po-ref-wa-link");

    const createAndShowTicket = () => {
      const code = `SRS-${Math.floor(1000 + Math.random() * 9000)}`;
      try {
        const list = JSON.parse(localStorage.getItem(STORAGE_PREORDERS_KEY) || "[]");
        list.unshift({ code, ...poState, date: $("#po-date")?.value, name: poName.value.trim(), createdAt: Date.now() });
        localStorage.setItem(STORAGE_PREORDERS_KEY, JSON.stringify(list.slice(0, 10)));
      } catch (_) {
        /* ignore */
      }
      if (refCodeEl) refCodeEl.textContent = code;
      if (refWaLink) refWaLink.href = buildWhatsAppUrl(buildPreorderMessage(code));
      if (refTicket) refTicket.hidden = false;
      return code;
    };

    poForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validateFields(poName, poPhone, poErrName, poErrPhone)) return;
      const code = createAndShowTicket();
      trackAnonymous("preorder_click", poState.productId);
      showToast(`${t("poRefHeading")} (${code})`);
      window.open(buildWhatsAppUrl(buildPreorderMessage(code)), "_blank", "noopener");
    });

    $("#po-save-ref-btn")?.addEventListener("click", () => {
      if (!validateFields(poName, poPhone, poErrName, poErrPhone)) return;
      const code = createAndShowTicket();
      trackAnonymous("preorder_click", poState.productId);
      showToast(`${t("poRefHeading")} (${code})`);
    });

    // Bulk / Wholesale Enquiry
    const bkForm = $("#bulk-form");
    const bkName = $("#bk-name");
    const bkPhone = $("#bk-phone");
    const bkErrName = $("#bk-err-name");
    const bkErrPhone = $("#bk-err-phone");
    const bkErrProds = $("#bk-err-products");
    const bkFeedback = $("#bk-feedback");

    const getBulkSelection = () =>
      $$("#bk-products-group input:checked")
        .map((c) => DATA.products.find((p) => p.id === c.value))
        .filter(Boolean)
        .map((p) => loc(p, "name"));

    const validateBulk = () => {
      const baseOk = validateFields(bkName, bkPhone, bkErrName, bkErrPhone);
      const selected = getBulkSelection();
      if (selected.length === 0) {
        bkErrProds.textContent = t("bkErrProducts");
        return false;
      }
      bkErrProds.textContent = "";
      return baseOk;
    };

    const buildBulkMsg = () => {
      const bType = $("#bk-type")?.value || "";
      const vol = $("#bk-volume")?.value || "";
      const freq = $("#bk-freq")?.value || "";
      const locText = $("#bk-location")?.value.trim() || "-";
      const notes = $("#bk-notes")?.value.trim() || "";
      const items = getBulkSelection().join(", ");

      if (currentLang === "ta") {
        return [
          `வணக்கம் எஸ்.ஆர்.எஸ் தவுடு மில்!`,
          `🚚 *மொத்த ஆர்டர் விசாரணை (Bulk Enquiry)*`,
          `தொழில் / பண்ணை: ${bType}`,
          `பொருட்கள்: ${items}`,
          `அளவு: ${vol} (${freq})`,
          `ஊர்: ${locText}`,
          `பெயர்: ${bkName.value.trim()}`,
          `தொலைபேசி: ${bkPhone.value.trim()}`,
          notes ? `குறிப்பு: ${notes}` : "",
        ]
          .filter(Boolean)
          .join("\n");
      }
      return [
        `Hello S.R.S Thavudu Mill!`,
        `🚚 *Bulk / Wholesale Enquiry*`,
        `Business Type: ${bType}`,
        `Products: ${items}`,
        `Volume: ${vol} (${freq})`,
        `Location: ${locText}`,
        `Contact: ${bkName.value.trim()}`,
        `Phone: ${bkPhone.value.trim()}`,
        notes ? `Notes: ${notes}` : "",
      ]
        .filter(Boolean)
        .join("\n");
    };

    bkForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validateBulk()) return;
      bkFeedback.hidden = false;
      bkFeedback.textContent = t("formSuccessWa");
      window.open(buildWhatsAppUrl(buildBulkMsg()), "_blank", "noopener");
    });

    $("#bk-save-btn")?.addEventListener("click", () => {
      if (!validateBulk()) return;
      bkFeedback.hidden = false;
      bkFeedback.innerHTML = `<strong>${escapeHtml(t("bkSavedHeading"))}</strong> ${escapeHtml(t("bkSavedSub"))}`;
      showToast(t("bkSavedHeading"));
    });
  }

  /* ========================================================================
     Promotional Video Section (Native HTML5 <video>, no autoplay, no muted)
     ======================================================================== */
  function setupPromoVideo() {
    const video = $("#promo-video-player");
    const source = $("#promo-video-source");
    const note = $("#video-config-note");
    if (!video) return;

    const info = window.shopInfo;
    if (info) {
      if (info.promoVideoPoster) video.setAttribute("poster", info.promoVideoPoster);
      if (info.promoVideoSrc && source) {
        source.setAttribute("src", info.promoVideoSrc);
        video.load();
      }
    }

    // Explicitly guarantee audio-ready manual playback (no autoplay, no muted)
    video.autoplay = false;
    video.muted = false;
    video.controls = true;

    video.addEventListener("error", () => {
      if (note) note.textContent = t("videoMissingNote");
    });
    source?.addEventListener("error", () => {
      if (note) note.textContent = t("videoMissingNote");
    });
  }

  function updateVideoCaptionsAndChapters() {
    // Native HTML5 video uses bilingual title/subtitle/note via data-i18n
  }

  /* ========================================================================
     Copy Buttons & Quick Contact Form
     ======================================================================== */
  async function copyToClipboard(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        showToast(successMsg);
      } catch (__) {
        showToast(text);
      }
      ta.remove();
    }
  }

  function populateInquirySelect() {
    const select = $("#inq-product");
    if (!select) return;
    const prev = select.value;
    select.innerHTML = [
      `<option value="general">${escapeHtml(t("selectGeneral"))}</option>`,
      ...DATA.products.map(
        (p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(loc(p, "name"))} (₹${p.ratePerKg} ${escapeHtml(loc(p, "unit"))})</option>`
      ),
    ].join("");
    if (prev && Array.from(select.options).some((o) => o.value === prev)) select.value = prev;
  }

  function setupCopyAndForm() {
    $("#copy-address-btn")?.addEventListener("click", () => {
      copyToClipboard(currentLang === "ta" ? DATA.contact.addressTa : DATA.contact.addressEn, t("addressCopied"));
    });

    $("#copy-phone-btn")?.addEventListener("click", () => {
      copyToClipboard(DATA.contact.phoneDisplay, t("phoneCopied"));
    });

    const form = $("#inquiry-form");
    const nameIn = $("#inq-name");
    const phoneIn = $("#inq-phone");
    const productSel = $("#inq-product");
    const msgIn = $("#inq-message");
    const errName = $("#err-name");
    const errPhone = $("#err-phone");
    const feedback = $("#form-feedback");

    const validate = () => {
      let ok = true;
      if (!nameIn.value.trim()) {
        errName.textContent = t("formErrorName");
        nameIn.classList.add("has-error");
        ok = false;
      } else {
        errName.textContent = "";
        nameIn.classList.remove("has-error");
      }
      if (phoneIn.value.replace(/\D/g, "").length < 10) {
        errPhone.textContent = t("formErrorPhone");
        phoneIn.classList.add("has-error");
        ok = false;
      } else {
        errPhone.textContent = "";
        phoneIn.classList.remove("has-error");
      }
      return ok;
    };

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validate()) return;
      const selected = DATA.products.find((p) => p.id === productSel.value);
      const prodLabel = selected ? loc(selected, "name") : t("selectGeneral");
      const note = msgIn.value.trim();
      const waMsg =
        currentLang === "ta"
          ? `வணக்கம் எஸ்.ஆர்.எஸ் தவுடு மில்!\nபெயர்: ${nameIn.value.trim()}\nதொலைபேசி: ${phoneIn.value.trim()}\nதேவை: ${prodLabel}${note ? `\nவிவரம்: ${note}` : ""}`
          : `Hello S.R.S Thavudu Mill!\nName: ${nameIn.value.trim()}\nPhone: ${phoneIn.value.trim()}\nRequirement: ${prodLabel}${note ? `\nMessage: ${note}` : ""}`;
      feedback.hidden = false;
      feedback.textContent = t("formSuccessWa");
      window.open(buildWhatsAppUrl(waMsg), "_blank", "noopener");
    });

    $("#callback-btn")?.addEventListener("click", () => {
      if (!validate()) return;
      feedback.hidden = false;
      feedback.textContent = t("formSuccessCallback");
      showToast(t("formSuccessCallback"));
      form.reset();
    });
  }

  /* ========================================================================
     Interactive Five-Option Bilingual Chatbot (Reads `window.chatbotData`)
     - Pure Vanilla JS • No external AI / API • No registration or forms
     - Dynamically syncs rates & availability directly from `productsData`
     - Automatically follows the active website language in real time
     ======================================================================== */
  let chatOpen = false;
  let chatStarted = false;
  let activeChatOptionId = null; // null = showing 5-option menu, string = showing answer

  function getChatStrings() {
    const store = window.chatbotData;
    if (store && store[currentLang]) return store[currentLang];
    if (store && store.en) return store.en;
    return null;
  }

  function nowTimeLabel() {
    return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  function appendChatMessage(html, sender = "bot") {
    const log = $("#chat-messages");
    if (!log) return;
    const bubble = document.createElement("div");
    bubble.className = `chat-msg chat-msg-${sender}`;
    bubble.innerHTML = `${html}<span class="chat-time">${escapeHtml(nowTimeLabel())}</span>`;
    log.appendChild(bubble);
    log.scrollTop = log.scrollHeight;
  }

  function showTypingBubble() {
    const log = $("#chat-messages");
    const cs = getChatStrings();
    if (!log) return null;
    const el = document.createElement("div");
    el.className = "chat-msg chat-msg-bot";
    el.innerHTML = `<span class="typing-dots" aria-label="${escapeHtml(cs ? cs.typing : "Checking...")}"><span></span><span></span><span></span></span>`;
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    return el;
  }

  function syncChatbotUI() {
    const cs = getChatStrings();
    if (!cs) return;

    const fabLabel = $(".chat-fab-label");
    const titleEl = $("#chat-title");
    const statusEl = $(".chat-status > span:last-child");
    const closeBtn = $("#chat-close-btn");
    const miniLang = $("#chat-lang-switch");

    if (fabLabel) fabLabel.textContent = cs.fabLabel;
    if (titleEl) titleEl.textContent = cs.title;
    if (statusEl) statusEl.textContent = cs.status;
    if (closeBtn) closeBtn.setAttribute("aria-label", cs.closeLabel);
    if (miniLang) miniLang.textContent = currentLang === "en" ? "தமிழ்" : "EN";

    if (chatStarted) {
      if (activeChatOptionId) {
        const opt = cs.options.find((o) => o.id === activeChatOptionId);
        renderChatAnswerImmediate(activeChatOptionId, opt ? opt.label : "");
      } else {
        showChatMenu();
      }
    } else {
      renderChatOptions();
    }
  }

  function showChatMenu() {
    activeChatOptionId = null;
    const log = $("#chat-messages");
    const cs = getChatStrings();
    if (!log || !cs) return;
    log.innerHTML = "";
    appendChatMessage(`<p>${escapeHtml(cs.welcome)}</p>`, "bot");
    renderChatOptions();
  }

  function renderChatOptions() {
    const tray = $("#chat-options-tray");
    const cs = getChatStrings();
    if (!tray || !cs) return;

    tray.classList.remove("is-answer-mode");
    // Display EXACTLY FIVE clickable main option buttons from chatbotData
    tray.innerHTML = cs.options
      .slice(0, 5)
      .map(
        (opt, idx) =>
          `<button type="button" class="chat-opt-btn" data-chat-opt="${escapeHtml(opt.id)}">
            <span class="chat-opt-num">${idx + 1}</span>
            <span>${escapeHtml(opt.label)}</span>
          </button>`
      )
      .join("");

    $$(".chat-opt-btn", tray).forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.chatOpt;
        const opt = cs.options.find((o) => o.id === id);
        handleChatOption(id, opt ? opt.label : btn.textContent.trim());
      });
    });
  }

  function renderBackToMenuTray() {
    const tray = $("#chat-options-tray");
    const cs = getChatStrings();
    if (!tray || !cs) return;

    tray.classList.add("is-answer-mode");
    tray.innerHTML = `<button type="button" class="chat-back-btn" id="chat-back-menu-btn">${escapeHtml(cs.backToMenu)}</button>`;
    $("#chat-back-menu-btn")?.addEventListener("click", showChatMenu);
  }

  function buildChatReplyHtml(optId) {
    const cs = getChatStrings();
    if (!cs) return "";
    const r = cs.replies;
    const products = Array.isArray(window.productsData) ? window.productsData : DATA.products;
    const meta = window.ratesMeta;

    switch (optId) {
      case "rates": {
        // Option 1: Dynamically pulled from productsData
        const updated = meta
          ? currentLang === "ta"
            ? meta.lastUpdatedTa
            : meta.lastUpdatedEn
          : "";
        const rows = products
          .map((p) => {
            const pName = escapeHtml(loc(p, "name"));
            const kgUnit = escapeHtml(loc(p, "unit"));
            return `<li><span>${pName}</span><strong>₹${p.ratePerKg} ${kgUnit} &middot; ${formatINR(p.bagRate)}/${escapeHtml(loc(p, "bagLabel"))}</strong></li>`;
          })
          .join("");
        return `
          <p>${escapeHtml(r.ratesIntro)}</p>
          ${updated ? `<p class="chat-meta-note">${escapeHtml(r.ratesUpdatedPrefix)} ${escapeHtml(updated)}</p>` : ""}
          <ul class="chat-rate-list">${rows}</ul>`;
      }

      case "available": {
        // Option 2: Dynamically list currently available products from productsData
        const available = products.filter((p) => p.status !== "out_of_stock" && p.inStock !== false);
        if (!available.length) {
          return `<p>${escapeHtml(r.availableEmpty)}</p>`;
        }
        const rows = available
          .map((p) => {
            const isLow = p.status === "low_stock";
            const badgeText =
              (currentLang === "ta" ? p.availabilityTa : p.availabilityEn) ||
              (isLow ? r.lowStockBadge : r.inStockBadge);
            return `<li><span>${escapeHtml(loc(p, "name"))}</span><span class="chat-avail-badge${isLow ? " is-low" : ""}">${escapeHtml(badgeText)}</span></li>`;
          })
          .join("");
        return `
          <p>${escapeHtml(r.availableIntro)}</p>
          <ul class="chat-rate-list">${rows}</ul>`;
      }

      case "location": {
        // Option 3: Shop address, Google Maps link & Get Directions button
        const addr = currentLang === "ta" ? DATA.contact.addressTa : DATA.contact.addressEn;
        const landmark = currentLang === "ta" ? DATA.contact.landmarkTa : DATA.contact.landmarkEn;
        const mapUrl = DATA.contact.googleMapsUrl;
        return `
          <p>${escapeHtml(r.locationIntro)}</p>
          <p><strong>${escapeHtml(addr)}</strong></p>
          <p class="chat-meta-note">${escapeHtml(landmark)}</p>
          <a href="${escapeHtml(mapUrl)}" target="_blank" rel="noopener" class="chat-map-url">${escapeHtml(mapUrl)}</a>
          <div class="chat-msg-actions">
            <a href="${escapeHtml(mapUrl)}" target="_blank" rel="noopener" class="chat-inline-btn chat-inline-btn-wa">${escapeHtml(r.getDirectionsBtn)}</a>
          </div>`;
      }

      case "contact": {
        // Option 4: Phone & WhatsApp with Call Now (tel:) & WhatsApp (wa.me) buttons
        const waUrl = buildWhatsAppUrl(r.whatsappGreeting);
        return `
          <p>${escapeHtml(r.contactIntro)}</p>
          <div class="chat-contact-line">
            <span>${escapeHtml(r.phoneLabel)}</span>
            <a href="tel:${escapeHtml(DATA.contact.phoneHref)}">${escapeHtml(DATA.contact.phoneDisplay)}</a>
          </div>
          <div class="chat-contact-line">
            <span>${escapeHtml(r.whatsappLabel)}</span>
            <a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener">${escapeHtml(DATA.contact.phoneDisplay)}</a>
          </div>
          <div class="chat-msg-actions">
            <a href="tel:${escapeHtml(DATA.contact.phoneHref)}" class="chat-inline-btn">${escapeHtml(r.callNowBtn)}</a>
            <a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener" class="chat-inline-btn chat-inline-btn-wa">${escapeHtml(r.whatsappBtn)}</a>
          </div>`;
      }

      case "preorder":
      default: {
        // Option 5: Exact bilingual Pre-Order / Bulk Order Enquiry text + Call Now button
        return `
          <p><strong>${escapeHtml(r.preorderTitle)}</strong></p>
          <p class="chat-bulk-text">${escapeHtml(r.preorderText)}</p>
          <div class="chat-msg-actions">
            <a href="tel:${escapeHtml(DATA.contact.phoneHref)}" class="chat-inline-btn chat-inline-btn-wa">${escapeHtml(r.callNowBtn)}</a>
          </div>`;
      }
    }
  }

  function renderChatAnswerImmediate(optId, labelText) {
    const log = $("#chat-messages");
    if (!log) return;
    log.innerHTML = "";
    appendChatMessage(`<p>${escapeHtml(labelText)}</p>`, "user");
    appendChatMessage(buildChatReplyHtml(optId), "bot");
    renderBackToMenuTray();
  }

  function handleChatOption(optId, labelText) {
    activeChatOptionId = optId;
    trackAnonymous("chatbot_click", optId);
    const log = $("#chat-messages");
    if (log) log.innerHTML = "";
    appendChatMessage(`<p>${escapeHtml(labelText)}</p>`, "user");

    const typing = showTypingBubble();
    setTimeout(() => {
      typing?.remove();
      appendChatMessage(buildChatReplyHtml(optId), "bot");
      renderBackToMenuTray();
    }, 260);
  }

  function toggleChat(forceState) {
    const panel = $("#chatbot-panel");
    const fab = $("#chat-fab");
    if (!panel || !fab) return;

    chatOpen = typeof forceState === "boolean" ? forceState : !chatOpen;
    panel.hidden = !chatOpen;
    fab.setAttribute("aria-expanded", String(chatOpen));
    fab.classList.toggle("is-open", chatOpen);

    if (chatOpen && !chatStarted) {
      chatStarted = true;
      showChatMenu();
    }
  }

  function setupChatbot() {
    $("#chat-fab")?.addEventListener("click", () => toggleChat());
    $("#bottom-chat-btn")?.addEventListener("click", () => toggleChat(true));
    $("#chat-close-btn")?.addEventListener("click", () => toggleChat(false));

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && chatOpen) toggleChat(false);
    });

    renderChatOptions();
  }

  function trackAnonymous(eventType, targetName = "") {
    if (window.SRS_SUPABASE && typeof window.SRS_SUPABASE.trackEvent === "function") {
      window.SRS_SUPABASE.trackEvent(eventType, targetName);
    }
  }

  function setupAnonymousAnalytics() {
    trackAnonymous("page_view", window.location.pathname || "/");

    document.addEventListener("click", (e) => {
      const link = e.target.closest("a");
      if (!link) return;
      const href = link.getAttribute("href") || "";
      if (href.startsWith("tel:")) {
        trackAnonymous("call_click", href.replace("tel:", ""));
      } else if (href.includes("wa.me/")) {
        trackAnonymous("whatsapp_click", link.id || "whatsapp_link");
      }
    });
  }

  /* ========================================================================
     Boot (Renders instantly from local sample data, then hydrates from Supabase)
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    bindMediaAssets();
    setupLanguageToggles();
    setupNavigation();
    setupReveals();
    setupCatalogControls();
    setupPreorderAndBulk();
    setupPromoVideo();
    setupCopyAndForm();
    setupChatbot();
    setupAnonymousAnalytics();
    applyLanguage(currentLang, false);

    // Fetch live public data from Supabase if keys are configured in js/supabase-client.js
    if (window.SRS_SUPABASE && typeof window.SRS_SUPABASE.fetchLiveData === "function") {
      window.SRS_SUPABASE.fetchLiveData().then((result) => {
        if (result && result.updated) {
          // Ensure selected pre-order product still exists in live dataset
          if (!DATA.products.some((p) => p.id === poState.productId) && DATA.products[0]) {
            poState.productId = DATA.products[0].id;
          }
          applyLanguage(currentLang, false);
        }
      });
    }
  });
})();
