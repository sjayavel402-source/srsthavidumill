/**
 * S.R.S Thavudu Mill — Secure Admin Management Dashboard (js/admin-dashboard.js)
 * Phase 2, Step 8
 * ------------------------------------------------------------------------------
 * SECURITY:
 *   - Immediately checks authenticated Supabase session + MFA (`aal2`).
 *   - Redirects unauthenticated or password-only (`aal1`) users to index.html.
 *   - Uses ONLY the public `anon` key + authenticated Admin JWT enforced by
 *     server-side PostgreSQL RLS (`public.is_admin_mfa()`).
 *   - ZERO `service_role`, SMTP, or email API keys in frontend JS.
 */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const sb = window.SRS_SUPABASE?.client || null;
  let adminUser = null;
  let cachedProducts = [];
  let cachedHistory = [];
  let cachedAudit = [];
  let cachedChatbot = [];
  let pendingBackupPayload = null;
  let productsChart = null;
  let chatbotChart = null;

  function escapeHtml(str) {
    return String(str ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function formatIST(isoStr) {
    if (!isoStr) return "—";
    try {
      return new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).format(new Date(isoStr));
    } catch (_) {
      return isoStr;
    }
  }

  function formatINR(num) {
    return `₹${Number(num || 0).toLocaleString("en-IN")}`;
  }

  let bannerTimer = null;
  function showBanner(msg, isError = false) {
    const el = $("#dash-banner");
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle("is-error", isError);
    el.hidden = false;
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => {
      el.hidden = true;
    }, 4500);
  }

  async function invokeSecurityFn(body) {
    const { data: sess } = await sb.auth.getSession();
    const token = sess?.session?.access_token;
    const url = `${window.SRS_SUPABASE.config.url.replace(/\/$/, "")}/functions/v1/admin-security-notify`;
    return fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: window.SRS_SUPABASE.config.anonKey,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });
  }

  async function writeAudit(eventType, detail = "") {
    if (!sb || !adminUser) return;
    try {
      await sb.from("admin_audit_logs").insert({
        admin_email: adminUser.email || "admin",
        event_type: eventType,
        ip_address: "client",
        device_info: `${navigator.userAgent || "Browser"}${detail ? ` | ${detail}` : ""}`.slice(0, 500),
      });
    } catch (_) {
      /* never block primary save */
    }
  }

  /* ========================================================================
     1. Route Guard (Requires Valid Session + Verified MFA AAL2)
     ======================================================================== */
  async function enforceMfaGuard() {
    if (!sb || !window.SRS_SUPABASE?.isConfigured()) {
      window.location.replace("index.html");
      return false;
    }

    const { data: sessData } = await sb.auth.getSession();
    const session = sessData?.session;
    if (!session || !session.user) {
      window.location.replace("index.html");
      return false;
    }

    const { data: aalData } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
    if (!aalData || aalData.currentLevel !== "aal2") {
      window.location.replace("index.html");
      return false;
    }

    adminUser = session.user;
    const emailEl = $("#header-admin-email");
    if (emailEl) emailEl.textContent = `${adminUser.email} • AAL2 MFA`;

    // Reveal dashboard only AFTER MFA verification succeeds
    document.body.classList.remove("auth-checking");
    return true;
  }

  /* ========================================================================
     2. Tab Navigation & Session Controls
     ======================================================================== */
  function setupTabsAndAuthButtons() {
    $$(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.tab;
        $$(".tab-btn").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });
        $$(".tab-panel").forEach((panel) => {
          panel.hidden = panel.id !== `tab-${target}`;
        });
      });
    });

    $("#dash-logout-btn")?.addEventListener("click", async () => {
      try {
        await invokeSecurityFn({ action: "log_logout" });
      } catch (_) {}
      await sb.auth.signOut({ scope: "local" });
      window.location.replace("index.html");
    });

    $("#dash-revoke-btn")?.addEventListener("click", async () => {
      if (!window.confirm("Sign out EVERY device currently logged into the S.R.S Admin Panel?")) return;
      try {
        await invokeSecurityFn({ action: "revoke_all_sessions" });
      } catch (_) {}
      await sb.auth.signOut({ scope: "global" });
      window.location.replace("index.html");
    });
  }

  /* ========================================================================
     3. Overview & Anonymous Visitor Analytics (Chart.js)
     ======================================================================== */
  async function loadAnalytics() {
    const { data, error } = await sb
      .from("analytics_events")
      .select("event_type, target_name, created_at")
      .order("created_at", { ascending: false })
      .limit(5000);

    if (error) {
      showBanner(`Could not load analytics: ${error.message}`, true);
      return;
    }

    const rows = data || [];
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const sevenDaysAgo = Date.now() - 7 * 86400000;
    const thirtyDaysAgo = Date.now() - 30 * 86400000;

    let totalVisits = 0, todayVisits = 0, weekVisits = 0, monthVisits = 0;
    let preorderClicks = 0, chatbotClicks = 0, callClicks = 0, waClicks = 0;
    const prodCounts = {};
    const chatCounts = { rates: 0, available: 0, location: 0, contact: 0, preorder: 0 };

    rows.forEach((r) => {
      const ts = new Date(r.created_at).getTime();
      if (r.event_type === "page_view") {
        totalVisits++;
        if (ts >= startOfToday) todayVisits++;
        if (ts >= sevenDaysAgo) weekVisits++;
        if (ts >= thirtyDaysAgo) monthVisits++;
      } else if (r.event_type === "preorder_click") {
        preorderClicks++;
      } else if (r.event_type === "chatbot_click") {
        chatbotClicks++;
        const k = r.target_name || "other";
        if (k in chatCounts) chatCounts[k]++;
      } else if (r.event_type === "call_click") {
        callClicks++;
      } else if (r.event_type === "whatsapp_click") {
        waClicks++;
      } else if (r.event_type === "product_view" && r.target_name) {
        prodCounts[r.target_name] = (prodCounts[r.target_name] || 0) + 1;
      }
    });

    $("#kpi-total").textContent = totalVisits.toLocaleString("en-IN");
    $("#kpi-today").textContent = todayVisits.toLocaleString("en-IN");
    $("#kpi-week").textContent = weekVisits.toLocaleString("en-IN");
    $("#kpi-month").textContent = monthVisits.toLocaleString("en-IN");
    $("#kpi-preorder").textContent = preorderClicks.toLocaleString("en-IN");
    $("#kpi-chatbot").textContent = chatbotClicks.toLocaleString("en-IN");
    $("#kpi-calls").textContent = callClicks.toLocaleString("en-IN");
    $("#kpi-wa").textContent = waClicks.toLocaleString("en-IN");

    if (typeof window.Chart === "function") {
      // Most Viewed Products Bar Chart
      const prodEntries = Object.entries(prodCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);
      const pLabels = prodEntries.length ? prodEntries.map(([k]) => k) : ["No product views yet"];
      const pVals = prodEntries.length ? prodEntries.map(([, v]) => v) : [0];

      productsChart?.destroy();
      const pCtx = $("#chart-products")?.getContext("2d");
      if (pCtx) {
        productsChart = new window.Chart(pCtx, {
          type: "bar",
          data: {
            labels: pLabels,
            datasets: [{ label: "Views", data: pVals, backgroundColor: "#1E4635", borderRadius: 8 }],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
          },
        });
      }

      // Chatbot Options Clicks Chart (1–5)
      chatbotChart?.destroy();
      const cCtx = $("#chart-chatbot")?.getContext("2d");
      if (cCtx) {
        chatbotChart = new window.Chart(cCtx, {
          type: "doughnut",
          data: {
            labels: [
              "1. Rates",
              "2. Available",
              "3. Location",
              "4. Contact",
              "5. Pre-Order",
            ],
            datasets: [
              {
                data: [
                  chatCounts.rates,
                  chatCounts.available,
                  chatCounts.location,
                  chatCounts.contact,
                  chatCounts.preorder,
                ],
                backgroundColor: ["#1E4635", "#2E6F52", "#E3B155", "#C88A2B", "#6B9F87"],
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: "bottom" } },
          },
        });
      }
    }
  }

  /* ========================================================================
     4. Products & Daily Rates Management (CRUD + Storage Image Upload)
     ======================================================================== */
  async function loadProducts() {
    const { data, error } = await sb
      .from("products")
      .select("*")
      .order("display_order", { ascending: true });

    if (error) {
      showBanner(`Could not load products: ${error.message}`, true);
      return;
    }

    cachedProducts = data || [];
    const grid = $("#products-admin-list");
    if (!grid) return;

    if (!cachedProducts.length) {
      grid.innerHTML = `<div class="card"><p>No products yet. Click <strong>+ Add Product</strong> to create your first product.</p></div>`;
      return;
    }

    grid.innerHTML = cachedProducts
      .map((p) => {
        const st = p.availability_status || (p.is_available ? "in_stock" : "out_of_stock");
        const stCls = st === "low_stock" ? "is-low" : st === "out_of_stock" ? "is-out" : "";
        const stLabel = st === "low_stock" ? "Low Stock" : st === "out_of_stock" ? "Out of Stock" : "In Stock";
        const imgSrc = p.image_url?.startsWith("http") ? p.image_url : `../${p.image_url || "assets/products/default-product.jpg"}`;
        return `
          <article class="admin-prod-card">
            <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(p.name_en)}" class="admin-prod-img" onerror="this.src='../assets/products/default-product.jpg'">
            <div class="admin-prod-body">
              <div class="admin-prod-top">
                <div>
                  <h3 class="admin-prod-title">${escapeHtml(p.name_en)}</h3>
                  <span class="admin-prod-ta">${escapeHtml(p.name_ta)} &middot; Order #${p.display_order}</span>
                </div>
                <span class="status-badge ${stCls}">${stLabel}</span>
              </div>
              <div class="admin-prod-rates">
                <span>${formatINR(p.current_rate)} ${escapeHtml(p.unit_en || "/ KG")}</span>
                <span>50 KG: ${formatINR(p.bag_rate)}</span>
              </div>
              <div class="admin-prod-actions">
                <button type="button" class="btn btn-outline btn-sm" data-edit-prod="${escapeHtml(p.id)}">Edit</button>
                <button type="button" class="btn btn-danger btn-sm" data-del-prod="${escapeHtml(p.id)}">Delete</button>
              </div>
            </div>
          </article>`;
      })
      .join("");

    $$("[data-edit-prod]", grid).forEach((btn) => {
      btn.addEventListener("click", () => {
        const prod = cachedProducts.find((x) => x.id === btn.dataset.editProd);
        if (prod) openProductModal(prod);
      });
    });

    $$("[data-del-prod]", grid).forEach((btn) => {
      btn.addEventListener("click", async () => {
        const prod = cachedProducts.find((x) => x.id === btn.dataset.delProd);
        if (!prod) return;
        if (!window.confirm(`Delete "${prod.name_en}" permanently?`)) return;
        const { error: delErr } = await sb.from("products").delete().eq("id", prod.id);
        if (delErr) {
          showBanner(`Delete failed: ${delErr.message}`, true);
          return;
        }
        showBanner(`Deleted "${prod.name_en}".`);
        await loadProducts();
      });
    });
  }

  function openProductModal(product = null) {
    const dialog = $("#product-dialog");
    const isEdit = Boolean(product);
    $("#product-modal-title").textContent = isEdit ? `Edit: ${product.name_en}` : "Add New Product";
    $("#prod-db-id").value = product?.id || "";
    $("#prod-old-rate").value = product ? String(product.current_rate) : "";
    $("#prod-name-en").value = product?.name_en || "";
    $("#prod-name-ta").value = product?.name_ta || "";
    $("#prod-slug").value = product?.slug || "";
    $("#prod-category").value = product?.category || "bran";
    $("#prod-desc-en").value = product?.desc_en || "";
    $("#prod-desc-ta").value = product?.desc_ta || "";
    $("#prod-rate").value = product?.current_rate ?? "";
    $("#prod-bag-rate").value = product?.bag_rate ?? "";
    $("#prod-bag25-rate").value = product?.bag25_rate ?? "";
    $("#prod-unit-en").value = product?.unit_en || "/ KG";
    $("#prod-unit-ta").value = product?.unit_ta || "/ கிலோ";
    $("#prod-order").value = product?.display_order ?? cachedProducts.length + 1;
    $("#prod-status").value = product?.availability_status || (product?.is_available === false ? "out_of_stock" : "in_stock");
    $("#prod-image-url").value = product?.image_url || "assets/products/default-product.jpg";
    $("#prod-image-file").value = "";
    $("#upload-status").textContent = "Optional — uploads directly to Supabase Storage and fills the Image URL above.";
    dialog.showModal();
  }

  function setupProductModal() {
    const dialog = $("#product-dialog");
    $("#add-product-btn")?.addEventListener("click", () => openProductModal(null));
    $("#close-product-modal")?.addEventListener("click", () => dialog.close());
    $("#cancel-product-modal")?.addEventListener("click", () => dialog.close());

    // Supabase Storage Image Upload (`product-images` bucket)
    $("#prod-image-file")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const statusEl = $("#upload-status");
      statusEl.textContent = "Uploading image to Supabase Storage…";

      const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
      const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
      const { error: upErr } = await sb.storage.from("product-images").upload(safeName, file, { upsert: true });

      if (upErr) {
        statusEl.textContent = `Upload failed (${upErr.message}). Run supabase/storage-step8.sql first, or paste an image path.`;
        return;
      }

      const { data: pub } = sb.storage.from("product-images").getPublicUrl(safeName);
      if (pub?.publicUrl) {
        $("#prod-image-url").value = pub.publicUrl;
        statusEl.textContent = "✅ Image uploaded and URL inserted!";
      }
    });

    $("#product-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const dbId = $("#prod-db-id").value.trim();
      const oldRate = $("#prod-old-rate").value;
      const nameEn = $("#prod-name-en").value.trim();
      const nameTa = $("#prod-name-ta").value.trim();
      const slug = ($("#prod-slug").value.trim() || nameEn.toLowerCase().replace(/[^a-z0-9]+/g, "-")).replace(/^-|-$/g, "");
      const newRate = parseFloat($("#prod-rate").value);
      const status = $("#prod-status").value;

      if (!nameEn || !nameTa || Number.isNaN(newRate) || newRate < 0) {
        showBanner("Please enter English name, Tamil name, and a valid rate.", true);
        return;
      }

      const row = {
        slug,
        category: $("#prod-category").value,
        name_en: nameEn,
        name_ta: nameTa,
        local_hint: `${nameEn} • ${nameTa}`,
        desc_en: $("#prod-desc-en").value.trim(),
        desc_ta: $("#prod-desc-ta").value.trim(),
        current_rate: newRate,
        bag_rate: parseFloat($("#prod-bag-rate").value) || newRate * 50,
        bag25_rate: parseFloat($("#prod-bag25-rate").value) || Math.round(newRate * 25.5),
        unit_en: $("#prod-unit-en").value.trim() || "/ KG",
        unit_ta: $("#prod-unit-ta").value.trim() || "/ கிலோ",
        display_order: parseInt($("#prod-order").value, 10) || 1,
        availability_status: status,
        is_available: status !== "out_of_stock",
        image_url: $("#prod-image-url").value.trim() || "assets/products/default-product.jpg",
      };

      const btn = $("#save-product-btn");
      btn.disabled = true;

      try {
        let err = null;
        if (dbId) {
          ({ error: err } = await sb.from("products").update(row).eq("id", dbId));
        } else {
          ({ error: err } = await sb.from("products").insert(row));
        }

        if (err) {
          showBanner(`Could not save product: ${err.message}`, true);
          return;
        }

        const rateChanged = !dbId || Number(oldRate) !== newRate;
        if (rateChanged) {
          // Ensure `shop_settings.rates_last_updated` refreshes immediately
          await sb.from("shop_settings").update({ rates_last_updated: new Date().toISOString() }).eq("id", 1);
          // Explicitly record rate_update in admin_audit_logs (in addition to SQL rate_history trigger)
          await writeAudit("rate_update", `${nameEn}: ${dbId ? `₹${oldRate} -> ₹${newRate}` : `Initial ₹${newRate}`}`);
        }

        dialog.close();
        showBanner(`Saved "${nameEn}"${rateChanged ? " — Rates Last Updated & History logged!" : "."}`);
        await Promise.all([loadProducts(), loadRateHistory(), loadAuditLogs()]);
      } finally {
        btn.disabled = false;
      }
    });
  }

  /* ========================================================================
     5. Rate Change History (Read-Only)
     ======================================================================== */
  async function loadRateHistory() {
    const { data, error } = await sb
      .from("rate_history")
      .select("*")
      .order("changed_at", { ascending: false })
      .limit(200);

    if (error) {
      showBanner(`Could not load rate history: ${error.message}`, true);
      return;
    }

    cachedHistory = data || [];
    renderRateHistory();
  }

  function renderRateHistory() {
    const tbody = $("#history-table-body");
    if (!tbody) return;
    const q = ($("#history-search")?.value || "").trim().toLowerCase();
    const rows = q ? cachedHistory.filter((r) => (r.product_name || "").toLowerCase().includes(q)) : cachedHistory;

    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#525E57;">No rate changes recorded yet.</td></tr>`;
      return;
    }

    tbody.innerHTML = rows
      .map((r) => {
        const diff = Number(r.new_rate) - Number(r.old_rate || 0);
        const diffCls = diff > 0 ? "diff-up" : diff < 0 ? "diff-down" : "";
        const diffText = diff === 0 ? "—" : `${diff > 0 ? "+" : ""}${formatINR(diff)}`;
        return `
          <tr>
            <td><strong>${escapeHtml(r.product_name)}</strong></td>
            <td class="num">${r.old_rate != null ? formatINR(r.old_rate) : "—"}</td>
            <td class="num">${formatINR(r.new_rate)}</td>
            <td class="num ${diffCls}">${diffText}</td>
            <td>${escapeHtml(r.changed_by_email)}</td>
            <td>${escapeHtml(formatIST(r.changed_at))}</td>
          </tr>`;
      })
      .join("");
  }

  /* ========================================================================
     6. Chatbot Q&A Management (5 Options)
     ======================================================================== */
  async function loadChatbotOptions() {
    const { data, error } = await sb
      .from("chatbot_options")
      .select("*")
      .order("option_number", { ascending: true });

    if (error) {
      showBanner(`Could not load chatbot options: ${error.message}`, true);
      return;
    }

    cachedChatbot = data || [];
    const wrap = $("#chatbot-editor-list");
    if (!wrap) return;

    wrap.innerHTML = cachedChatbot
      .map(
        (opt) => `
        <form class="card chatbot-editor-card" data-chat-form="${escapeHtml(opt.id)}">
          <h3>Option ${opt.option_number} (<code>${escapeHtml(opt.option_key)}</code>)</h3>
          <div class="form-grid-2">
            <div class="field">
              <label>Button Title (English)</label>
              <input type="text" name="title_en" value="${escapeHtml(opt.title_en)}" required>
            </div>
            <div class="field">
              <label>Button Title (Tamil)</label>
              <input type="text" name="title_ta" value="${escapeHtml(opt.title_ta)}" required>
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field">
              <label>Answer / Intro (English)</label>
              <textarea name="answer_en" rows="3">${escapeHtml(opt.answer_en)}</textarea>
            </div>
            <div class="field">
              <label>Answer / Intro (Tamil)</label>
              <textarea name="answer_ta" rows="3">${escapeHtml(opt.answer_ta)}</textarea>
            </div>
          </div>
          <div class="form-actions-end">
            <button type="submit" class="btn btn-primary btn-sm">Save Option ${opt.option_number}</button>
          </div>
        </form>`
      )
      .join("");

    $$("[data-chat-form]", wrap).forEach((form) => {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const id = form.dataset.chatForm;
        const payload = {
          title_en: form.title_en.value.trim(),
          title_ta: form.title_ta.value.trim(),
          answer_en: form.answer_en.value.trim(),
          answer_ta: form.answer_ta.value.trim(),
        };
        const { error: upErr } = await sb.from("chatbot_options").update(payload).eq("id", id);
        if (upErr) {
          showBanner(`Could not save option: ${upErr.message}`, true);
          return;
        }
        showBanner("Chatbot option updated — live on the public website!");
        await loadChatbotOptions();
      });
    });
  }

  /* ========================================================================
     7. Shop Settings & Top Announcement Bar
     ======================================================================== */
  async function loadShopSettings() {
    const { data: s, error } = await sb.from("shop_settings").select("*").eq("id", 1).maybeSingle();
    if (error) {
      showBanner(`Could not load shop settings: ${error.message}`, true);
      return;
    }
    if (s) {
      $("#set-name-en").value = s.shop_name || "";
      $("#set-name-ta").value = s.shop_name_ta || "";
      $("#set-tag-en").value = s.tagline_en || "";
      $("#set-tag-ta").value = s.tagline_ta || "";
      $("#set-phone").value = s.phone || "";
      $("#set-whatsapp").value = s.whatsapp || "";
      $("#set-email").value = s.email || "";
      $("#set-addr-en").value = s.address_en || "";
      $("#set-addr-ta").value = s.address_ta || "";
      $("#set-land-en").value = s.landmark_en || "";
      $("#set-land-ta").value = s.landmark_ta || "";
      $("#set-maps-url").value = s.maps_url || "";
      $("#set-maps-embed").value = s.maps_embed_url || "";
      $("#set-ann-enabled").checked = Boolean(s.announcement_enabled);
      $("#set-ann-en").value = s.announcement_en || "";
      $("#set-ann-ta").value = s.announcement_ta || "";
    }

    // Mirror Chatbot Option 5 Pre-Order text for easy editing right inside Shop Settings
    const opt5 = cachedChatbot.find((o) => o.option_number === 5 || o.option_key === "preorder");
    if (opt5) {
      $("#set-po-en").value = opt5.answer_en || "";
      $("#set-po-ta").value = opt5.answer_ta || "";
    }
  }

  function setupSettingsForm() {
    $("#settings-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = $("#save-settings-btn");
      btn.disabled = true;

      try {
        const settingsPayload = {
          id: 1,
          shop_name: $("#set-name-en").value.trim(),
          shop_name_ta: $("#set-name-ta").value.trim(),
          tagline_en: $("#set-tag-en").value.trim(),
          tagline_ta: $("#set-tag-ta").value.trim(),
          phone: $("#set-phone").value.trim(),
          whatsapp: $("#set-whatsapp").value.trim(),
          email: $("#set-email").value.trim(),
          address_en: $("#set-addr-en").value.trim(),
          address_ta: $("#set-addr-ta").value.trim(),
          landmark_en: $("#set-land-en").value.trim(),
          landmark_ta: $("#set-land-ta").value.trim(),
          maps_url: $("#set-maps-url").value.trim(),
          maps_embed_url: $("#set-maps-embed").value.trim(),
          announcement_enabled: $("#set-ann-enabled").checked,
          announcement_en: $("#set-ann-en").value.trim(),
          announcement_ta: $("#set-ann-ta").value.trim(),
        };

        const { error: setErr } = await sb.from("shop_settings").upsert(settingsPayload);
        if (setErr) {
          showBanner(`Could not save settings: ${setErr.message}`, true);
          return;
        }

        // Also update Chatbot Option 5 enquiry copy if filled
        const poEn = $("#set-po-en").value.trim();
        const poTa = $("#set-po-ta").value.trim();
        if (poEn || poTa) {
          await sb.from("chatbot_options").update({ answer_en: poEn, answer_ta: poTa }).eq("option_key", "preorder");
        }

        showBanner("Shop settings, announcement bar & Pre-Order text saved!");
        await loadChatbotOptions();
      } finally {
        btn.disabled = false;
      }
    });
  }

  /* ========================================================================
     8. Security & Audit Logs (Read-Only)
     ======================================================================== */
  async function loadAuditLogs() {
    const { data, error } = await sb
      .from("admin_audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) {
      showBanner(`Could not load audit logs: ${error.message}`, true);
      return;
    }

    cachedAudit = data || [];
    renderAuditLogs();
  }

  function renderAuditLogs() {
    const tbody = $("#audit-table-body");
    if (!tbody) return;
    const filter = $("#audit-filter")?.value || "all";
    const rows = filter === "all" ? cachedAudit : cachedAudit.filter((r) => r.event_type === filter);

    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:#525E57;">No audit events found for this filter.</td></tr>`;
      return;
    }

    tbody.innerHTML = rows
      .map((r) => {
        const isDanger = r.event_type === "login_failed" || r.event_type === "account_locked";
        const isWarn = r.event_type === "sessions_revoked" || r.event_type === "password_change" || r.event_type === "rate_update";
        const cls = isDanger ? "is-out" : isWarn ? "is-low" : "";
        return `
          <tr>
            <td><span class="status-badge ${cls}">${escapeHtml(r.event_type)}</span></td>
            <td>${escapeHtml(r.admin_email)}</td>
            <td>${escapeHtml(r.ip_address || "—")}</td>
            <td class="device-cell">${escapeHtml(r.device_info || "—")}</td>
            <td>${escapeHtml(formatIST(r.created_at))}</td>
          </tr>`;
      })
      .join("");
  }

  function setupSecurityActions() {
    $("#audit-filter")?.addEventListener("change", renderAuditLogs);
    $("#refresh-audit-btn")?.addEventListener("click", loadAuditLogs);
    $("#send-reset-email-btn")?.addEventListener("click", async () => {
      if (!adminUser?.email) return;
      const redirectTo = new URL("index.html", window.location.href).href;
      const { error } = await sb.auth.resetPasswordForEmail(adminUser.email, { redirectTo });
      if (error) {
        showBanner(`Could not send reset email: ${error.message}`, true);
        return;
      }
      showBanner(`Password reset email sent to ${adminUser.email}.`);
    });
  }

  /* ========================================================================
     9. Backup & Restore (JSON)
     ======================================================================== */
  function setupBackupAndRestore() {
    $("#download-backup-btn")?.addEventListener("click", async () => {
      const status = $("#backup-export-status");
      status.textContent = "Preparing backup…";

      const [prod, hist, chat, settings] = await Promise.all([
        sb.from("products").select("*").order("display_order", { ascending: true }),
        sb.from("rate_history").select("*").order("changed_at", { ascending: false }),
        sb.from("chatbot_options").select("*").order("option_number", { ascending: true }),
        sb.from("shop_settings").select("*"),
      ]);

      const backup = {
        app: "S.R.S Thavudu Mill",
        exportedAt: new Date().toISOString(),
        exportedBy: adminUser?.email || "",
        tables: {
          products: prod.data || [],
          rate_history: hist.data || [],
          chatbot_options: chat.data || [],
          shop_settings: settings.data || [],
        },
      };

      const stamp = new Date().toISOString().slice(0, 10);
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `srs-thavudu-mill-backup-${stamp}.json`;
      a.click();
      URL.revokeObjectURL(a.href);

      status.textContent = `✅ Backup downloaded (${backup.tables.products.length} products, ${backup.tables.rate_history.length} rate logs, ${backup.tables.chatbot_options.length} chatbot options).`;
    });

    $("#restore-file-input")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      const preview = $("#restore-preview");
      const restoreBtn = $("#restore-confirm-btn");
      const status = $("#restore-status");
      pendingBackupPayload = null;
      restoreBtn.disabled = true;
      status.textContent = "";

      if (!file) {
        preview.hidden = true;
        return;
      }

      try {
        const parsed = JSON.parse(await file.text());
        if (!parsed || !parsed.tables) throw new Error("Missing `tables` object.");
        pendingBackupPayload = parsed;
        const t = parsed.tables;
        preview.hidden = false;
        preview.textContent = `Ready to restore: ${t.products?.length || 0} products, ${t.chatbot_options?.length || 0} chatbot options, ${t.shop_settings?.length || 0} settings row (exported ${parsed.exportedAt ? formatIST(parsed.exportedAt) : "unknown date"}).`;
        restoreBtn.disabled = false;
      } catch (err) {
        preview.hidden = true;
        status.textContent = `Invalid JSON backup file: ${err.message}`;
      }
    });

    $("#restore-confirm-btn")?.addEventListener("click", async () => {
      if (!pendingBackupPayload?.tables) return;
      const confirmed = window.confirm(
        "Restore this JSON backup to Supabase? Existing matching products, chatbot options, and shop settings will be updated."
      );
      if (!confirmed) return;

      const status = $("#restore-status");
      const t = pendingBackupPayload.tables;
      status.textContent = "Restoring backup…";

      try {
        if (Array.isArray(t.products) && t.products.length) {
          const { error } = await sb.from("products").upsert(t.products, { onConflict: "slug" });
          if (error) throw error;
        }
        if (Array.isArray(t.chatbot_options) && t.chatbot_options.length) {
          const { error } = await sb.from("chatbot_options").upsert(t.chatbot_options, { onConflict: "option_number" });
          if (error) throw error;
        }
        if (Array.isArray(t.shop_settings) && t.shop_settings.length) {
          const { error } = await sb.from("shop_settings").upsert(t.shop_settings, { onConflict: "id" });
          if (error) throw error;
        }

        status.textContent = "✅ Backup restored successfully!";
        showBanner("Backup restored — refreshing all dashboard sections.");
        await Promise.all([loadProducts(), loadRateHistory(), loadChatbotOptions(), loadShopSettings()]);
      } catch (err) {
        status.textContent = `Restore failed: ${err.message}`;
        showBanner(`Restore failed: ${err.message}`, true);
      }
    });
  }

  /* ========================================================================
     Boot
     ======================================================================== */
  async function init() {
    const allowed = await enforceMfaGuard();
    if (!allowed) return;

    setupTabsAndAuthButtons();
    setupProductModal();
    setupSettingsForm();
    setupSecurityActions();
    setupBackupAndRestore();

    $("#refresh-analytics-btn")?.addEventListener("click", loadAnalytics);
    $("#refresh-history-btn")?.addEventListener("click", loadRateHistory);
    $("#history-search")?.addEventListener("input", renderRateHistory);

    await Promise.all([
      loadAnalytics(),
      loadProducts(),
      loadRateHistory(),
      loadChatbotOptions(),
    ]);
    await loadShopSettings();
    await loadAuditLogs();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
