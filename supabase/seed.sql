-- ============================================================================
-- S.R.S Thavudu Mill — Initial Seed Data (Run AFTER supabase/schema.sql)
-- ----------------------------------------------------------------------------
-- Seeds:
--   1. The 4 initial products (Karukkai Thavudu, Poosa, Cattle Feed, Corn Flour)
--   2. The 5 bilingual chatbot options
--   3. The singleton shop_settings row (id = 1)
-- Safe to re-run: uses ON CONFLICT DO NOTHING so existing edits are preserved.
-- ============================================================================

-- 1. Seed Initial 4 Products
insert into public.products (
  slug, category, name_en, name_ta, local_hint, desc_en, desc_ta,
  unit_en, unit_ta, current_rate, bag_rate, bag25_rate,
  bag_label_en, bag_label_ta, badge_en, badge_ta, use_en, use_ta,
  is_available, availability_status, image_url, display_order
) values
(
  'karukkai-thavudu', 'bran',
  'Karukkai Thavudu', 'கருக்காய் தவிடு',
  'Karukkai Thavudu • கருக்காய் தவிடு',
  'Clean, finely milled rice husk bran ideal as an affordable daily fiber base for cattle, buffalo, and mixed farm feed.',
  'மாடுகள், எருமைகள் மற்றும் பண்ணை தீவன கலவைக்கான நார்ச்சத்து நிறைந்த, சுத்தமாக அரைக்கப்பட்ட தரமான கருக்காய் தவிடு.',
  '/ KG', '/ கிலோ', 14.00, 650.00, 335.00,
  '50 KG Bag', '50 கிலோ மூட்டை', 'Daily Staple', 'அன்றாட தேர்வு',
  'Cattle & Buffalo', 'மாடு & எருமை',
  true, 'in_stock', 'assets/images/karukkai-thavudu.jpg', 1
),
(
  'poosa', 'bran',
  'Poosa', 'பூசா',
  'Poosa Feed • பூசா',
  'Fresh, coarse-textured husk-and-grain feed supplement popular with local dairy farmers for healthy digestion and bulk feeding.',
  'கால்நடைகளின் செரிமானத்திற்கும் அன்றாட தீவன அளவை அதிகரிக்கவும் உள்ளூர் விவசாயிகள் விரும்பும் புதிய தரமான பூசா.',
  '/ KG', '/ கிலோ', 18.00, 850.00, 435.00,
  '50 KG Bag', '50 கிலோ மூட்டை', 'Farm Favorite', 'பண்ணை தேர்வு',
  'Digestive Fiber', 'செரிமான நார்ச்சத்து',
  true, 'in_stock', 'assets/images/poosa.jpg', 2
),
(
  'cattle-feed-theevanam', 'feed',
  'Cattle Feed / Theevanam', 'தீவனம்',
  'Maattu Theevanam • மாட்டுத் தீவனம்',
  'Balanced protein-and-mineral cattle feed pellets crafted for strong livestock health, daily energy, and steady milk yield.',
  'கால்நடைகளின் ஆரோக்கியம், அன்றாட சக்தி மற்றும் சீரான பால் உற்பத்திக்கான புரதம் & தாதுச்சத்து நிறைந்த சமச்சீர் மாட்டுத் தீவனம்.',
  '/ KG', '/ கிலோ', 32.00, 1550.00, 790.00,
  '50 KG Bag', '50 கிலோ மூட்டை', 'High Protein', 'அதிக புரதம்',
  'Dairy Cattle', 'கறவை மாடு',
  true, 'in_stock', 'assets/images/cattle-feed-theevanam.jpg', 3
),
(
  'corn-flour', 'grain',
  'Corn Flour', 'மக்காச்சோள மாவு',
  'Makkacholam Maavu • மக்காச்சோள மாவு',
  'Freshly stone-ground yellow maize flour packed with natural energy for poultry rations, calf mixes, and dairy cattle mashes.',
  'கோழிப் பண்ணை, கன்றுக்குட்டி மற்றும் கறவை மாட்டு தீவனக் கலவைக்கு ஏற்ற இயற்கை சக்தி நிறைந்த புதிய மக்காச்சோள மாவு.',
  '/ KG', '/ கிலோ', 36.00, 1750.00, 890.00,
  '50 KG Bag', '50 கிலோ மூட்டை', 'Freshly Ground', 'புதிய அரைவை',
  'Poultry & Cattle', 'கோழி & மாடு',
  true, 'in_stock', 'assets/images/corn-flour.jpg', 4
)
on conflict (slug) do nothing;

-- 2. Seed 5 Bilingual Chatbot Options
insert into public.chatbot_options (
  option_number, option_key, title_en, title_ta, answer_en, answer_ta
) values
(
  1, 'rates',
  'Products & Current Rates', 'பொருட்கள் & தற்போதைய விலைகள்',
  'Here are our current mill rates:',
  'எங்கள் தற்போதைய மில் விலைகள்:'
),
(
  2, 'available',
  'Available Products', 'கையிருப்பில் உள்ள பொருட்கள்',
  'These products are currently available at our shop:',
  'தற்போது கடையில் கையிருப்பில் உள்ள பொருட்கள்:'
),
(
  3, 'location',
  'Shop Location', 'கடையின் இடம்',
  'Visit S.R.S Thavudu Mill at:',
  'எஸ்.ஆர்.எஸ் தவுடு மில் முகவரி:'
),
(
  4, 'contact',
  'Contact Details', 'தொடர்பு விவரங்கள்',
  'You can reach S.R.S Thavudu Mill directly:',
  'எஸ்.ஆர்.எஸ் தவுடு மில்லை நேரடியாகத் தொடர்பு கொள்ள:'
),
(
  5, 'preorder',
  'Pre-Order / Bulk Order Enquiry', 'முன்பதிவு / மொத்த ஆர்டர் விசாரணை',
  'Planning to purchase products in bulk? You can contact our shop in advance to enquire about pre-orders and quantity-based special rates. Depending on the product and purchase quantity, special discounts may be available. For minimum quantity requirements, advance booking, and discount details, please contact us directly.',
  'அதிக அளவில் பொருட்கள் வாங்கத் திட்டமிடுகிறீர்களா? முன்கூட்டியே ஆர்டர் செய்வது மற்றும் அதிக அளவில் வாங்குவதற்கான சிறப்புச் சலுகைகள் பற்றி கடையைத் தொடர்புகொண்டு விசாரிக்கலாம். குறிப்பிட்ட பொருட்களுக்கு, குறிப்பிட்ட அளவு கிலோ அல்லது அதற்கு மேல் வாங்கும்போது சிறப்புத் தள்ளுபடி கிடைக்க வாய்ப்பு உள்ளது. குறைந்தபட்ச ஆர்டர் அளவு மற்றும் தள்ளுபடி விவரங்களுக்கு கடையைத் தொடர்புகொள்ளுங்கள்.'
)
on conflict (option_number) do nothing;

-- 3. Seed Singleton Shop Settings Row (id = 1)
insert into public.shop_settings (
  id, shop_name, shop_name_ta, tagline_en, tagline_ta,
  phone, whatsapp, email,
  address_en, address_ta, landmark_en, landmark_ta,
  maps_url, maps_embed_url,
  announcement_en, announcement_ta, announcement_enabled, rates_last_updated
) values (
  1,
  'S.R.S Thavudu Mill',
  'எஸ்.ஆர்.எஸ் தவுடு மில்',
  'Pure Rice Bran & Quality Cattle Feed',
  'தூய அரிசி தவுடு & தரமான கால்நடை தீவனம்',
  '+91 98400 12345',
  '+91 98400 12345',
  'info@srsthavudumill.in',
  'No. 42, Mill Road, Near Bus Stand, Main Market Area, Tamil Nadu – 600001',
  'எண். 42, மில் சாலை, பேருந்து நிலையம் அருகில், முக்கிய சந்தை பகுதி, தமிழ்நாடு – 600001',
  'Opposite Old Grain Market Yard (Easy tractor & tempo loading access)',
  'பழைய தானிய சந்தை எதிரில் (டிராக்டர் மற்றும் டெம்போ ஏற்றுவதற்கு எளிய வழி)',
  'https://maps.google.com/?q=Tamil+Nadu+Grain+Market+Mill+Road',
  'https://maps.google.com/maps?q=Tamil+Nadu+Grain+Market+Mill+Road&t=&z=13&ie=UTF8&iwloc=&output=embed',
  '',
  '',
  false,
  now()
)
on conflict (id) do nothing;
