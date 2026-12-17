<?php
declare(strict_types=1);

namespace PT;

/**
 * زبانهٔ سه‌زبانهٔ ابزار PDF/تصویر (فارسی/انگلیسی/روسی).
 * تشخیص زبان: پارامتر ?lang= ← کوکی pt-lang ← پیش‌فرض فارسی.
 */

const LANGS = ['fa', 'en', 'ru'];
const DEFAULT_LANG = 'fa';
const COOKIE = 'pt-lang';

/** تشخیص زبان رابط از روی ?lang= یا کوکی. */
function detect_lang(): string
{
    $fromQuery = $_GET['lang'] ?? '';
    if (is_string($fromQuery) && in_array($fromQuery, LANGS, true)) {
        return $fromQuery;
    }
    $fromCookie = $_COOKIE[COOKIE] ?? '';
    if (is_string($fromCookie) && in_array($fromCookie, LANGS, true)) {
        return $fromCookie;
    }
    return DEFAULT_LANG;
}

/** زبان فعلی درخواست (یک‌بار تشخیص داده و کش می‌شود). */
function lang(): string
{
    static $current = null;
    if ($current === null) {
        $current = detect_lang();
    }
    return $current;
}

/**
 * ترجمهٔ یک کلید؛ اگر نبود به فارسی برمی‌گردد و اگر آن هم نبود خودِ کلید.
 * @param array<string, string|int|float> $replacements جای‌گذارهایی مثل {count}
 */
function t(string $key, array $replacements = []): string
{
    $lang = lang();
    $strings = I18N[$lang] ?? I18N[DEFAULT_LANG];
    $text = $strings[$key] ?? I18N[DEFAULT_LANG][$key] ?? $key;

    if ($replacements !== []) {
        $search = [];
        $replace = [];
        foreach ($replacements as $name => $value) {
            $search[] = '{' . $name . '}';
            $replace[] = (string) $value;
        }
        $text = str_replace($search, $replace, $text);
    }

    return $text;
}

/** فرار HTML برای خروجی امن. */
function esc(string|int|float $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/**
 * واژه‌نامهٔ سه‌زبانه.
 * @var array<string, array<string, string>>
 */
const I18N = [
    'fa' => [
        'app_name' => 'ابزار PDF و تصویر',
        'tagline' => 'همهٔ کارها داخل مرورگر شما — بدون آپلود',
        'credit' => 'ساخته شده توسط Amir Mahdi Zarei',
        'language' => 'زبان',
        'lang_fa' => 'فارسی',
        'lang_en' => 'English',
        'lang_ru' => 'Русский',
        'theme' => 'تم',
        'theme_toggle_title' => 'تغییر تم روشن/تاریک',

        'cat_image' => 'ابزار تصویر',
        'cat_pdf' => 'ابزار PDF',

        'tool_compress' => 'فشرده‌سازی و تبدیل',
        'tool_compress_desc' => 'تغییر قالب (JPEG/PNG/WebP) و کاهش حجم با تنظیم کیفیت.',
        'tool_resize' => 'تغییر اندازه',
        'tool_resize_desc' => 'تغییر ابعاد تصویر با حفظ نسبت.',
        'tool_rotate' => 'چرخش و آینه‌ای',
        'tool_rotate_desc' => 'چرخش ۹۰ درجه یا آینهٔ افقی/عمودی.',
        'tool_watermark' => 'واترمارک',
        'tool_watermark_desc' => 'افزودن متن روی تصویر با شفافیت و موقعیت دلخواه.',
        'tool_merge' => 'ادغام PDF',
        'tool_merge_desc' => 'ترکیب چند فایل PDF در یک فایل.',
        'tool_split' => 'استخراج صفحات',
        'tool_split_desc' => 'برداشتن بازهٔ صفحات از یک PDF.',
        'tool_img2pdf' => 'تصویر به PDF',
        'tool_img2pdf_desc' => 'ساخت PDF از چند تصویر.',

        'pick_files' => 'انتخاب فایل‌ها',
        'pick_file' => 'انتخاب فایل',
        'format' => 'قالب',
        'quality' => 'کیفیت',
        'width' => 'پهنایی',
        'height' => 'بلندی',
        'keep_ratio' => 'حفظ نسبت ابعاد',
        'rotate_left' => 'چرخش چپ',
        'rotate_right' => 'چرخش راست',
        'flip_h' => 'آینهٔ افقی',
        'flip_v' => 'آینهٔ عمودی',
        'watermark_text' => 'متن واترمارک',
        'opacity' => 'شفافیت',
        'position' => 'موقعیت',
        'pos_br' => 'پایین راست',
        'pos_bl' => 'پایین چپ',
        'pos_tr' => 'بالا راست',
        'pos_tl' => 'بالا چپ',
        'pos_center' => 'وسط',
        'run' => 'اجرا',
        'download' => 'دریافت',
        'processing' => 'در حال پردازش…',
        'result' => 'نتیجه',
        'results' => 'نتایج',
        'original_size' => 'حجم اصلی',
        'new_size' => 'حجم جدید',
        'saved' => 'کاهش {pct}٪',
        'privacy' => 'همهٔ پردازش‌ها داخل مرورگر شما انجام می‌شود؛ فایل‌هایتان هرگز آپلود نمی‌شوند.',
        'page_range' => 'شمارهٔ صفحات',
        'page_range_hint' => 'مثال: ۱-۳، ۵، ۸-۱۰',
        'no_files' => 'لطفاً دست‌کم یک فایل انتخاب کنید.',
        'pdf_engine_error' => 'موتور PDF بارگذاری نشد؛ برای اولین اجرا به اینترنت نیاز است.',
        'generic_error' => 'خطایی رخ داد. دوباره تلاش کنید.',
        'invalid_page_range' => 'بازهٔ صفحات نامعتبر است.',
        'need_text' => 'لطفاً متن واترمارک را وارد کنید.',
        'files_selected' => '{count} فایل انتخاب شد',
        'clear' => 'پاک کردن',
        'empty_hint' => 'یک ابزار را انتخاب کنید.',
    ],
    'en' => [
        'app_name' => 'PDF & Image Tools',
        'tagline' => 'Everything runs in your browser — no upload',
        'credit' => 'Made by Amir Mahdi Zarei',
        'language' => 'Language',
        'lang_fa' => 'فارسی',
        'lang_en' => 'English',
        'lang_ru' => 'Русский',
        'theme' => 'Theme',
        'theme_toggle_title' => 'Toggle light/dark theme',

        'cat_image' => 'Image tools',
        'cat_pdf' => 'PDF tools',

        'tool_compress' => 'Compress & convert',
        'tool_compress_desc' => 'Change format (JPEG/PNG/WebP) and reduce size with a quality setting.',
        'tool_resize' => 'Resize',
        'tool_resize_desc' => 'Change image dimensions while keeping the aspect ratio.',
        'tool_rotate' => 'Rotate & flip',
        'tool_rotate_desc' => 'Rotate 90° or flip horizontally/vertically.',
        'tool_watermark' => 'Watermark',
        'tool_watermark_desc' => 'Add text over an image with adjustable opacity and position.',
        'tool_merge' => 'Merge PDF',
        'tool_merge_desc' => 'Combine several PDF files into one.',
        'tool_split' => 'Extract pages',
        'tool_split_desc' => 'Take a page range out of a PDF.',
        'tool_img2pdf' => 'Images to PDF',
        'tool_img2pdf_desc' => 'Build a PDF from several images.',

        'pick_files' => 'Choose files',
        'pick_file' => 'Choose file',
        'format' => 'Format',
        'quality' => 'Quality',
        'width' => 'Width',
        'height' => 'Height',
        'keep_ratio' => 'Keep aspect ratio',
        'rotate_left' => 'Rotate left',
        'rotate_right' => 'Rotate right',
        'flip_h' => 'Flip horizontal',
        'flip_v' => 'Flip vertical',
        'watermark_text' => 'Watermark text',
        'opacity' => 'Opacity',
        'position' => 'Position',
        'pos_br' => 'Bottom right',
        'pos_bl' => 'Bottom left',
        'pos_tr' => 'Top right',
        'pos_tl' => 'Top left',
        'pos_center' => 'Center',
        'run' => 'Run',
        'download' => 'Download',
        'processing' => 'Processing…',
        'result' => 'Result',
        'results' => 'Results',
        'original_size' => 'Original size',
        'new_size' => 'New size',
        'saved' => '{pct}% smaller',
        'privacy' => 'All processing happens in your browser; your files are never uploaded.',
        'page_range' => 'Pages',
        'page_range_hint' => 'e.g. 1-3, 5, 8-10',
        'no_files' => 'Please choose at least one file.',
        'pdf_engine_error' => 'The PDF engine failed to load; internet is needed for the first run.',
        'generic_error' => 'Something went wrong. Please try again.',
        'invalid_page_range' => 'Invalid page range.',
        'need_text' => 'Please enter the watermark text.',
        'files_selected' => '{count} file(s) selected',
        'clear' => 'Clear',
        'empty_hint' => 'Pick a tool to get started.',
    ],
    'ru' => [
        'app_name' => 'Инструменты PDF и изображений',
        'tagline' => 'Всё в вашем браузере — без загрузки файлов',
        'credit' => 'Создано Amir Mahdi Zarei',
        'language' => 'Язык',
        'lang_fa' => 'فارسی',
        'lang_en' => 'English',
        'lang_ru' => 'Русский',
        'theme' => 'Тема',
        'theme_toggle_title' => 'Переключить светлую/тёмную тему',

        'cat_image' => 'Инструменты изображения',
        'cat_pdf' => 'Инструменты PDF',

        'tool_compress' => 'Сжатие и конвертация',
        'tool_compress_desc' => 'Смена формата (JPEG/PNG/WebP) и уменьшение размера через качество.',
        'tool_resize' => 'Изменение размера',
        'tool_resize_desc' => 'Изменение размеров изображения с сохранением пропорций.',
        'tool_rotate' => 'Поворот и отражение',
        'tool_rotate_desc' => 'Поворот на 90° или отражение по горизонтали/вертикали.',
        'tool_watermark' => 'Водяной знак',
        'tool_watermark_desc' => 'Добавление текста на изображение с настраиваемой прозрачностью и позицией.',
        'tool_merge' => 'Объединение PDF',
        'tool_merge_desc' => 'Объединение нескольких PDF-файлов в один.',
        'tool_split' => 'Извлечение страниц',
        'tool_split_desc' => 'Извлечение диапазона страниц из PDF.',
        'tool_img2pdf' => 'Изображения в PDF',
        'tool_img2pdf_desc' => 'Создание PDF из нескольких изображений.',

        'pick_files' => 'Выбрать файлы',
        'pick_file' => 'Выбрать файл',
        'format' => 'Формат',
        'quality' => 'Качество',
        'width' => 'Ширина',
        'height' => 'Высота',
        'keep_ratio' => 'Сохранять пропорции',
        'rotate_left' => 'Повернуть влево',
        'rotate_right' => 'Повернуть вправо',
        'flip_h' => 'Отразить по горизонтали',
        'flip_v' => 'Отразить по вертикали',
        'watermark_text' => 'Текст водяного знака',
        'opacity' => 'Прозрачность',
        'position' => 'Позиция',
        'pos_br' => 'Снизу справа',
        'pos_bl' => 'Снизу слева',
        'pos_tr' => 'Сверху справа',
        'pos_tl' => 'Сверху слева',
        'pos_center' => 'По центру',
        'run' => 'Запустить',
        'download' => 'Скачать',
        'processing' => 'Обработка…',
        'result' => 'Результат',
        'results' => 'Результаты',
        'original_size' => 'Исходный размер',
        'new_size' => 'Новый размер',
        'saved' => 'на {pct}% меньше',
        'privacy' => 'Вся обработка происходит в вашем браузере; файлы никуда не загружаются.',
        'page_range' => 'Страницы',
        'page_range_hint' => 'напр. 1-3, 5, 8-10',
        'no_files' => 'Пожалуйста, выберите хотя бы один файл.',
        'pdf_engine_error' => 'Не удалось загрузить движок PDF; для первого запуска нужен интернет.',
        'generic_error' => 'Что-то пошло не так. Попробуйте ещё раз.',
        'invalid_page_range' => 'Недопустимый диапазон страниц.',
        'need_text' => 'Пожалуйста, введите текст водяного знака.',
        'files_selected' => 'Выбрано файлов: {count}',
        'clear' => 'Очистить',
        'empty_hint' => 'Выберите инструмент, чтобы начать.',
    ],
];