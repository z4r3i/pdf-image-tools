<div align="center">

# ابزار فایل · File Tools · Файловые инструменты

**فارسی · English · Русский** — a trilingual, fully client-side toolbox for **images, PDF & video**. Files never leave your device.

[![PHP](https://img.shields.io/badge/PHP-8.3%2B-777BB4?logo=php&logoColor=white)](https://www.php.net)
[![Client-side](https://img.shields.io/badge/processing-100%25_client--side-2C8BB8)](#tech-stack)
[![PWA](https://img.shields.io/badge/PWA-ready-5A0FC8)](#tech-stack)
[![FFmpeg](https://img.shields.io/badge/video-ffmpeg.wasm-green)](#tech-stack)

</div>

---

## 🌍 Languages · زبان‌ها · Языки

| Language | Direction |
|----------|-----------|
| فارسی (`fa`) | RTL |
| English (`en`) | LTR |
| Русский (`ru`) | LTR |

The chosen language is kept via `?lang=` and an `pt-lang` cookie.

---

## 🛠️ Tools · ۲۳ ابزار

### 🖼️ Image (Canvas API — no dependencies)
| Tool | What it does |
|------|--------------|
| **Compress & convert** | Batch JPEG/PNG/WebP with a quality slider and before/after size |
| **Resize** | Change dimensions with an aspect-ratio lock |
| **Rotate & flip** | Live preview, cumulative 90° rotation and flips |
| **Watermark** | Text overlay with opacity and position |
| **Crop** | Pixel-accurate crop box |
| **Filters** | Grayscale, sepia, invert, brightness, contrast, blur |
| **Image info** | Dimensions, aspect ratio, megapixels, type, size |
| **Collage** | Combine images into a grid |

### 📄 PDF (pdf-lib)
| Tool | What it does |
|------|--------------|
| **Merge** | Combine several PDFs into one |
| **Extract pages** | Pull a page range (e.g. `1-3, 5, 8-10`) |
| **Images → PDF** | Build a PDF from images (WebP/GIF auto-converted) |
| **Rotate pages** | Rotate all pages 90/180/270° |
| **Delete pages** | Remove a page range |
| **Page numbers** | Add page numbers (position + start) |
| **Metadata** | Edit title, author, subject, keywords, creator |
| **Watermark** | Text watermark on every page |

### 🎬 Video (ffmpeg.wasm — full FFmpeg in the browser)
| Tool | What it does |
|------|--------------|
| **Trim** | Cut a time range |
| **Convert** | MP4 / WebM / MKV / MOV |
| **Video → GIF** | Animated GIF with fps + width controls |
| **Extract audio** | MP3 / WAV / OGG / M4A |
| **Compress** | Reduce size via CRF quality |
| **Thumbnail** | Grab a frame as PNG/JPEG |
| **Merge** | Join videos end to end |

---

## English

### Privacy
Everything runs in your browser: Canvas API for images, [pdf-lib](https://pdf-lib.js.org) for PDF, and [ffmpeg.wasm](https://ffmpegwasm.netlify.app) for video. No uploads, no server processing, no tracking.

### Running locally
Requires PHP 8.3+ (only to serve the page and handle the language switch).

```bash
php -S localhost:8000
```

Then open `http://localhost:8000/index.php`. The first use of a PDF or video tool loads its engine from a CDN (internet needed once); afterwards the service worker caches it for offline use. The video engine (`ffmpeg-core.wasm`) is ~30 MB, so the first video operation may take a moment to load.

---

## فارسی

### حریم خصوصی
همهٔ کارها داخل مرورگر شما: Canvas برای تصویر، pdf-lib برای PDF و ffmpeg.wasm برای ویدیو. بدون آپلود، بدون پردازش سمت سرور، بدون ردیابی.

### اجرا محلی
نیاز به PHP 8.3+ (فقط برای سرو صفحه و مدیریت زبان).

```bash
php -S localhost:8000
```

سپس `http://localhost:8000/index.php` را باز کنید. اولین استفاده از ابزار PDF یا ویدیو، موتور آن را از CDN بارگذاری می‌کند (اینترنت یک‌بار لازم است)؛ پس از آن service worker آن را آفلاین کش می‌کند. موتور ویدیو (`ffmpeg-core.wasm`) حدود ۳۰ مگابایت است، پس اولین عملیات ویدیو ممکن است کمی زمان ببرد.

---

## Русский

### Конфиденциальность
Всё выполняется в вашем браузере: Canvas API для изображений, pdf-lib для PDF и ffmpeg.wasm для видео. Без загрузок, без серверной обработки, без отслеживания.

### Локальный запуск
Требуется PHP 8.3+ (только для раздачи страницы и переключения языка).

```bash
php -S localhost:8000
```

Затем откройте `http://localhost:8000/index.php`. При первом использовании инструмента PDF или видео движок загружается с CDN (нужен интернет один раз); затем service worker кэширует его для офлайна. Движок видео (`ffmpeg-core.wasm`) весит ~30 МБ, поэтому первая видео-операция может загрузиться с задержкой.

---

## Tech stack · تکنولوژی · Технологии
- **Shell:** PHP 8.3+ (language switch + trilingual strings), vanilla JS for all tools
- **Image:** Canvas API (zero dependencies)
- **PDF:** [pdf-lib](https://pdf-lib.js.org) (lazy-loaded from CDN, cached by the service worker)
- **Video:** [ffmpeg.wasm](https://ffmpegwasm.netlify.app) — full FFmpeg compiled to WebAssembly (x264, VP9, MP3, AAC, GIF, …), lazy-loaded and cached
- **PWA:** service worker + dynamic web manifest (`manifest.php`)

## Credits · امتنان · Авторы

Made by **Amir Mahdi Zarei**

ساخته شده توسط Amir Mahdi Zarei · Создано Amir Mahdi Zarei