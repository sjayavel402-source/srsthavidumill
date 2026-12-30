/**
 * S.R.S Thavudu Mill — Centralized Products & Daily Rates Data (js/data.js)
 * =========================================================================
 * Edit product names, daily rates, units, descriptions, availability status,
 * image file paths, and the "Rates Last Updated" date right here in ONE file.
 * You do NOT need to edit index.html when updating daily prices!
 *
 * Availability `status` options:
 *   - "in_stock"     -> "In Stock" / "கையிருப்பில் உள்ளது" (Green badge)
 *   - "low_stock"    -> "Low Stock" / "குறைந்த இருப்பு" (Amber badge)
 *   - "out_of_stock" -> "Out of Stock" / "இருப்பில் இல்லை" (Red badge)
 */

// Optional Top Announcement Banner (set `enabled: true` and enter Tamil/English text)
const announcementData = {
  enabled: false,
  textEn: "",
  textTa: "",
};
window.announcementData = announcementData;

const ratesMeta = {
  lastUpdatedLabelEn: "Rates updated on:",
  lastUpdatedLabelTa: "விலை புதுப்பிக்கப்பட்ட தேதி:",
  lastUpdatedEn: "23 Dec 2026, 7:00 AM IST",
  lastUpdatedTa: "23 டிசம்பர் 2026, காலை 7:00 மணி",
};

const productsData = [
  {
    id: "karukkai-thavudu",
    category: "bran",
    image: "assets/images/karukkai-thavudu.jpg",
    nameEn: "Karukkai Thavudu",
    nameTa: "கருக்காய் தவிடு",
    localHint: "Karukkai Thavudu • கருக்காய் தவிடு",
    descEn:
      "Clean, finely milled rice husk bran ideal as an affordable daily fiber base for cattle, buffalo, and mixed farm feed.",
    descTa:
      "மாடுகள், எருமைகள் மற்றும் பண்ணை தீவன கலவைக்கான நார்ச்சத்து நிறைந்த, சுத்தமாக அரைக்கப்பட்ட தரமான கருக்காய் தவிடு.",
    ratePerKg: 14,
    unitEn: "/ KG",
    unitTa: "/ கிலோ",
    bagWeightKg: 50,
    bagRate: 650,
    bag25Rate: 335,
    bagLabelEn: "50 KG Bag",
    bagLabelTa: "50 கிலோ மூட்டை",
    badgeEn: "Daily Staple",
    badgeTa: "அன்றாட தேர்வு",
    useEn: "Cattle & Buffalo",
    useTa: "மாடு & எருமை",
    status: "in_stock",
    inStock: true,
    availabilityEn: "In Stock",
    availabilityTa: "கையிருப்பில் உள்ளது",
  },
  {
    id: "poosa",
    category: "bran",
    image: "assets/images/poosa.jpg",
    nameEn: "Poosa",
    nameTa: "பூசா",
    localHint: "Poosa Feed • பூசா",
    descEn:
      "Fresh, coarse-textured husk-and-grain feed supplement popular with local dairy farmers for healthy digestion and bulk feeding.",
    descTa:
      "கால்நடைகளின் செரிமானத்திற்கும் அன்றாட தீவன அளவை அதிகரிக்கவும் உள்ளூர் விவசாயிகள் விரும்பும் புதிய தரமான பூசா.",
    ratePerKg: 18,
    unitEn: "/ KG",
    unitTa: "/ கிலோ",
    bagWeightKg: 50,
    bagRate: 850,
    bag25Rate: 435,
    bagLabelEn: "50 KG Bag",
    bagLabelTa: "50 கிலோ மூட்டை",
    badgeEn: "Farm Favorite",
    badgeTa: "பண்ணை தேர்வு",
    useEn: "Digestive Fiber",
    useTa: "செரிமான நார்ச்சத்து",
    status: "in_stock",
    inStock: true,
    availabilityEn: "In Stock",
    availabilityTa: "கையிருப்பில் உள்ளது",
  },
  {
    id: "cattle-feed-theevanam",
    category: "feed",
    image: "assets/images/cattle-feed-theevanam.jpg",
    nameEn: "Cattle Feed / Theevanam",
    nameTa: "தீவனம்",
    localHint: "Maattu Theevanam • மாட்டுத் தீவனம்",
    descEn:
      "Balanced protein-and-mineral cattle feed pellets crafted for strong livestock health, daily energy, and steady milk yield.",
    descTa:
      "கால்நடைகளின் ஆரோக்கியம், அன்றாட சக்தி மற்றும் சீரான பால் உற்பத்திக்கான புரதம் & தாதுச்சத்து நிறைந்த சமச்சீர் மாட்டுத் தீவனம்.",
    ratePerKg: 32,
    unitEn: "/ KG",
    unitTa: "/ கிலோ",
    bagWeightKg: 50,
    bagRate: 1550,
    bag25Rate: 790,
    bagLabelEn: "50 KG Bag",
    bagLabelTa: "50 கிலோ மூட்டை",
    badgeEn: "High Protein",
    badgeTa: "அதிக புரதம்",
    useEn: "Dairy Cattle",
    useTa: "கறவை மாடு",
    status: "in_stock",
    inStock: true,
    availabilityEn: "In Stock",
    availabilityTa: "கையிருப்பில் உள்ளது",
  },
  {
    id: "corn-flour",
    category: "grain",
    image: "assets/images/corn-flour.jpg",
    nameEn: "Corn Flour",
    nameTa: "மக்காச்சோள மாவு",
    localHint: "Makkacholam Maavu • மக்காச்சோள மாவு",
    descEn:
      "Freshly stone-ground yellow maize flour packed with natural energy for poultry rations, calf mixes, and dairy cattle mashes.",
    descTa:
      "கோழிப் பண்ணை, கன்றுக்குட்டி மற்றும் கறவை மாட்டு தீவனக் கலவைக்கு ஏற்ற இயற்கை சக்தி நிறைந்த புதிய மக்காச்சோள மாவு.",
    ratePerKg: 36,
    unitEn: "/ KG",
    unitTa: "/ கிலோ",
    bagWeightKg: 50,
    bagRate: 1750,
    bag25Rate: 890,
    bagLabelEn: "50 KG Bag",
    bagLabelTa: "50 கிலோ மூட்டை",
    badgeEn: "Freshly Ground",
    badgeTa: "புதிய அரைவை",
    useEn: "Poultry & Cattle",
    useTa: "கோழி & மாடு",
    status: "in_stock",
    inStock: true,
    availabilityEn: "In Stock",
    availabilityTa: "கையிருப்பில் உள்ளது",
  },
];

window.ratesMeta = ratesMeta;
window.productsData = productsData;

/**
 * S.R.S Thavudu Mill — Centralized Five-Option Bilingual Chatbot Data
 * ===================================================================
 * Includes fallback label keys (label, labelEn/Ta, title, text) to prevent "undefined"
 */
const chatbotData = {
  en: {
    fabLabel: "Ask Assistant",
    title: "S.R.S Mill Assistant",
    status: "Online • 5 Quick Options",
    closeLabel: "Close chat",
    typing: "Checking...",
    welcome:
      "Vanakkam! 🙏 Welcome to S.R.S Thavudu Mill. Please choose one of the 5 options below for instant information:",
    backToMenu: "← Back to Menu",
    options: [
      {
        id: "rates",
        option_key: "rates",
        label: "Products & Current Rates",
        labelEn: "Products & Current Rates",
        title: "Products & Current Rates",
        text: "Products & Current Rates",
      },
      {
        id: "available",
        option_key: "available",
        label: "Available Products",
        labelEn: "Available Products",
        title: "Available Products",
        text: "Available Products",
      },
      {
        id: "location",
        option_key: "location",
        label: "Shop Location",
        labelEn: "Shop Location",
        title: "Shop Location",
        text: "Shop Location",
      },
      {
        id: "contact",
        option_key: "contact",
        label: "Contact Details",
        labelEn: "Contact Details",
        title: "Contact Details",
        text: "Contact Details",
      },
      {
        id: "preorder",
        option_key: "preorder",
        label: "Pre-Order / Bulk Order Enquiry",
        labelEn: "Pre-Order / Bulk Order Enquiry",
        title: "Pre-Order / Bulk Order Enquiry",
        text: "Pre-Order / Bulk Order Enquiry",
      },
    ],
    replies: {
      ratesIntro: "Here are our current mill rates:",
      ratesUpdatedPrefix: "Updated:",
      availableIntro: "These products are currently available at our shop:",
      availableEmpty: "All items are temporarily being restocked. Please call us to check today's fresh arrival.",
      locationIntro: "Visit S.R.S Thavudu Mill at:",
      getDirectionsBtn: "Get Directions",
      contactIntro: "You can reach S.R.S Thavudu Mill directly:",
      phoneLabel: "Phone",
      whatsappLabel: "WhatsApp",
      callNowBtn: "Call Now",
      whatsappBtn: "WhatsApp",
      whatsappGreeting: "Hello! I would like to enquire about S.R.S Thavudu Mill products and rates.",
      preorderTitle: "Pre-Order / Bulk Order Enquiry",
      preorderText:
        "Planning to purchase products in bulk? You can contact our shop in advance to enquire about pre-orders and quantity-based special rates. Depending on the product and purchase quantity, special discounts may be available. For minimum quantity requirements, advance booking, and discount details, please contact us directly.",
      inStockBadge: "In Stock",
      lowStockBadge: "Low Stock",
    },
  },
  ta: {
    fabLabel: "உதவியாளர்",
    title: "எஸ்.ஆர்.எஸ் மில் உதவியாளர்",
    status: "இணைப்பில் • 5 விரைவு தேர்வுகள்",
    closeLabel: "அரட்டையை மூடு",
    typing: "பார்க்கிறது...",
    welcome:
      "வணக்கம்! 🙏 எஸ்.ஆர்.எஸ் தவுடு மில்லுக்கு வரவேற்கிறோம். உடனடி தகவலுக்கு கீழே உள்ள 5 தேர்வுகளில் ஒன்றைத் தேர்ந்தெடுக்கவும்:",
    backToMenu: "← மெனுவிற்குத் திரும்பு",
    options: [
      {
        id: "rates",
        option_key: "rates",
        label: "பொருட்கள் & தற்போதைய விலைகள்",
        labelTa: "பொருட்கள் & தற்போதைய விலைகள்",
        title: "பொருட்கள் & தற்போதைய விலைகள்",
        text: "பொருட்கள் & தற்போதைய விலைகள்",
      },
      {
        id: "available",
        option_key: "available",
        label: "கையிருப்பில் உள்ள பொருட்கள்",
        labelTa: "கையிருப்பில் உள்ள பொருட்கள்",
        title: "கையிருப்பில் உள்ள பொருட்கள்",
        text: "கையிருப்பில் உள்ள பொருட்கள்",
      },
      {
        id: "location",
        option_key: "location",
        label: "கடையின் இடம்",
        labelTa: "கடையின் இடம்",
        title: "கடையின் இடம்",
        text: "கடையின் இடம்",
      },
      {
        id: "contact",
        option_key: "contact",
        label: "தொடர்பு விவரங்கள்",
        labelTa: "தொடர்பு விவரங்கள்",
        title: "தொடர்பு விவரங்கள்",
        text: "தொடர்பு விவரங்கள்",
      },
      {
        id: "preorder",
        option_key: "preorder",
        label: "முன்பதிவு / மொத்த ஆர்டர் விசாரணை",
        labelTa: "முன்பதிவு / மொத்த ஆர்டர் விசாரணை",
        title: "முன்பதிவு / மொத்த ஆர்டர் விசாரணை",
        text: "முன்பதிவு / மொத்த ஆர்டர் விசாரணை",
      },
    ],
    replies: {
      ratesIntro: "எங்கள் தற்போதைய மில் விலைகள்:",
      ratesUpdatedPrefix: "புதுப்பிக்கப்பட்டது:",
      availableIntro: "தற்போது கடையில் கையிருப்பில் உள்ள பொருட்கள்:",
      availableEmpty: "பொருட்கள் தற்போது புதுப்பிக்கப்படுகின்றன. இன்றைய புதிய இருப்பை அறிய அழைக்கவும்.",
      locationIntro: "எஸ்.ஆர்.எஸ் தவுடு மில் முகவரி:",
      getDirectionsBtn: "வழி அறிக",
      contactIntro: "எஸ்.ஆர்.எஸ் தவுடு மில்லை நேரடியாகத் தொடர்பு கொள்ள:",
      phoneLabel: "தொலைபேசி",
      whatsappLabel: "வாட்ஸ்அப்",
      callNowBtn: "அழைக்க",
      whatsappBtn: "வாட்ஸ்அப்",
      whatsappGreeting: "வணக்கம்! எஸ்.ஆர்.எஸ் தவுடு மில் பொருட்கள் மற்றும் விலை விவரம் விசாரிக்க விரும்புகிறேன்.",
      preorderTitle: "முன்பதிவு / மொத்த ஆர்டர் விசாரணை",
      preorderText:
        "அதிக அளவில் பொருட்கள் வாங்கத் திட்டமிடுகிறீர்களா? முன்கூட்டியே ஆர்டர் செய்வது மற்றும் அதிக அளவில் வாங்குவதற்கான சிறப்புச் சலுகைகள் பற்றி கடையைத் தொடர்புகொண்டு விசாரிக்கலாம். குறிப்பிட்ட பொருட்களுக்கு, குறிப்பிட்ட அளவு கிலோ அல்லது அதற்கு மேல் வாங்கும்போது சிறப்புத் தள்ளுபடி கிடைக்க வாய்ப்பு உள்ளது. குறைந்தபட்ச ஆர்டர் அளவு மற்றும் தள்ளுபடி விவரங்களுக்கு கடையைத் தொடர்புகொள்ளுங்கள்.",
      inStockBadge: "கையிருப்பில் உள்ளது",
      lowStockBadge: "குறைந்த இருப்பு",
    },
  },
};

window.chatbotData = chatbotData;

/**
 * S.R.S Thavudu Mill — Centralized Shop Info, Contact, Maps & Video Config
 */
const shopInfo = {
  nameEn: "S.R.S Thavudu Mill",
  nameTa: "எஸ்.ஆர்.எஸ் தவுடு மில்",
  taglineEn: "Pure Karukka Rice Bran & Quality Cattle Feed",
  taglineTa: "சுத்தமான கருக்கா தவிடு & தரமான கால்நடை தீவனம்",

  phoneDisplay: "+91 98400 12345",
  phoneHref: "+919840012345",
  whatsappDisplay: "+91 98400 12345",
  whatsappDigits: "919840012345",
  email: "info@srsthavudumill.in",

  addressEn: "No. 42, Mill Road, Near Bus Stand, Main Market Area, Tamil Nadu – 600001",
  addressTa: "எண். 42, மில் சாலை, பேருந்து நிலையம் அருகில், முக்கிய சந்தை பகுதி, தமிழ்நாடு – 600001",
  landmarkEn: "Opposite Old Grain Market Yard (Easy tractor & tempo loading access)",
  landmarkTa: "பழைய தானிய சந்தை எதிரில் (டிராக்டர் மற்றும் டெம்போ ஏற்றுவதற்கு எளிய வழி)",

  mapQuery: "Tamil Nadu Grain Market Mill Road",
  googleMapsUrl: "https://maps.google.com/?q=Tamil+Nadu+Grain+Market+Mill+Road",
  mapEmbedUrl:
    "https://maps.google.com/maps?q=Tamil+Nadu+Grain+Market+Mill+Road&t=&z=13&ie=UTF8&iwloc=&output=embed",

  promoVideoSrc: "assets/videos/srs-star-video.mp4",
  promoVideoPoster: "assets/images/video-thumbnail.jpg",
};

window.shopInfo = shopInfo;