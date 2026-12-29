/**
 * S.R.S Thavudu Mill — Supabase Public Client & Graceful Fallback Layer
 * =====================================================================
 * SECURITY RULE:
 *   Paste ONLY your public `Project URL` and public `anon` key below.
 *   NEVER paste your `service_role` key into any frontend JavaScript file!
 *
 * When these placeholders are left unchanged (or when offline), the website
 * seamlessly falls back to the local sample data inside `js/data.js`.
 */
(() => {
  "use strict";

  const SUPABASE_CONFIG = {
    url: "https://oaxwemrnhilnfrxadmpv.supabase.co", // Replace with your Supabase Project URL
    anonKey: "sb_publishable_Tu7n3fxJZ8WERdXh-GgQ4g_za9Lfclr",    // Replace with your Supabase anon public key ONLY
  };

  function isConfigured() {
    return (
      Boolean(window.supabase && typeof window.supabase.createClient === "function") &&
      /^https:\/\/.+\.supabase\.co$/i.test(SUPABASE_CONFIG.url.trim()) &&
      !SUPABASE_CONFIG.url.includes("YOUR_PROJECT_REF") &&
      SUPABASE_CONFIG.anonKey.trim().length > 20 &&
      !SUPABASE_CONFIG.anonKey.includes("YOUR_SUPABASE_ANON_PUBLIC_KEY")
    );
  }

  let client = null;
  if (isConfigured()) {
    try {
      client = window.supabase.createClient(SUPABASE_CONFIG.url.trim(), SUPABASE_CONFIG.anonKey.trim(), {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
        },
      });
    } catch (err) {
      console.warn("[SRS Supabase] Failed to initialize client; using local sample data.", err);
      client = null;
    }
  }

  function formatTimestamp(isoStr, lang) {
    try {
      const dt = new Date(isoStr);
      if (Number.isNaN(dt.getTime())) return null;
      return new Intl.DateTimeFormat(lang === "ta" ? "ta-IN" : "en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }).format(dt);
    } catch (_) {
      return null;
    }
  }

  /**
   * Maps a Supabase `products` row into the exact shape used by the UI cards,
   * Pre-Order section, and 5-option bilingual chatbot.
   */
  function mapProductRow(row) {
    const status =
      row.availability_status || (row.is_available === false ? "out_of_stock" : "in_stock");
    const availMap = {
      in_stock: { en: "In Stock", ta: "கையிருப்பில் உள்ளது" },
      low_stock: { en: "Low Stock", ta: "குறைந்த இருப்பு" },
      out_of_stock: { en: "Out of Stock", ta: "இருப்பில் இல்லை" },
    };
    const labels = availMap[status] || availMap.in_stock;

    return {
      id: row.slug || row.id,
      dbId: row.id,
      category: row.category || "bran",
      image: row.image_url || "assets/products/default-product.jpg",
      nameEn: row.name_en,
      nameTa: row.name_ta,
      localHint: row.local_hint || `${row.name_en} • ${row.name_ta}`,
      descEn: row.desc_en || "",
      descTa: row.desc_ta || "",
      ratePerKg: Number(row.current_rate) || 0,
      unitEn: row.unit_en || "/ KG",
      unitTa: row.unit_ta || "/ கிலோ",
      bagWeightKg: 50,
      bagRate: Number(row.bag_rate) || Number(row.current_rate) * 50,
      bag25Rate: Number(row.bag25_rate) || Math.round((Number(row.bag_rate) || Number(row.current_rate) * 50) * 0.51),
      bagLabelEn: row.bag_label_en || "50 KG Bag",
      bagLabelTa: row.bag_label_ta || "50 கிலோ மூட்டை",
      badgeEn: row.badge_en || "Fresh Stock",
      badgeTa: row.badge_ta || "புதிய இருப்பு",
      useEn: row.use_en || "Cattle Feed",
      useTa: row.use_ta || "கால்நடை தீவனம்",
      status,
      inStock: row.is_available !== false && status !== "out_of_stock",
      availabilityEn: labels.en,
      availabilityTa: labels.ta,
    };
  }

  /**
   * Fetches public read-only data (`products`, `chatbot_options`, `shop_settings`)
   * from Supabase. Returns `{ updated: boolean, source: 'supabase' | 'local' }`.
   */
  async function fetchLiveData() {
    if (!client) {
      return { updated: false, source: "local" };
    }

    let anyUpdated = false;

    const [prodRes, chatRes, settingsRes] = await Promise.allSettled([
      client.from("products").select("*").order("display_order", { ascending: true }),
      client.from("chatbot_options").select("*").order("option_number", { ascending: true }),
      client.from("shop_settings").select("*").eq("id", 1).maybeSingle(),
    ]);

    // 1. Live Products
    if (prodRes.status === "fulfilled" && !prodRes.value.error && Array.isArray(prodRes.value.data) && prodRes.value.data.length > 0) {
      const mapped = prodRes.value.data.map(mapProductRow);
      window.productsData = mapped;
      if (window.SHOP_DATA) window.SHOP_DATA.products = mapped;
      anyUpdated = true;
    }

    // 2. Live 5-Option Bilingual Chatbot Content
    if (chatRes.status === "fulfilled" && !chatRes.value.error && Array.isArray(chatRes.value.data) && chatRes.value.data.length > 0 && window.chatbotData) {
      const rows = chatRes.value.data.slice(0, 5);
      const mapOpts = (lang) => {
        const local = window.chatbotData[lang].options;
        return rows.map((r, i) => {
          const id = r.option_key || `opt_${r.option_number}`;
          const fallback = (local.find((o) => o.id === id) || local[i] || {}).label;
          const label =
            lang === "ta"
              ? r.title_ta || r.label_ta || r.button_text_ta || r.option_text_ta
              : r.title_en || r.label_en || r.button_text_en || r.option_text_en;
          return { id, label: label || r.button_text || r.label || fallback };
        });
      };

      window.chatbotData.en.options = mapOpts("en");
      window.chatbotData.ta.options = mapOpts("ta");

      rows.forEach((r) => {
        if (r.option_key === "rates") {
          if (r.answer_en) window.chatbotData.en.replies.ratesIntro = r.answer_en;
          if (r.answer_ta) window.chatbotData.ta.replies.ratesIntro = r.answer_ta;
        } else if (r.option_key === "available") {
          if (r.answer_en) window.chatbotData.en.replies.availableIntro = r.answer_en;
          if (r.answer_ta) window.chatbotData.ta.replies.availableIntro = r.answer_ta;
        } else if (r.option_key === "location") {
          if (r.answer_en) window.chatbotData.en.replies.locationIntro = r.answer_en;
          if (r.answer_ta) window.chatbotData.ta.replies.locationIntro = r.answer_ta;
        } else if (r.option_key === "contact") {
          if (r.answer_en) window.chatbotData.en.replies.contactIntro = r.answer_en;
          if (r.answer_ta) window.chatbotData.ta.replies.contactIntro = r.answer_ta;
        } else if (r.option_key === "preorder") {
          if (r.answer_en) window.chatbotData.en.replies.preorderText = r.answer_en;
          if (r.answer_ta) window.chatbotData.ta.replies.preorderText = r.answer_ta;
        }
      });
      anyUpdated = true;
    }

    // 3. Live Shop Settings & Announcement Bar
    if (settingsRes.status === "fulfilled" && !settingsRes.value.error && settingsRes.value.data) {
      const s = settingsRes.value.data;
      const cleanPhoneHref = String(s.phone || "").replace(/[^\d+]/g, "");
      const cleanWaDigits = String(s.whatsapp || "").replace(/\D/g, "");

      if (window.shopInfo) {
        if (s.shop_name) window.shopInfo.nameEn = s.shop_name;
        if (s.shop_name_ta) window.shopInfo.nameTa = s.shop_name_ta;
        if (s.tagline_en) window.shopInfo.taglineEn = s.tagline_en;
        if (s.tagline_ta) window.shopInfo.taglineTa = s.tagline_ta;
        if (s.phone) {
          window.shopInfo.phoneDisplay = s.phone;
          window.shopInfo.phoneHref = cleanPhoneHref;
        }
        if (s.whatsapp) {
          window.shopInfo.whatsappDisplay = s.whatsapp;
          window.shopInfo.whatsappDigits = cleanWaDigits;
        }
        if (s.email) window.shopInfo.email = s.email;
        if (s.address_en) window.shopInfo.addressEn = s.address_en;
        if (s.address_ta) window.shopInfo.addressTa = s.address_ta;
        if (s.landmark_en) window.shopInfo.landmarkEn = s.landmark_en;
        if (s.landmark_ta) window.shopInfo.landmarkTa = s.landmark_ta;
        if (s.maps_url) window.shopInfo.googleMapsUrl = s.maps_url;
        if (s.maps_embed_url) window.shopInfo.mapEmbedUrl = s.maps_embed_url;
      }

      if (window.SHOP_DATA) {
        if (s.shop_name) window.SHOP_DATA.brand.nameEn = s.shop_name;
        if (s.shop_name_ta) window.SHOP_DATA.brand.nameTa = s.shop_name_ta;
        if (s.tagline_en) window.SHOP_DATA.brand.taglineEn = s.tagline_en;
        if (s.tagline_ta) window.SHOP_DATA.brand.taglineTa = s.tagline_ta;
        if (s.phone) {
          window.SHOP_DATA.contact.phoneDisplay = s.phone;
          window.SHOP_DATA.contact.phoneHref = cleanPhoneHref;
        }
        if (s.whatsapp) {
          window.SHOP_DATA.contact.whatsappDisplay = s.whatsapp;
          window.SHOP_DATA.contact.whatsappDigits = cleanWaDigits;
        }
        if (s.email) window.SHOP_DATA.contact.email = s.email;
        if (s.address_en) window.SHOP_DATA.contact.addressEn = s.address_en;
        if (s.address_ta) window.SHOP_DATA.contact.addressTa = s.address_ta;
        if (s.landmark_en) window.SHOP_DATA.contact.landmarkEn = s.landmark_en;
        if (s.landmark_ta) window.SHOP_DATA.contact.landmarkTa = s.landmark_ta;
        if (s.maps_url) window.SHOP_DATA.contact.googleMapsUrl = s.maps_url;
        if (s.maps_embed_url) window.SHOP_DATA.contact.mapEmbedUrl = s.maps_embed_url;
      }

      if (window.announcementData) {
        window.announcementData.enabled = Boolean(s.announcement_enabled);
        window.announcementData.textEn = s.announcement_en || "";
        window.announcementData.textTa = s.announcement_ta || "";
      }

      if (s.rates_last_updated && window.ratesMeta) {
        const enFmt = formatTimestamp(s.rates_last_updated, "en");
        const taFmt = formatTimestamp(s.rates_last_updated, "ta");
        if (enFmt) window.ratesMeta.lastUpdatedEn = `${enFmt} IST`;
        if (taFmt) window.ratesMeta.lastUpdatedTa = taFmt;
      }

      anyUpdated = true;
    }

    return { updated: anyUpdated, source: anyUpdated ? "supabase" : "local" };
  }

  /**
   * Fires an anonymous analytics event (`INSERT`-only policy for public users).
   * Never collects names, phone numbers, emails, or personal data.
   */
  async function trackEvent(eventType, targetName = "") {
    if (!client) return;
    const allowed = [
      "page_view",
      "product_view",
      "chatbot_click",
      "preorder_click",
      "call_click",
      "whatsapp_click",
    ];
    if (!allowed.includes(eventType)) return;
    try {
      await client.from("analytics_events").insert({
        event_type: eventType,
        target_name: String(targetName || "").slice(0, 120),
      });
    } catch (_) {
      /* Analytics must never interrupt user experience */
    }
  }

  window.SRS_SUPABASE = {
    config: SUPABASE_CONFIG,
    client,
    isConfigured,
    fetchLiveData,
    trackEvent,
  };
})();
