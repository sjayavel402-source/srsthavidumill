# Adding Your Shop Promotional Video

Place your shop promotional video file right here with this exact filename:

```text
assets/videos/srs-shop-video.mp4
```

- **Recommended format:** MP4 (H.264 video + AAC audio) for smooth playback on Android phones, iPhones, tablets, laptops, and desktops.
- **Recommended aspect ratio:** `16:9` landscape (e.g., 1280×720 or 1920×1080).
- **Thumbnail image:** Replace `assets/images/video-thumbnail.jpg` with any snapshot or poster graphic you prefer.
- **Different filename?** Update `shopInfo.promoVideoSrc` and `shopInfo.promoVideoPoster` inside `js/data.js`.

The `<video>` player intentionally has **no `autoplay`** and **no `muted`** attribute so customers tap Play and immediately hear the video with sound.
