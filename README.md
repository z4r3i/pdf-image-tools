<div align="center">

# ابزار PDF و تصویر · PDF & Image Tools · Инструменты PDF и изображений

**فارسی · English · Русский** — a trilingual, fully client-side PDF & image toolbox. Files never leave your device.

[![PHP](https://img.shields.io/badge/PHP-8.3%2B-777BB4?logo=php&logoColor=white)](https://www.php.net)
[![Client-side](https://img.shields.io/badge/processing-100%25_client--side-2C8BB8)](#tech-stack)
[![PWA](https://img.shields.io/badge/PWA-ready-5A0FC8)](#tech-stack)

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

## English

### Tools
**Image**
- **Compress & convert** — batch JPEG/PNG/WebP with a quality slider and before/after size.
- **Resize** — change dimensions with an optional aspect-ratio lock.
- **Rotate & flip** — live preview, cumulative 90° rotation and horizontal/vertical flips.
- **Watermark** — text overlay with opacity and position.

**PDF**
- **Merge** — combine multiple PDFs into one.
- **Extract pages** — pull a page range (e.g. `1-3, 5, 8-10`) into a new PDF.
- **Images → PDF** — build a PDF from several images (WebP/GIF are auto-converted).

### Privacy
Everything runs in your browser using the Canvas API and [pdf-lib](https://pdf-lib.js.org). No uploads, no server processing, no tracking.

### Running locally
Requires PHP 8.3+ (only to serve the page and handle the language switch).

```bash
php -S localhost:8000
```

Then open `http://localhost:8000/index.php`. The first run needs internet to load pdf-lib from a CDN; afterwards the service worker caches it for offline use.

---

## فارسی

### ابزارها
**تصویر**
- **فشرده‌سازی و تبدیل** — دسته‌جمعی JPEG/PNG/WebP با اسلایدر کیفیت و مقایسهٔ حجم قبل/بعد.
- **تغییر اندازه** — تغییر ابعاد با قفل اختیاری نسبت ابعاد.
- **چرخش و آینه‌ای** — پیش‌نمایش زنده، چرخش ۹۰ درجهٔ تجمعی و آینهٔ افقی/عمودی.
- **واترمارک** — متن روی تصویر با شفافیت و موقعیت دلخواه.

**PDF**
- **ادغام** — ترکیب چند PDF در یک فایل.
- **استخراج صفحات** — برداشت بازهٔ صفحات (مثلاً `۱-۳، ۵، ۸-۱۰`) در یک PDF جدید.
- **تصویر به PDF** — ساخت PDF از چند تصویر (WebP/GIF به‌طور خودکار تبدیل می‌شوند).

### حریم خصوصی
همهٔ کارها داخل مرورگر شما با Canvas API و pdf-lib انجام می‌شود؛ بدون آپلود، بدون پردازش سمت سرور، بدون ردیابی.

### اجرا محلی
نیاز به PHP 8.3+ (فقط برای سرو صفحه و مدیریت زبان).

```bash
php -S localhost:8000
```

سپس `http://localhost:8000/index.php` را باز کنید. اولین اجرا به اینترنت برای بارگذاری pdf-lib نیاز دارد؛ پس از آن service worker آن را آفلاین کش می‌کند.

---

## Русский

### Инструменты
**Изображение**
- **Сжатие и конвертация** — пакетно JPEG/PNG/WebP с ползунком качества и сравнением размеров.
- **Изменение размера** — изменение размеров с опциональной фиксацией пропорций.
- **Поворот и отражение** — живой предпросмотр, накопительный поворот на 90° и отражения.
- **Водяной знак** — текст поверх изображения с прозрачностью и позицией.

**PDF**
- **Объединение** — объединение нескольких PDF в один.
- **Извлечение страниц** — выделение диапазона (напр. `1-3, 5, 8-10`) в новый PDF.
- **Изображения → PDF** — создание PDF из нескольких изображений (WebP/GIF конвертируются автоматически).

### Конфиденциальность
Всё выполняется в вашем браузере через Canvas API и pdf-lib. Без загрузок, без серверной обработки, без отслеживания.

### Локальный запуск
Требуется PHP 8.3+ (только для раздачи страницы и переключения языка).

```bash
php -S localhost:8000
```

Затем откройте `http://localhost:8000/index.php`. Для первого запуска нужен интернет, чтобы загрузить pdf-lib с CDN; затем service worker кэширует его для офлайна.

---

## Tech stack · تکنولوژی · Технологии
- **Shell:** PHP 8.3+ (language switch + trilingual strings), vanilla JS for all tools
- **Image processing:** Canvas API (no dependencies)
- **PDF processing:** [pdf-lib](https://pdf-lib.js.org) (loaded from CDN, cached by the service worker)
- **PWA:** service worker + dynamic web manifest (`manifest.php`)

## Credits · امتنان · Авторы

Made by **Amir Mahdi Zarei**

ساخته شده توسط Amir Mahdi Zarei · Создано Amir Mahdi Zarei