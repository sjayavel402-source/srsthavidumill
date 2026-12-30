/**
 * S.R.S Thavudu Mill — Centralized Shop Data, Media Registry & Bilingual Content
 * -------------------------------------------------------------------------------
 * Everything editable lives in this single file:
 *   1. `media`      — Logo, hero, storefront & automatic fallback image paths
 *   2. `contact`    — Phone, WhatsApp, email, address & Google Maps links
 *   3. `hours`      — Business hours (powers the live Open/Closed status badge)
 *   4. `promoVideo` — Built-in animated bilingual reel OR your MP4 / YouTube ID
 *   5. `products`   — Individual product image paths, descriptions & daily rates
 *   6. `i18n`       — Complete English (`en`) and Tamil (`ta`) translations
 */

window.SHOP_DATA = {
  /**
   * 1. MEDIA REGISTRY (Easy Modification & Replacement)
   * Swap the image files inside `assets/` OR change any path below.
   * If a product image fails to load, `defaultProductImage` is shown automatically.
   */
  media: {
    logo: "assets/logo.jpg",
    defaultLogoFallback:
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' rx='18' fill='%231E4635'/%3E%3Cpath d='M40 14c-8 10-8 23 0 33 8-10 8-23 0-33z' fill='%23E3B155'/%3E%3Cpath d='M24 30c0 11 6.5 20 16 23-1.5-10-7.5-19-16-23zm32 0c0 11-6.5 20-16 23 1.5-10 7.5-19 16-23z' fill='%23F5D793'/%3E%3Cpath d='M40 52v14' stroke='%23E3B155' stroke-width='4.5' stroke-linecap='round'/%3E%3C/svg%3E",
    heroBanner: "assets/hero-mill.jpg",
    storefront: "assets/mill-exterior.jpg",
    defaultProductImage: "assets/products/default-product.jpg",
  },

  brand: {
    nameEn: (window.shopInfo && window.shopInfo.nameEn) || "S.R.S Thavudu Mill",
    nameTa: (window.shopInfo && window.shopInfo.nameTa) || "எஸ்.ஆர்.எஸ் தவுடு மில்",
    shortName: "S.R.S",
    taglineEn: (window.shopInfo && window.shopInfo.taglineEn) || "Quality Cattle Feed & Pure Karukka Rice Bran",
    taglineTa: (window.shopInfo && window.shopInfo.taglineTa) || "தரமான கால்நடை தீவனம் & சுத்தமான கருக்கா தவிடு",
  },

  /**
   * 2. CONTACT DETAILS & GOOGLE MAPS LOCATION
   * Automatically synced from `window.shopInfo` inside `js/data.js`.
   */
  contact: {
    phoneDisplay: (window.shopInfo && window.shopInfo.phoneDisplay) || "+91 98400 12345",
    phoneHref: (window.shopInfo && window.shopInfo.phoneHref) || "+919840012345",
    whatsappDisplay: (window.shopInfo && window.shopInfo.whatsappDisplay) || "+91 98400 12345",
    whatsappDigits: (window.shopInfo && window.shopInfo.whatsappDigits) || "919840012345",
    email: (window.shopInfo && window.shopInfo.email) || "info@srsthavudumill.in",
    addressEn:
      (window.shopInfo && window.shopInfo.addressEn) ||
      "No. 42, Mill Road, Near Bus Stand, Main Market Area, Tamil Nadu – 600001",
    addressTa:
      (window.shopInfo && window.shopInfo.addressTa) ||
      "எண். 42, மில் சாலை, பேருந்து நிலையம் அருகில், முக்கிய சந்தை பகுதி, தமிழ்நாடு – 600001",
    landmarkEn:
      (window.shopInfo && window.shopInfo.landmarkEn) ||
      "Opposite Old Grain Market Yard (Easy tractor & tempo loading access)",
    landmarkTa:
      (window.shopInfo && window.shopInfo.landmarkTa) ||
      "பழைய தானிய சந்தை எதிரில் (டிராக்டர் மற்றும் டெம்போ ஏற்றுவதற்கு எளிய வழி)",
    mapQuery: (window.shopInfo && window.shopInfo.mapQuery) || "Tamil Nadu Grain Market Mill Road",
    googleMapsUrl:
      (window.shopInfo && window.shopInfo.googleMapsUrl) ||
      "https://maps.google.com/?q=Tamil+Nadu+Grain+Market+Mill+Road",
    mapEmbedUrl:
      (window.shopInfo && window.shopInfo.mapEmbedUrl) ||
      "https://maps.google.com/maps?q=Tamil+Nadu+Grain+Market+Mill+Road&t=&z=13&ie=UTF8&iwloc=&output=embed",
  },

  /**
   * 3. BUSINESS HOURS (24-hour IST format)
   * day: 0 = Sunday, 1 = Monday, ..., 6 = Saturday
   */
  hours: {
    timezone: "Asia/Kolkata",
    schedule: [
      { days: [1, 2, 3, 4, 5, 6], open: "06:30", close: "20:00", labelEn: "Mon – Sat", labelTa: "திங்கள் – சனி", timeText: "6:30 AM – 8:00 PM" },
      { days: [0], open: "07:00", close: "13:30", labelEn: "Sunday", labelTa: "ஞாயிறு", timeText: "7:00 AM – 1:30 PM" },
    ],
  },

  /**
   * 4. PROMOTIONAL VIDEO SECTION
   * Leave `externalMp4Url` and `youtubeId` empty to play the built-in bilingual
   * animated promotional reel (featuring your official logo & mill photos).
   */
  promoVideo: {
    externalMp4Url: "", // e.g., "assets/promo-video.mp4"
    youtubeId: "",      // e.g., "dQw4w9WgXcQ"
    poster: "assets/hero-mill.jpg",
    durationLabel: "0:32",
    scenes: [
      {
        id: "mill",
        durationSec: 8,
        image: "assets/hero-mill.jpg",
        showLogoCard: true,
        chapterEn: "Our Mill",
        chapterTa: "எங்கள் மில்",
        eyebrowEn: "Welcome to",
        eyebrowTa: "அன்புடன் வரவேற்கிறோம்",
        titleEn: "S.R.S Thavudu Mill",
        titleTa: "எஸ்.ஆர்.எஸ் தவுடு மில்",
        subtitleEn: "Quality cattle feed and freshly milled golden rice bran directly from our mill floor.",
        subtitleTa: "தரமான கால்நடை தீவனம் மற்றும் தினமும் புதிதாக அரைக்கப்பட்ட சுத்தமான கருக்கா தவிடு.",
        zoomFrom: 1.02,
        zoomTo: 1.12,
        panX: -12,
        panY: -4,
      },
      {
        id: "bran",
        durationSec: 8,
        image: "assets/products/rice-bran-fine.jpg",
        showLogoCard: false,
        chapterEn: "Rice Bran",
        chapterTa: "அரிசி தவுடு",
        eyebrowEn: "Pure & Nutrient-Rich",
        eyebrowTa: "தூய & சத்தான",
        titleEn: "Fine Arisi Thavudu",
        titleTa: "சன்ன அரிசி தவுடு",
        subtitleEn: "100% unadulterated golden rice bran, digitally weighed in 25 kg & 50 kg bags and loose retail.",
        subtitleTa: "கலப்படமில்லாத தங்க நிற அரிசி தவுடு — 25 & 50 கிலோ மூட்டை மற்றும் சில்லறை அளவில்.",
        zoomFrom: 1.1,
        zoomTo: 1.01,
        panX: 10,
        panY: 4,
      },
      {
        id: "feed",
        durationSec: 8,
        image: "assets/products/cattle-feed-pellets.jpg",
        showLogoCard: false,
        chapterEn: "Cattle Feed",
        chapterTa: "தீவன வகைகள்",
        eyebrowEn: "Complete Farm Nutrition",
        eyebrowTa: "பண்ணை ஊட்டச்சத்து",
        titleEn: "Feed Pellets & Oil Cakes",
        titleTa: "மாட்டுத் தீவனம் & புண்ணாக்கு",
        subtitleEn: "Balanced dairy pellets, groundnut oil cake, broken rice, and cracked maize for healthy livestock.",
        subtitleTa: "கறவை மாடுகளுக்கான தீவன உருண்டைகள், கடலைப் புண்ணாக்கு, குருணை மற்றும் மக்காச்சோளம்.",
        zoomFrom: 1.02,
        zoomTo: 1.11,
        panX: 8,
        panY: -6,
      },
      {
        id: "visit",
        durationSec: 8,
        image: "assets/mill-exterior.jpg",
        showLogoCard: true,
        chapterEn: "Visit & Pre-Order",
        chapterTa: "முன்பதிவு & வருகை",
        eyebrowEn: "Wholesale & Retail",
        eyebrowTa: "மொத்தம் & சில்லறை",
        titleEn: "Pre-Order & Save Time",
        titleTa: "முன்பதிவு & நேரடி விலை",
        subtitleEn: "Reserve bags online, request bulk farm delivery, or visit S.R.S Thavudu Mill today.",
        subtitleTa: "மூட்டைகளை முன்பதிவு செய்யுங்கள், மொத்த ஆர்டர் கேளுங்கள் அல்லது நேரில் வருகை தாருங்கள்.",
        zoomFrom: 1.08,
        zoomTo: 1.0,
        panX: -8,
        panY: 0,
      },
    ],
  },

  /**
   * 5. PRODUCT CATEGORIES & CATALOG
   * Each product points to its own dedicated file inside `assets/products/`.
   * If any image file is missing, it automatically falls back to `media.defaultProductImage`.
   */
  categories: [
    { id: "all", labelEn: "All Products", labelTa: "அனைத்து பொருட்கள்" },
    { id: "bran", labelEn: "Bran & Husk", labelTa: "தவிடு & பூசா" },
    { id: "feed", labelEn: "Cattle Feed", labelTa: "தீவன வகைகள்" },
    { id: "grain", labelEn: "Corn & Flour", labelTa: "மக்காச்சோளம் & மாவு" },
  ],

  // Products are loaded directly from js/data.js (`window.productsData`)
  // so you only need to update daily rates, units, stock & images in one place!
  products: Array.isArray(window.productsData) ? window.productsData : [],

  /**
   * 6. BILINGUAL UI TRANSLATIONS (English & Tamil)
   */
  i18n: {
    en: {
      pageTitle: "S.R.S Thavudu Mill — Quality Cattle Feed & Pure Karukka Rice Bran",
      skipToContent: "Skip to main content",
      navHome: "Home",
      navProducts: "Products",
      navPreorder: "Pre-Order",
      navVideo: "Video",
      navLocation: "Location",
      navContact: "Contact",
      navCall: "Call Now",
      menuLabel: "Open navigation menu",
      closeMenuLabel: "Close navigation menu",

      heroEyebrow: "Freshly Milled Daily • Wholesale & Retail",
      heroStoreName: "S.R.S Thavudu Mill",
      heroTitle: "Pure Karukka Rice Bran & Quality Cattle Feed, Direct from the Mill.",
      heroSubtitle:
        "Welcome to S.R.S Thavudu Mill. We supply clean, nutrient-rich karukka rice bran (thavidu), balanced cattle feed pellets, cold-pressed oil cakes, and custom grain grinding at fair daily rates for farmers and families.",
      heroCtaProducts: "View Products & Rates",
      heroCtaPreorder: "Pre-Order / Bulk Enquiry",
      stat1Title: "Fresh Daily",
      stat1Desc: "Cleanly milled stock",
      stat2Title: "25 kg / 50 kg",
      stat2Desc: "Bags & loose retail",
      stat3Title: "Bulk Loading",
      stat3Desc: "Easy farm pickup",
      scrollHint: "Explore products",

      productsEyebrow: "Our Offerings",
      productsTitle: "Products & Current Rates",
      productsSubtitle:
        "Transparent mill-direct pricing for both retail and bulk farm orders. Update daily rates, availability, and image paths anytime in js/data.js.",
      searchPlaceholder: "Search karukkai, poosa, feed, corn flour...",
      viewCards: "Cards",
      viewTable: "Rate List",
      ratesNote: "Indicative sample rates shown (update anytime in js/data.js). Digital weighing on every order.",
      inStockLabel: "In Stock",
      looseLabel: "Retail Rate",
      wholesaleLabel: "Wholesale",
      preorderShortBtn: "Pre-Order",
      whatsappBtn: "WhatsApp",
      tableProduct: "Product",
      tableUse: "Best For",
      tableRetail: "Retail Rate",
      tableBag: "50 kg Bag",
      tableAction: "Action",
      noResults: "No matching products found. Try clearing your search or switching category.",
      clearSearch: "Clear search",

      trustTitle: "Why Local Farmers Trust S.R.S",
      trust1Title: "Pure & Unadulterated",
      trust1Desc: "Clean, freshly milled bran and authentic pressed oil cakes with zero filler dust.",
      trust2Title: "Digital Weighing",
      trust2Desc: "Every loose kilo and 50 kg sack is weighed transparently right in front of you.",
      trust3Title: "Fair Direct Pricing",
      trust3Desc: "Honest mill-floor rates without middlemen, saving money on regular farm orders.",
      trust4Title: "Fast Farm Loading",
      trust4Desc: "Spacious courtyard access for autos, tempos, tractors, and bulk pickups.",

      /* Pre-Order & Bulk Enquiry Section */
      preorderEyebrow: "Reserve Ahead • Save Time",
      preorderTitle: "Pre-Order & Bulk Enquiry",
      preorderSubtitle:
        "Book your rice bran and cattle feed ahead for ready pickup or local delivery, or submit a bulk wholesale enquiry for dairy farms, poultry farms, and retail shops.",
      tabPreorder: "Quick Pre-Order",
      tabBulk: "Bulk / Farm Enquiry",

      poProductLabel: "Select Product",
      poPackLabel: "Pack Size",
      poPack50: "50 kg Bag",
      poPack25: "25 kg Bag",
      poPackKg: "Loose (kg)",
      poQtyLabel: "Quantity",
      poFulfillLabel: "Collection Method",
      poPickup: "Mill Pickup",
      poDelivery: "Local Delivery",
      poDateLabel: "Preferred Date",
      poNameLabel: "Your Name",
      poPhoneLabel: "Mobile Number",
      poAddressLabel: "Village / Delivery Note (Optional)",
      poAddressPlaceholder: "e.g. Delivery near Panchayat office, morning preferred",
      poEstimateLabel: "Estimated Total",
      poEstimateNote: "Indicative mill estimate — final bill confirmed by phone/WhatsApp on exact daily rate & weighing.",
      poUnitRateLabel: "Unit Rate",
      poSelectedLabel: "Selected Item",
      poSendWaBtn: "Confirm Pre-Order via WhatsApp",
      poSaveRefBtn: "Save Pre-Order Reference",
      poRefHeading: "Pre-Order Saved!",
      poRefSub: "Your booking reference is ready. Call or send it on WhatsApp so we keep your bags packed.",
      poRefCodeLabel: "Reference ID",
      poRefWaFollow: "Send Reference on WhatsApp",

      bkBusinessLabel: "Farm / Business Type",
      bkTypes: ["Dairy Farm", "Poultry Farm", "Goat / Sheep Farm", "Feed Retail Shop", "Other"],
      bkProductsLabel: "Select Products Required (Choose one or more)",
      bkVolumeLabel: "Estimated Order Volume",
      bkVolumes: ["10 – 25 Bags", "25 – 50 Bags", "50 – 100 Bags", "100+ Bags / Ton Load"],
      bkFreqLabel: "Order Frequency",
      bkFreqs: ["One-Time Order", "Weekly Supply", "Fortnightly", "Monthly Contract"],
      bkNameLabel: "Contact Person / Farm Name",
      bkNamePlaceholder: "e.g. Sri Murugan Dairy Farm",
      bkPhoneLabel: "Phone Number",
      bkLocationLabel: "Village / Town",
      bkLocationPlaceholder: "e.g. Pollachi / Karur / Nearest town",
      bkNotesLabel: "Additional Details",
      bkNotesPlaceholder: "Preferred loading vehicle, delivery date, or mix requirements...",
      bkSendWaBtn: "Send Bulk Enquiry via WhatsApp",
      bkSaveBtn: "Request Wholesale Callback",
      bkSavedHeading: "Bulk Enquiry Recorded!",
      bkSavedSub: "Thank you. Our mill team will contact you with today's best wholesale mill-direct pricing.",
      bkErrProducts: "Please select at least one product for your bulk enquiry.",

      videoEyebrow: "Inside Our Mill",
      videoTitle: "Know More About Our Shop",
      videoSubtitle:
        "Watch this short video to learn about S.R.S Thavudu Mill — our shop details, available cattle feed and rice bran products, and the fresh quality we deliver every day.",
      videoBadge: "Promotional Video",
      videoConfigNote:
        "Video file path: assets/videos/srs-star-video.mp4 (thumbnail: assets/images/video-thumbnail.jpg). Tap Play to watch with sound.",
      videoUnsupported: "Your browser does not support HTML5 video playback.",
      videoMissingNote:
        "To display your shop video here, add your MP4 file at assets/videos/srs-star-video.mp4 (editable in js/data.js).",

      locationEyebrow: "Visit the Mill",
      locationTitle: "Shop Location & Google Maps",
      locationSubtitle: "Conveniently situated with spacious loading space for quick retail stops and bulk farm pickups.",
      addressHeading: "Mill Address",
      landmarkHeading: "Landmark & Access",
      hoursHeading: "Opening Hours",
      openNow: "Open Now",
      closedNow: "Closed Now",
      directionsBtn: "Open in Google Maps",
      copyAddressBtn: "Copy Address",
      addressCopied: "Address copied to clipboard!",
      mapFallbackNote: "If the map doesn't load offline, tap \"Open in Google Maps\" for directions.",

      contactEyebrow: "Reach Us Anytime",
      contactTitle: "Shop Contact & Location",
      contactSubtitle: "Reach S.R.S Thavudu Mill directly by phone, WhatsApp, or visit our shop using Google Maps directions below.",
      callNowAction: "Call Now",
      whatsappChatAction: "WhatsApp Chat",
      getDirectionsAction: "Get Directions",
      contactPhoneLabel: "Phone",
      contactWhatsappLabel: "WhatsApp",
      contactAddressLabel: "Address",
      contactMapTitle: "Find Us on Google Maps",
      footerCopyrightText: "© 2026 S.R.S Thavudu Mill. All rights reserved.",
      callCardTitle: "Call Directly",
      callCardDesc: "Quick phone support for stock & loading",
      copyPhoneBtn: "Copy Number",
      phoneCopied: "Phone number copied!",
      waCardTitle: "WhatsApp Order",
      waCardDesc: "Fastest reply for rates & bulk quotes",
      waCardBtn: "Chat on WhatsApp",
      emailCardTitle: "Email Us",
      emailCardDesc: "For wholesale & regular supply contracts",
      formTitle: "Send a Quick Message",
      formSubtitle: "Ask anything about daily rates, milling timings, or stock availability.",
      labelName: "Your Name",
      placeholderName: "e.g. Murugan K.",
      labelPhone: "Phone Number",
      placeholderPhone: "e.g. 98400 12345",
      labelProduct: "Product / Service Needed",
      selectGeneral: "General Inquiry",
      labelMessage: "Quantity & Message",
      placeholderMessage: "e.g. Do you have fresh fine rice bran ready today?",
      submitWaBtn: "Send via WhatsApp",
      submitSaveBtn: "Request Callback",
      formSuccessWa: "Opening WhatsApp with your message ready to send!",
      formSuccessCallback: "Thank you! Your message is ready. We'll reach out shortly — for fastest help, call us directly.",
      formErrorName: "Please enter your name.",
      formErrorPhone: "Please enter a valid 10-digit phone number.",

      footerAbout: "Your trusted neighborhood source for Pure Karukka Rice Bran, quality cattle & poultry feeds, cold-pressed oil cakes, and custom grain grinding.",
      footerQuickLinks: "Quick Links",
      footerContact: "Contact",
      footerNote: "Replace assets/logo.jpg and files in assets/products/ anytime. Sample rates & address editable in data.js.",
      footerRights: "All rights reserved.",

      bottomCall: "Call",
      bottomWa: "WhatsApp",
      bottomMap: "Map",
      bottomChat: "Chat",

      chatFabLabel: "Ask Assistant",
      chatTitle: "S.R.S Mill Assistant",
      chatStatus: "Online • 5 Quick Options",
      chatClose: "Close chat",
      chatWelcome: "Vanakkam! 🙏 Welcome to S.R.S Thavudu Mill. Tap any of the 5 options below for instant help:",
      chatTyping: "Checking...",
      chatOptions: [
        { id: "rates", icon: "tag", label: "Product Rates & List" },
        { id: "preorder", icon: "bag", label: "Pre-Order & Bulk Enquiry" },
        { id: "location", icon: "pin", label: "Shop Location & Timings" },
        { id: "milling", icon: "gear", label: "Grain Grinding Service" },
        { id: "contact", icon: "phone", label: "Talk to Owner / Contact" },
      ],
      chatActions: {
        viewProducts: "View Products",
        openPreorder: "Go to Pre-Order",
        openBulk: "Bulk Enquiry Form",
        openMaps: "Open Google Maps",
        whatsappOrder: "Order on WhatsApp",
        callNow: "Call Mill Now",
        bookMilling: "Ask About Grinding",
      },
      chatReplies: {
        preorderIntro: "Skip the wait! Pre-order 25 kg / 50 kg bags or loose kg ahead for quick pickup or local farm delivery.",
        preorderPoints: [
          "Instant estimated total calculator in our Pre-Order section",
          "Special wholesale rates on 10+ bag bulk farm orders",
          "Same-day loading for tempos, autos & tractors",
        ],
        millingIntro: "Bring your own maize, grains, or cattle feed mix for clean, accurate custom grinding!",
        millingPoints: [
          "Fine or coarse grind options to suit your livestock",
          "Sample milling charge: ₹4 / kg (₹180 / 50 kg batch)",
          "Quick same-day turnaround during mill hours",
        ],
        contactIntro: "Our mill desk is happy to help you with live daily rates, stock confirmation, and orders.",
        locationIntro: "You're always welcome to visit us directly at S.R.S Thavudu Mill:",
        ratesIntro: "Here are our current indicative mill rates (per kg / 50 kg bag):",
      },
    },

    ta: {
      pageTitle: "எஸ்.ஆர்.எஸ் தவுடு மில் — தரமான கால்நடை தீவனம் & சுத்தமான கருக்கா தவிடு",
      skipToContent: "முதன்மை உள்ளடக்கத்திற்குச் செல்ல",
      navHome: "முகப்பு",
      navProducts: "பொருட்கள்",
      navPreorder: "முன்பதிவு",
      navVideo: "காணொளி",
      navLocation: "இடம்",
      navContact: "தொடர்பு",
      navCall: "அழைக்க",
      menuLabel: "பட்டியலைத் திறக்க",
      closeMenuLabel: "பட்டியலை மூட",

      heroEyebrow: "தினமும் புதிய அரைவை • மொத்தம் & சில்லறை",
      heroStoreName: "எஸ்.ஆர்.எஸ் தவுடு மில்",
      heroTitle: "சுத்தமான கருக்கா தவிடு & தரமான கால்நடை தீவனம் — நேரடியாக மில்லில் இருந்து.",
      heroSubtitle:
        "எஸ்.ஆர்.எஸ் தவுடு மில்லுக்கு அன்புடன் வரவேற்கிறோம். விவசாயிகள் மற்றும் குடும்பங்களுக்காக சுத்தமான கருக்கா தவிடு, சத்தான மாட்டுத் தீவனம், செக்கு புண்ணாக்கு மற்றும் தானிய அரைவை சேவையை நியாயமான விலையில் வழங்குகிறோம்.",
      heroCtaProducts: "பொருட்கள் & விலை",
      heroCtaPreorder: "முன்பதிவு / மொத்த ஆர்டர்",
      stat1Title: "தினசரி புதியது",
      stat1Desc: "சுத்தமான அரைவை இருப்பு",
      stat2Title: "25 / 50 கிலோ",
      stat2Desc: "மூட்டை & சில்லறை விற்பனை",
      stat3Title: "வாகன வசதி",
      stat3Desc: "எளிய ஏற்றுமதி இடம்",
      scrollHint: "பொருட்களைக் காண்க",

      productsEyebrow: "எங்கள் பொருட்கள்",
      productsTitle: "தீவன வகைகள் & தற்போதைய விலை",
      productsSubtitle:
        "சில்லறை மற்றும் மொத்த ஆர்டர்களுக்கு நேரடி மில் விலை. தினசரி விலை, இருப்பு நிலை மற்றும் படங்களை js/data.js கோப்பில் எளிதாக மாற்றலாம்.",
      searchPlaceholder: "கருக்காய், பூசா, தீவனம், மாவு தேடுக...",
      viewCards: "அட்டைகள்",
      viewTable: "விலைப் பட்டியல்",
      ratesNote: "மாதிரி விலைகள் காட்டப்பட்டுள்ளன (js/data.js கோப்பில் எளிதாக மாற்றலாம்). துல்லியமான டிஜிட்டல் எடை.",
      inStockLabel: "இருப்பில் உள்ளது",
      looseLabel: "சில்லறை விலை",
      wholesaleLabel: "மொத்த விலை",
      preorderShortBtn: "முன்பதிவு",
      whatsappBtn: "வாட்ஸ்அப்",
      tableProduct: "பொருள்",
      tableUse: "பயன்பாடு",
      tableRetail: "சில்லறை",
      tableBag: "50 கிலோ மூட்டை",
      tableAction: "ஆர்டர்",
      noResults: "தேடிய பொருள் கிடைக்கவில்லை. வேறு பெயரில் தேடிப் பாருங்கள்.",
      clearSearch: "தேடலை அழிக்க",

      trustTitle: "விவசாயிகள் எஸ்.ஆர்.எஸ் மில்லை நம்புவது ஏன்?",
      trust1Title: "கலப்படமற்ற தூய தரம்",
      trust1Desc: "தூசி, உமி இல்லாத புதிய அரிசி தவுடு மற்றும் சுத்தமான செக்கு புண்ணாக்கு.",
      trust2Title: "டிஜிட்டல் எடை",
      trust2Desc: "ஒவ்வொரு சில்லறை மற்றும் 50 கிலோ மூட்டையும் உங்கள் முன்னிலையில் எடை போடப்படும்.",
      trust3Title: "நியாயமான நேரடி விலை",
      trust3Desc: "இடைத்தரகர்கள் இன்றி நேரடி மில் விலையில் சேமிக்கலாம்.",
      trust4Title: "விரைவான ஏற்று வசதி",
      trust4Desc: "ஆட்டோ, டெம்போ மற்றும் டிராக்டர் எளிதாக வந்து செல்ல விசாலமான இடம்.",

      /* Pre-Order & Bulk Enquiry Section */
      preorderEyebrow: "முன்கூட்டியே பதிவு • நேரத்தைச் சேமிக்க",
      preorderTitle: "முன்பதிவு & மொத்த விசாரணை",
      preorderSubtitle:
        "நேரில் எடுத்துச் செல்ல அல்லது உள்ளூர் டெலிவரிக்கு தவுடு & தீவனங்களை முன்பதிவு செய்யுங்கள். மாட்டுப் பண்ணை, கோழிப் பண்ணை மற்றும் கடைகளுக்கான மொத்த ஆர்டர்களையும் அனுப்பலாம்.",
      tabPreorder: "விரைவு முன்பதிவு",
      tabBulk: "மொத்த ஆர்டர் / பண்ணை",

      poProductLabel: "பொருளைத் தேர்வு செய்க",
      poPackLabel: "அளவு / மூட்டை வகை",
      poPack50: "50 கிலோ மூட்டை",
      poPack25: "25 கிலோ மூட்டை",
      poPackKg: "சில்லறை (கிலோ)",
      poQtyLabel: "எண்ணிக்கை",
      poFulfillLabel: "பெறும் முறை",
      poPickup: "மில்லில் நேரில்",
      poDelivery: "உள்ளூர் டெலிவரி",
      poDateLabel: "தேவையான தேதி",
      poNameLabel: "உங்கள் பெயர்",
      poPhoneLabel: "தொலைபேசி எண்",
      poAddressLabel: "ஊர் / டெலிவரி குறிப்பு (விருப்பம்)",
      poAddressPlaceholder: "உ.ம். பஞ்சாயத்து அலுவலகம் அருகில், காலை நேரம்",
      poEstimateLabel: "மதிப்பிடப்பட்ட தொகை",
      poEstimateNote: "இது மாதிரி மதிப்பீடு மட்டுமே — அன்றைய விலை & எடை அடிப்படையில் இறுதி தொகை உறுதிப்படுத்தப்படும்.",
      poUnitRateLabel: "ஒரு யூனிட் விலை",
      poSelectedLabel: "தேர்ந்தெடுத்த பொருள்",
      poSendWaBtn: "வாட்ஸ்அப் வழியாக முன்பதிவு",
      poSaveRefBtn: "முன்பதிவு எண்ணைச் சேமி",
      poRefHeading: "முன்பதிவு சேமிக்கப்பட்டது!",
      poRefSub: "உங்கள் முன்பதிவு எண் தயார். மூட்டைகளைத் தயாராக வைக்க வாட்ஸ்அப்பில் அனுப்பவும் அல்லது அழைக்கவும்.",
      poRefCodeLabel: "முன்பதிவு எண்",
      poRefWaFollow: "முன்பதிவை வாட்ஸ்அப்பில் அனுப்பு",

      bkBusinessLabel: "பண்ணை / தொழில் வகை",
      bkTypes: ["மாட்டுப் பண்ணை", "கோழிப் பண்ணை", "ஆட்டுப் பண்ணை", "தீவன கடை", "மற்றவை"],
      bkProductsLabel: "தேவையான பொருட்கள் (ஒன்றுக்கு மேற்பட்டவை தேர்வு செய்யலாம்)",
      bkVolumeLabel: "தேவையான மொத்த அளவு",
      bkVolumes: ["10 – 25 மூட்டைகள்", "25 – 50 மூட்டைகள்", "50 – 100 மூட்டைகள்", "100+ மூட்டைகள் / டன்"],
      bkFreqLabel: "ஆர்டர் இடைவெளி",
      bkFreqs: ["ஒருமுறை ஆர்டர்", "வாராந்திர சப்ளை", "இரு வாரங்களுக்கு ஒருமுறை", "மாதாந்திர ஒப்பந்தம்"],
      bkNameLabel: "பெயர் / பண்ணையின் பெயர்",
      bkNamePlaceholder: "உ.ம். ஸ்ரீ முருகன் மாட்டுப் பண்ணை",
      bkPhoneLabel: "தொலைபேசி எண்",
      bkLocationLabel: "ஊர் / நகரம்",
      bkLocationPlaceholder: "உ.ம். பொள்ளாச்சி / கரூர் / அருகிலுள்ள ஊர்",
      bkNotesLabel: "கூடுதல் விவரங்கள்",
      bkNotesPlaceholder: "வாகன வசதி, தேதி அல்லது கலவை விவரம்...",
      bkSendWaBtn: "மொத்த விசாரணையை வாட்ஸ்அப்பில் அனுப்புக",
      bkSaveBtn: "அழைப்புக்குப் பதிவு செய்க",
      bkSavedHeading: "மொத்த விசாரணை பதிவு செய்யப்பட்டது!",
      bkSavedSub: "நன்றி! இன்றைய சிறந்த நேரடி மில் விலையுடன் எங்கள் குழு விரைவில் தொடர்பு கொள்ளும்.",
      bkErrProducts: "தயவுசெய்து குறைந்தது ஒரு பொருளையாவது தேர்வு செய்யவும்.",

      videoEyebrow: "எங்கள் மில் அறிமுகம்",
      videoTitle: "எங்கள் கடையைப் பற்றி தெரிந்துகொள்ளுங்கள்",
      videoSubtitle:
        "எங்கள் கடையின் விவரங்கள், கையிருப்பில் உள்ள தவிடு மற்றும் கால்நடை தீவனப் பொருட்கள் மற்றும் பொருட்களின் தூய தரம் குறித்து அறிய இந்தச் சிறு காணொளியைப் பாருங்கள்.",
      videoBadge: "அறிமுகக் காணொளி",
      videoConfigNote:
        "காணொளி கோப்பு: assets/videos/srs-star-video.mp4 (படம்: assets/images/video-thumbnail.jpg). ஒலியுடன் பார்க்க Play பொத்தானை அழுத்தவும்.",
      videoUnsupported: "உங்கள் உலாவி HTML5 காணொளியை ஆதரிக்கவில்லை.",
      videoMissingNote:
        "உங்கள் கடை காணொளியை இங்கே காட்ட, assets/videos/srs-star-video.mp4 கோப்பைச் சேர்க்கவும் (js/data.js-ல் மாற்றலாம்).",

      locationEyebrow: "நேரில் வருகை தாருங்கள்",
      locationTitle: "கடை இடம் & கூகுள் மேப்",
      locationSubtitle: "சில்லறை மற்றும் மொத்த ஆர்டர்களை எளிதாகப் பெற விசாலமான இடவசதியுடன் அமைந்துள்ளது.",
      addressHeading: "மில் முகவரி",
      landmarkHeading: "அடையாளம் & வழி",
      hoursHeading: "திறந்திருக்கும் நேரம்",
      openNow: "தற்போது திறந்துள்ளது",
      closedNow: "தற்போது மூடப்பட்டுள்ளது",
      directionsBtn: "கூகுள் மேப்பில் வழி",
      copyAddressBtn: "முகவரியை நகலெடு",
      addressCopied: "முகவரி நகலெடுக்கப்பட்டது!",
      mapFallbackNote: "இணையம் இல்லாவிட்டால் \"கூகுள் மேப்பில் வழி\" பொத்தானைத் தட்டவும்.",

      contactEyebrow: "எப்போதும் தொடர்பு கொள்ள",
      contactTitle: "தொடர்பு விவரங்கள் & வழி",
      contactSubtitle: "தொலைபேசி, வாட்ஸ்அப் வழியாக எங்களை நேரடியாகத் தொடர்பு கொள்ளுங்கள் அல்லது கூகுள் மேப் மூலம் கடைக்கு நேரில் வாருங்கள்.",
      callNowAction: "இப்போது அழைக்க",
      whatsappChatAction: "வாட்ஸ்அப் உரையாடல்",
      getDirectionsAction: "வழி அறிக",
      contactPhoneLabel: "தொலைபேசி",
      contactWhatsappLabel: "வாட்ஸ்அப்",
      contactAddressLabel: "முகவரி",
      contactMapTitle: "கூகுள் மேப்பில் எங்கள் கடை",
      footerCopyrightText: "© 2026 எஸ்.ஆர்.எஸ் தவுடு மில். அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.",
      callCardTitle: "நேரடியாக அழைக்க",
      callCardDesc: "இருப்பு மற்றும் விலை விவரங்களுக்கு",
      copyPhoneBtn: "எண்ணை நகலெடு",
      phoneCopied: "தொலைபேசி எண் நகலெடுக்கப்பட்டது!",
      waCardTitle: "வாட்ஸ்அப் ஆர்டர்",
      waCardDesc: "விலை மற்றும் மொத்த ஆர்டருக்கு விரைவான பதில்",
      waCardBtn: "வாட்ஸ்அப்பில் பேச",
      emailCardTitle: "மின்னஞ்சல்",
      emailCardDesc: "மொத்த ஒப்பந்தம் மற்றும் தொடர் சப்ளைக்கு",
      formTitle: "விரைவான செய்தி அனுப்புக",
      formSubtitle: "இன்றைய விலை, அரைவை நேரம் அல்லது இருப்பு குறித்து எதுவும் கேட்கலாம்.",
      labelName: "உங்கள் பெயர்",
      placeholderName: "உ.ம். முருகன்",
      labelPhone: "தொலைபேசி எண்",
      placeholderPhone: "உ.ம். 98400 12345",
      labelProduct: "தேவையான பொருள் / சேவை",
      selectGeneral: "பொது விசாரணை",
      labelMessage: "அளவு & செய்தி",
      placeholderMessage: "உ.ம். இன்று புதிய சன்ன அரிசி தவுடு உள்ளதா?",
      submitWaBtn: "வாட்ஸ்அப் மூலம் அனுப்புக",
      submitSaveBtn: "அழைப்புக்குப் பதிவு செய்க",
      formSuccessWa: "உங்கள் செய்தியுடன் வாட்ஸ்அப் திறக்கிறது!",
      formSuccessCallback: "நன்றி! உங்கள் கோரிக்கை பதிவு செய்யப்பட்டது. விரைவில் தொடர்பு கொள்கிறோம்.",
      formErrorName: "உங்கள் பெயரை உள்ளிடவும்.",
      formErrorPhone: "சரியான 10 இலக்க தொலைபேசி எண்ணை உள்ளிடவும்.",

      footerAbout: "சுத்தமான கருக்கா தவிடு, தரமான கால்நடை & கோழி தீவனங்கள், செக்கு புண்ணாக்கு மற்றும் தானிய அரைவை சேவைக்கான உங்கள் நம்பகமான இடம்.",
      footerQuickLinks: "விரைவு இணைப்புகள்",
      footerContact: "தொடர்பு விவரம்",
      footerNote: "assets/logo.jpg மற்றும் assets/products/ படங்களை எப்போது வேண்டுமானாலும் மாற்றலாம். மாதிரி விலைகள் data.js-ல் உள்ளன.",
      footerRights: "அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.",

      bottomCall: "அழைப்பு",
      bottomWa: "வாட்ஸ்அப்",
      bottomMap: "வழி",
      bottomChat: "உதவி",

      chatFabLabel: "உதவியாளர்",
      chatTitle: "மில் உதவியாளர்",
      chatStatus: "இணைப்பில் • 5 விரைவு தேர்வுகள்",
      chatClose: "அரட்டையை மூடு",
      chatWelcome: "வணக்கம்! 🙏 எஸ்.ஆர்.எஸ் தவுடு மில்லுக்கு வரவேற்கிறோம். உடனடி உதவிக்கு கீழே உள்ள 5 தேர்வுகளில் ஒன்றைத் தட்டவும்:",
      chatTyping: "பார்க்கிறது...",
      chatOptions: [
        { id: "rates", icon: "tag", label: "பொருட்கள் & விலை" },
        { id: "preorder", icon: "bag", label: "முன்பதிவு & மொத்த ஆர்டர்" },
        { id: "location", icon: "pin", label: "இடம் & நேரம்" },
        { id: "milling", icon: "gear", label: "தானிய அரைவை சேவை" },
        { id: "contact", icon: "phone", label: "உரிமையாளர் தொடர்பு" },
      ],
      chatActions: {
        viewProducts: "பொருட்களைக் காண்க",
        openPreorder: "முன்பதிவு செய்ய",
        openBulk: "மொத்த ஆர்டர் படிவம்",
        openMaps: "கூகுள் மேப் வழி",
        whatsappOrder: "வாட்ஸ்அப் ஆர்டர்",
        callNow: "உடனே அழைக்க",
        bookMilling: "அரைவை விவரம்",
      },
      chatReplies: {
        preorderIntro: "காத்திருக்க வேண்டாம்! 25 / 50 கிலோ மூட்டைகள் அல்லது சில்லறை அளவில் முன்பதிவு செய்து நேரத்தைச் சேமிக்கலாம்.",
        preorderPoints: [
          "முன்பதிவு பகுதியில் உடனடி தொகை மதிப்பீட்டைப் பார்க்கலாம்",
          "10+ மூட்டை மொத்த ஆர்டருக்கு சிறப்பு நேரடி மில் விலை",
          "ஆட்டோ, டெம்போ & டிராக்டர் ஏற்ற விசாலமான இடவசதி",
        ],
        millingIntro: "உங்கள் மக்காச்சோளம், தானியம் மற்றும் தீவன கலவைகளை சுத்தமாக அரைத்து தருகிறோம்!",
        millingPoints: [
          "தேவைக்கேற்ப சன்ன அல்லது கொரகொர அரைவை",
          "மாதிரி கட்டணம்: ₹4 / கிலோ (50 கிலோ மூட்டை ₹180)",
          "மில் திறந்த நேரத்தில் அன்றே பெற்றுக்கொள்ளலாம்",
        ],
        contactIntro: "அன்றைய விலை, இருப்பு மற்றும் ஆர்டர் விவரங்களுக்கு எப்போதும் எங்களைத் தொடர்பு கொள்ளலாம்.",
        locationIntro: "எஸ்.ஆர்.எஸ் தவுடு மில்லுக்கு நேரில் வர உங்களை அன்புடன் வரவேற்கிறோம்:",
        ratesIntro: "எங்கள் தற்போதைய மாதிரி மில் விலைகள் (கிலோ / 50 கிலோ மூட்டை):",
      },
    },
  },
};
