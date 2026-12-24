# Replacing Logo & Product Images — Quick Guide

Every image on the **S.R.S Thavudu Mill** website is organized so you can swap any photo in seconds—no HTML editing required.

## Option A: Overwrite the File (Fastest — Zero Code Changes)
Replace any file below while keeping the exact same filename:

| Purpose | File Path | Recommended Aspect Ratio |
| :--- | :--- | :--- |
| **Shop Logo** | `assets/logo.jpg` | Landscape `3:2` or square (white background blends automatically) |
| **Homepage Hero Banner** | `assets/hero-mill.jpg` | Landscape `16:9` |
| **Mill Storefront / Exterior** | `assets/mill-exterior.jpg` | Landscape `16:9` |
| **Default Product Fallback** | `assets/products/default-product.jpg` | `4:3` |
| **Fine Rice Bran** | `assets/products/rice-bran-fine.jpg` | `4:3` |
| **Coarse / Boiled Rice Bran** | `assets/products/rice-bran-boiled.jpg` | `4:3` |
| **Clean Wheat Bran** | `assets/products/wheat-bran.jpg` | `4:3` |
| **Dairy Cattle Feed Pellets** | `assets/products/cattle-feed-pellets.jpg` | `4:3` |
| **Groundnut Oil Cake** | `assets/products/groundnut-cake.jpg` | `4:3` |
| **Sesame & Coconut Cake** | `assets/products/sesame-coconut-cake.jpg` | `4:3` |
| **Broken Rice & Cracked Maize** | `assets/products/broken-rice-maize.jpg` | `4:3` |
| **Custom Grain Grinding** | `assets/products/custom-milling.jpg` | `4:3` |

## Option B: Use a Different Filename or `.png` / `.webp`
1. Place your new image anywhere inside `assets/` or `assets/products/`.
2. Open `data.js` and edit the matching path under `media:` (for logo/hero/storefront) or under `products:` (for individual product photos).
3. Save and refresh your browser.

> **Automatic Fallback:** If a product image file is temporarily missing or misnamed, the website automatically falls back to `assets/products/default-product.jpg` so visitors never see a broken image icon.

## Adding a Real Promotional Video
Open `data.js`, find `promoVideo`, and set either:
- `externalMp4Url: "assets/promo-video.mp4"` (for a local MP4 file), **or**
- `youtubeId: "YOUR_YOUTUBE_ID"` (for a YouTube video).
