<?php
declare(strict_types=1);

require __DIR__ . '/src/i18n.php';

use PT as P;

$lang = P\lang();
if (isset($_GET['lang']) && is_string($_GET['lang']) && in_array($_GET['lang'], P\LANGS, true)) {
    setcookie(P\COOKIE, $_GET['lang'], ['expires' => time() + 31536000, 'path' => '/', 'samesite' => 'Lax']);
}
$dir = $lang === 'fa' ? 'rtl' : 'ltr';

/** رشته‌هایی که app.js در زمان اجرا نیاز دارد. */
$clientStrings = [
    'processing' => P\t('processing'),
    'no_files' => P\t('no_files'),
    'pdf_engine_error' => P\t('pdf_engine_error'),
    'ffmpeg_loading' => P\t('ffmpeg_loading'),
    'ffmpeg_engine_error' => P\t('ffmpeg_engine_error'),
    'generic_error' => P\t('generic_error'),
    'invalid_page_range' => P\t('invalid_page_range'),
    'need_text' => P\t('need_text'),
    'download' => P\t('download'),
    'original_size' => P\t('original_size'),
    'new_size' => P\t('new_size'),
    'saved' => P\t('saved'),
    'files_selected' => P\t('files_selected'),
    'clear' => P\t('clear'),
    'run' => P\t('run'),
    'info_name' => P\t('info_name'),
    'info_dimensions' => P\t('info_dimensions'),
    'info_size' => P\t('info_size'),
    'info_type' => P\t('info_type'),
    'info_ratio' => P\t('info_ratio'),
    'info_megapixels' => P\t('info_megapixels'),
];
?>
<!doctype html>
<html lang="<?= P\esc($lang) ?>" dir="<?= P\esc($dir) ?>">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#0b1220" media="(prefers-color-scheme: dark)">
    <meta name="theme-color" content="#eef3f9" media="(prefers-color-scheme: light)">
    <link rel="manifest" href="manifest.php?lang=<?= P\esc($lang) ?>">
    <link rel="icon" href="assets/icon.svg" type="image/svg+xml">
    <link rel="apple-touch-icon" href="assets/icon.svg">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <title><?= P\esc(P\t('app_name')) ?></title>
    <meta name="description" content="<?= P\esc(P\t('tagline')) ?>">
    <script>
    try {
      var saved = localStorage.getItem('pt-theme');
      var light = saved === 'light' || (!saved && matchMedia('(prefers-color-scheme: light)').matches);
      if (light) document.documentElement.dataset.theme = 'light';
    } catch (e) {}
    </script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@300..800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="assets/style.css?v=2">
</head>
<body>
<header class="site-header">
    <div class="site-header__top">
        <div>
            <h1 class="site-title"><?= P\esc(P\t('app_name')) ?></h1>
            <p class="site-tagline"><?= P\esc(P\t('tagline')) ?></p>
        </div>
        <div class="controls">
            <span class="seg" role="group" aria-label="<?= P\esc(P\t('language')) ?>">
                <?php foreach (P\LANGS as $code): ?>
                    <a class="seg__btn<?= $lang === $code ? ' seg__btn--active' : '' ?>"
                       href="?lang=<?= P\esc($code) ?>"><?= P\esc(P\t('lang_' . $code)) ?></a>
                <?php endforeach; ?>
            </span>
            <button type="button" id="theme-toggle" class="chip chip--sm" aria-pressed="false" title="<?= P\esc(P\t('theme_toggle_title')) ?>">
                <span class="theme-toggle__icon" aria-hidden="true">🌗</span> <?= P\esc(P\t('theme')) ?>
            </button>
        </div>
    </div>
    <p class="privacy-note"><span aria-hidden="true">🔒</span> <?= P\esc(P\t('privacy')) ?></p>
</header>

<nav class="toolnav" aria-label="<?= P\esc(P\t('app_name')) ?>">
    <div class="toolnav__group">
        <span class="toolnav__cat"><?= P\esc(P\t('cat_image')) ?></span>
        <button type="button" class="chip toolnav__btn" data-tool="compress"><?= P\esc(P\t('tool_compress')) ?></button>
        <button type="button" class="chip toolnav__btn" data-tool="resize"><?= P\esc(P\t('tool_resize')) ?></button>
        <button type="button" class="chip toolnav__btn" data-tool="rotate"><?= P\esc(P\t('tool_rotate')) ?></button>
        <button type="button" class="chip toolnav__btn" data-tool="watermark"><?= P\esc(P\t('tool_watermark')) ?></button>
        <button type="button" class="chip toolnav__btn" data-tool="crop"><?= P\esc(P\t('tool_crop')) ?></button>
        <button type="button" class="chip toolnav__btn" data-tool="filters"><?= P\esc(P\t('tool_filters')) ?></button>
        <button type="button" class="chip toolnav__btn" data-tool="info"><?= P\esc(P\t('tool_info')) ?></button>
        <button type="button" class="chip toolnav__btn" data-tool="collage"><?= P\esc(P\t('tool_collage')) ?></button>
    </div>
    <div class="toolnav__group">
        <span class="toolnav__cat"><?= P\esc(P\t('cat_pdf')) ?></span>
        <button type="button" class="chip toolnav__btn" data-tool="merge"><?= P\esc(P\t('tool_merge')) ?></button>
        <button type="button" class="chip toolnav__btn" data-tool="split"><?= P\esc(P\t('tool_split')) ?></button>
        <button type="button" class="chip toolnav__btn" data-tool="img2pdf"><?= P\esc(P\t('tool_img2pdf')) ?></button>
        <button type="button" class="chip toolnav__btn" data-tool="pdfrotate"><?= P\esc(P\t('tool_pdfrotate')) ?></button>
        <button type="button" class="chip toolnav__btn" data-tool="pdfdelete"><?= P\esc(P\t('tool_pdfdelete')) ?></button>
        <button type="button" class="chip toolnav__btn" data-tool="pdfnum"><?= P\esc(P\t('tool_pdfnum')) ?></button>
        <button type="button" class="chip toolnav__btn" data-tool="pdfmeta"><?= P\esc(P\t('tool_pdfmeta')) ?></button>
        <button type="button" class="chip toolnav__btn" data-tool="pdfwatermark"><?= P\esc(P\t('tool_pdfwatermark')) ?></button>
    </div>
    <div class="toolnav__group">
        <span class="toolnav__cat"><?= P\esc(P\t('cat_video')) ?></span>
        <button type="button" class="chip toolnav__btn" data-tool="vtrim"><?= P\esc(P\t('tool_vtrim')) ?></button>
        <button type="button" class="chip toolnav__btn" data-tool="vconvert"><?= P\esc(P\t('tool_vconvert')) ?></button>
        <button type="button" class="chip toolnav__btn" data-tool="vgif"><?= P\esc(P\t('tool_vgif')) ?></button>
        <button type="button" class="chip toolnav__btn" data-tool="vaudio"><?= P\esc(P\t('tool_vaudio')) ?></button>
        <button type="button" class="chip toolnav__btn" data-tool="vcompress"><?= P\esc(P\t('tool_vcompress')) ?></button>
        <button type="button" class="chip toolnav__btn" data-tool="vthumb"><?= P\esc(P\t('tool_vthumb')) ?></button>
        <button type="button" class="chip toolnav__btn" data-tool="vmerge"><?= P\esc(P\t('tool_vmerge')) ?></button>
    </div>
</nav>

<main class="content">
    <!-- ===== تصویر: فشرده‌سازی و تبدیل ===== -->
    <section class="panel" data-panel="compress" hidden>
        <h2><?= P\esc(P\t('tool_compress')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_compress_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="image/*" multiple data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_files')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <div class="options">
            <label class="field"><span><?= P\esc(P\t('format')) ?></span>
                <select data-format>
                    <option value="image/jpeg">JPEG</option>
                    <option value="image/webp">WebP</option>
                    <option value="image/png">PNG</option>
                </select>
            </label>
            <label class="field"><span><?= P\esc(P\t('quality')) ?>: <b data-quality-val>80</b></span>
                <input type="range" min="10" max="100" value="80" data-quality>
            </label>
        </div>
        <div class="actions">
            <button type="button" class="btn" data-run><?= P\esc(P\t('run')) ?></button>
            <button type="button" class="btn btn--ghost" data-clear hidden><?= P\esc(P\t('clear')) ?></button>
        </div>
        <div class="results" data-results></div>
    </section>

    <!-- ===== تصویر: تغییر اندازه ===== -->
    <section class="panel" data-panel="resize" hidden>
        <h2><?= P\esc(P\t('tool_resize')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_resize_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="image/*" data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_file')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <div class="options">
            <label class="field"><span><?= P\esc(P\t('width')) ?></span><input type="number" min="1" placeholder="px" data-width></label>
            <label class="field"><span><?= P\esc(P\t('height')) ?></span><input type="number" min="1" placeholder="px" data-height></label>
            <label class="check"><input type="checkbox" checked data-keepratio> <?= P\esc(P\t('keep_ratio')) ?></label>
        </div>
        <div class="actions">
            <button type="button" class="btn" data-run><?= P\esc(P\t('run')) ?></button>
            <button type="button" class="btn btn--ghost" data-clear hidden><?= P\esc(P\t('clear')) ?></button>
        </div>
        <div class="results" data-results></div>
    </section>

    <!-- ===== تصویر: چرخش و آینه‌ای ===== -->
    <section class="panel" data-panel="rotate" hidden>
        <h2><?= P\esc(P\t('tool_rotate')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_rotate_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="image/*" data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_file')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <div class="transform-bar" data-transforms hidden>
            <button type="button" class="chip" data-rotate="left"><?= P\esc(P\t('rotate_left')) ?></button>
            <button type="button" class="chip" data-rotate="right"><?= P\esc(P\t('rotate_right')) ?></button>
            <button type="button" class="chip" data-flip="h"><?= P\esc(P\t('flip_h')) ?></button>
            <button type="button" class="chip" data-flip="v"><?= P\esc(P\t('flip_v')) ?></button>
            <button type="button" class="chip" data-reset><?= P\esc(P\t('clear')) ?></button>
        </div>
        <div class="preview-wrap" data-preview-wrap hidden><canvas data-preview></canvas></div>
        <div class="actions">
            <button type="button" class="btn" data-download hidden><?= P\esc(P\t('download')) ?></button>
        </div>
        <div class="results" data-results></div>
    </section>

    <!-- ===== تصویر: واترمارک ===== -->
    <section class="panel" data-panel="watermark" hidden>
        <h2><?= P\esc(P\t('tool_watermark')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_watermark_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="image/*" data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_file')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <div class="options">
            <label class="field field--wide"><span><?= P\esc(P\t('watermark_text')) ?></span>
                <input type="text" data-text placeholder="Amir Mahdi Zarei">
            </label>
            <label class="field"><span><?= P\esc(P\t('opacity')) ?>: <b data-opacity-val>0.7</b></span>
                <input type="range" min="0.1" max="1" step="0.05" value="0.7" data-opacity>
            </label>
            <label class="field"><span><?= P\esc(P\t('position')) ?></span>
                <select data-position>
                    <option value="br"><?= P\esc(P\t('pos_br')) ?></option>
                    <option value="bl"><?= P\esc(P\t('pos_bl')) ?></option>
                    <option value="tr"><?= P\esc(P\t('pos_tr')) ?></option>
                    <option value="tl"><?= P\esc(P\t('pos_tl')) ?></option>
                    <option value="center"><?= P\esc(P\t('pos_center')) ?></option>
                </select>
            </label>
        </div>
        <div class="actions">
            <button type="button" class="btn" data-run><?= P\esc(P\t('run')) ?></button>
            <button type="button" class="btn btn--ghost" data-clear hidden><?= P\esc(P\t('clear')) ?></button>
        </div>
        <div class="results" data-results></div>
    </section>

    <!-- ===== تصویر: برش ===== -->
    <section class="panel" data-panel="crop" hidden>
        <h2><?= P\esc(P\t('tool_crop')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_crop_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="image/*" data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_file')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <div class="options">
            <label class="field"><span><?= P\esc(P\t('crop_x')) ?></span><input type="number" min="0" data-cropx></label>
            <label class="field"><span><?= P\esc(P\t('crop_y')) ?></span><input type="number" min="0" data-cropy></label>
            <label class="field"><span><?= P\esc(P\t('crop_w')) ?></span><input type="number" min="1" data-cropw></label>
            <label class="field"><span><?= P\esc(P\t('crop_h')) ?></span><input type="number" min="1" data-croph></label>
        </div>
        <div class="actions">
            <button type="button" class="btn" data-run><?= P\esc(P\t('run')) ?></button>
            <button type="button" class="btn btn--ghost" data-clear hidden><?= P\esc(P\t('clear')) ?></button>
        </div>
        <div class="results" data-results></div>
    </section>

    <!-- ===== تصویر: فیلترها ===== -->
    <section class="panel" data-panel="filters" hidden>
        <h2><?= P\esc(P\t('tool_filters')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_filters_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="image/*" data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_file')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <div class="options">
            <label class="field"><span><?= P\esc(P\t('filter_type')) ?></span>
                <select data-filtertype>
                    <option value="grayscale"><?= P\esc(P\t('filter_grayscale')) ?></option>
                    <option value="sepia"><?= P\esc(P\t('filter_sepia')) ?></option>
                    <option value="invert"><?= P\esc(P\t('filter_invert')) ?></option>
                    <option value="brightness"><?= P\esc(P\t('filter_brightness')) ?></option>
                    <option value="contrast"><?= P\esc(P\t('filter_contrast')) ?></option>
                    <option value="blur"><?= P\esc(P\t('filter_blur')) ?></option>
                </select>
            </label>
            <label class="field"><span><?= P\esc(P\t('filter_strength')) ?>: <b data-strength-val>100</b></span>
                <input type="range" min="0" max="100" value="100" data-strength>
            </label>
        </div>
        <div class="actions">
            <button type="button" class="btn" data-run><?= P\esc(P\t('run')) ?></button>
            <button type="button" class="btn btn--ghost" data-clear hidden><?= P\esc(P\t('clear')) ?></button>
        </div>
        <div class="results" data-results></div>
    </section>

    <!-- ===== تصویر: مشخصات ===== -->
    <section class="panel" data-panel="info" hidden>
        <h2><?= P\esc(P\t('tool_info')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_info_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="image/*" data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_file')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <div class="actions">
            <button type="button" class="btn" data-run><?= P\esc(P\t('run')) ?></button>
            <button type="button" class="btn btn--ghost" data-clear hidden><?= P\esc(P\t('clear')) ?></button>
        </div>
        <div class="results" data-results></div>
    </section>

    <!-- ===== تصویر: کلاژ ===== -->
    <section class="panel" data-panel="collage" hidden>
        <h2><?= P\esc(P\t('tool_collage')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_collage_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="image/*" multiple data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_images')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <div class="options">
            <label class="field"><span><?= P\esc(P\t('collage_cols')) ?></span><input type="number" min="1" max="6" value="2" data-cols></label>
            <label class="field"><span><?= P\esc(P\t('collage_gap')) ?></span><input type="number" min="0" value="12" data-gap></label>
            <label class="field"><span><?= P\esc(P\t('collage_bg')) ?></span><input type="color" value="#ffffff" data-bg></label>
        </div>
        <div class="actions">
            <button type="button" class="btn" data-run><?= P\esc(P\t('run')) ?></button>
            <button type="button" class="btn btn--ghost" data-clear hidden><?= P\esc(P\t('clear')) ?></button>
        </div>
        <div class="results" data-results></div>
    </section>

    <!-- ===== PDF: ادغام ===== -->
    <section class="panel" data-panel="merge" hidden>
        <h2><?= P\esc(P\t('tool_merge')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_merge_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="application/pdf" multiple data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_files')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <ul class="filelist" data-filelist hidden></ul>
        <div class="actions">
            <button type="button" class="btn" data-run><?= P\esc(P\t('run')) ?></button>
            <button type="button" class="btn btn--ghost" data-clear hidden><?= P\esc(P\t('clear')) ?></button>
        </div>
        <div class="results" data-results></div>
    </section>

    <!-- ===== PDF: استخراج صفحات ===== -->
    <section class="panel" data-panel="split" hidden>
        <h2><?= P\esc(P\t('tool_split')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_split_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="application/pdf" data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_file')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <div class="options">
            <label class="field field--wide"><span><?= P\esc(P\t('page_range')) ?></span>
                <input type="text" data-range placeholder="1-3, 5, 8-10">
                <small><?= P\esc(P\t('page_range_hint')) ?></small>
            </label>
        </div>
        <div class="actions">
            <button type="button" class="btn" data-run><?= P\esc(P\t('run')) ?></button>
            <button type="button" class="btn btn--ghost" data-clear hidden><?= P\esc(P\t('clear')) ?></button>
        </div>
        <div class="results" data-results></div>
    </section>

    <!-- ===== PDF: تصویر به PDF ===== -->
    <section class="panel" data-panel="img2pdf" hidden>
        <h2><?= P\esc(P\t('tool_img2pdf')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_img2pdf_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="image/*" multiple data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_images')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <div class="actions">
            <button type="button" class="btn" data-run><?= P\esc(P\t('run')) ?></button>
            <button type="button" class="btn btn--ghost" data-clear hidden><?= P\esc(P\t('clear')) ?></button>
        </div>
        <div class="results" data-results></div>
    </section>

    <!-- ===== PDF: چرخش صفحات ===== -->
    <section class="panel" data-panel="pdfrotate" hidden>
        <h2><?= P\esc(P\t('tool_pdfrotate')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_pdfrotate_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="application/pdf" data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_file')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <div class="options">
            <label class="field"><span><?= P\esc(P\t('rotate_deg')) ?></span>
                <select data-deg>
                    <option value="90"><?= P\esc(P\t('deg_90')) ?></option>
                    <option value="180"><?= P\esc(P\t('deg_180')) ?></option>
                    <option value="270"><?= P\esc(P\t('deg_270')) ?></option>
                </select>
            </label>
        </div>
        <div class="actions">
            <button type="button" class="btn" data-run><?= P\esc(P\t('run')) ?></button>
            <button type="button" class="btn btn--ghost" data-clear hidden><?= P\esc(P\t('clear')) ?></button>
        </div>
        <div class="results" data-results></div>
    </section>

    <!-- ===== PDF: حذف صفحات ===== -->
    <section class="panel" data-panel="pdfdelete" hidden>
        <h2><?= P\esc(P\t('tool_pdfdelete')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_pdfdelete_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="application/pdf" data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_file')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <div class="options">
            <label class="field field--wide"><span><?= P\esc(P\t('page_range')) ?></span>
                <input type="text" data-range placeholder="2, 4-6">
                <small><?= P\esc(P\t('page_range_hint')) ?></small>
            </label>
        </div>
        <div class="actions">
            <button type="button" class="btn" data-run><?= P\esc(P\t('run')) ?></button>
            <button type="button" class="btn btn--ghost" data-clear hidden><?= P\esc(P\t('clear')) ?></button>
        </div>
        <div class="results" data-results></div>
    </section>

    <!-- ===== PDF: شماره صفحات ===== -->
    <section class="panel" data-panel="pdfnum" hidden>
        <h2><?= P\esc(P\t('tool_pdfnum')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_pdfnum_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="application/pdf" data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_file')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <div class="options">
            <label class="field"><span><?= P\esc(P\t('pagenum_position')) ?></span>
                <select data-pos>
                    <option value="center"><?= P\esc(P\t('pos_center')) ?></option>
                    <option value="left"><?= P\esc(P\t('pos_bl')) ?></option>
                    <option value="right"><?= P\esc(P\t('pos_br')) ?></option>
                </select>
            </label>
            <label class="field"><span><?= P\esc(P\t('pagenum_start')) ?></span><input type="number" min="0" value="1" data-start></label>
        </div>
        <div class="actions">
            <button type="button" class="btn" data-run><?= P\esc(P\t('run')) ?></button>
            <button type="button" class="btn btn--ghost" data-clear hidden><?= P\esc(P\t('clear')) ?></button>
        </div>
        <div class="results" data-results></div>
    </section>

    <!-- ===== PDF: متادیتا ===== -->
    <section class="panel" data-panel="pdfmeta" hidden>
        <h2><?= P\esc(P\t('tool_pdfmeta')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_pdfmeta_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="application/pdf" data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_file')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <div class="options">
            <label class="field"><span><?= P\esc(P\t('meta_title')) ?></span><input type="text" data-title></label>
            <label class="field"><span><?= P\esc(P\t('meta_author')) ?></span><input type="text" data-author></label>
            <label class="field"><span><?= P\esc(P\t('meta_subject')) ?></span><input type="text" data-subject></label>
            <label class="field"><span><?= P\esc(P\t('meta_keywords')) ?></span><input type="text" data-keywords></label>
            <label class="field"><span><?= P\esc(P\t('meta_creator')) ?></span><input type="text" data-creator></label>
        </div>
        <div class="actions">
            <button type="button" class="btn" data-run><?= P\esc(P\t('run')) ?></button>
            <button type="button" class="btn btn--ghost" data-clear hidden><?= P\esc(P\t('clear')) ?></button>
        </div>
        <div class="results" data-results></div>
    </section>

    <!-- ===== PDF: واترمارک ===== -->
    <section class="panel" data-panel="pdfwatermark" hidden>
        <h2><?= P\esc(P\t('tool_pdfwatermark')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_pdfwatermark_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="application/pdf" data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_file')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <div class="options">
            <label class="field field--wide"><span><?= P\esc(P\t('pdf_watermark_text')) ?></span>
                <input type="text" data-text placeholder="Amir Mahdi Zarei">
            </label>
            <label class="field"><span><?= P\esc(P\t('pdf_watermark_size')) ?></span><input type="number" min="8" max="200" value="48" data-size></label>
            <label class="field"><span><?= P\esc(P\t('opacity')) ?></span><input type="range" min="0.1" max="1" step="0.05" value="0.4" data-opacity></label>
        </div>
        <div class="actions">
            <button type="button" class="btn" data-run><?= P\esc(P\t('run')) ?></button>
            <button type="button" class="btn btn--ghost" data-clear hidden><?= P\esc(P\t('clear')) ?></button>
        </div>
        <div class="results" data-results></div>
    </section>

    <!-- ===== ویدیو: برش ===== -->
    <section class="panel" data-panel="vtrim" hidden>
        <h2><?= P\esc(P\t('tool_vtrim')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_vtrim_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="video/*" data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_video')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <div class="options">
            <label class="field"><span><?= P\esc(P\t('start_time')) ?></span><input type="number" min="0" step="0.1" value="0" data-start></label>
            <label class="field"><span><?= P\esc(P\t('duration')) ?></span><input type="number" min="0.1" step="0.1" data-duration></label>
        </div>
        <div class="actions">
            <button type="button" class="btn" data-run><?= P\esc(P\t('run')) ?></button>
            <button type="button" class="btn btn--ghost" data-clear hidden><?= P\esc(P\t('clear')) ?></button>
        </div>
        <div class="results" data-results></div>
    </section>

    <!-- ===== ویدیو: تبدیل ===== -->
    <section class="panel" data-panel="vconvert" hidden>
        <h2><?= P\esc(P\t('tool_vconvert')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_vconvert_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="video/*" data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_video')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <div class="options">
            <label class="field"><span><?= P\esc(P\t('video_format')) ?></span>
                <select data-vformat>
                    <option value="mp4">MP4</option>
                    <option value="webm">WebM</option>
                    <option value="mkv">MKV</option>
                    <option value="mov">MOV</option>
                </select>
            </label>
        </div>
        <div class="actions">
            <button type="button" class="btn" data-run><?= P\esc(P\t('run')) ?></button>
            <button type="button" class="btn btn--ghost" data-clear hidden><?= P\esc(P\t('clear')) ?></button>
        </div>
        <div class="results" data-results></div>
    </section>

    <!-- ===== ویدیو: گیف ===== -->
    <section class="panel" data-panel="vgif" hidden>
        <h2><?= P\esc(P\t('tool_vgif')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_vgif_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="video/*" data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_video')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <div class="options">
            <label class="field"><span><?= P\esc(P\t('start_time')) ?></span><input type="number" min="0" step="0.1" data-start></label>
            <label class="field"><span><?= P\esc(P\t('duration')) ?></span><input type="number" min="0.1" step="0.1" data-duration></label>
            <label class="field"><span><?= P\esc(P\t('fps')) ?></span><input type="number" min="1" max="30" value="10" data-fps></label>
            <label class="field"><span><?= P\esc(P\t('gif_width')) ?></span><input type="number" min="60" value="480" data-width></label>
        </div>
        <div class="actions">
            <button type="button" class="btn" data-run><?= P\esc(P\t('run')) ?></button>
            <button type="button" class="btn btn--ghost" data-clear hidden><?= P\esc(P\t('clear')) ?></button>
        </div>
        <div class="results" data-results></div>
    </section>

    <!-- ===== ویدیو: استخراج صدا ===== -->
    <section class="panel" data-panel="vaudio" hidden>
        <h2><?= P\esc(P\t('tool_vaudio')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_vaudio_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="video/*" data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_video')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <div class="options">
            <label class="field"><span><?= P\esc(P\t('audio_format')) ?></span>
                <select data-afmt>
                    <option value="mp3">MP3</option>
                    <option value="wav">WAV</option>
                    <option value="ogg">OGG</option>
                    <option value="m4a">M4A</option>
                </select>
            </label>
        </div>
        <div class="actions">
            <button type="button" class="btn" data-run><?= P\esc(P\t('run')) ?></button>
            <button type="button" class="btn btn--ghost" data-clear hidden><?= P\esc(P\t('clear')) ?></button>
        </div>
        <div class="results" data-results></div>
    </section>

    <!-- ===== ویدیو: فشرده‌سازی ===== -->
    <section class="panel" data-panel="vcompress" hidden>
        <h2><?= P\esc(P\t('tool_vcompress')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_vcompress_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="video/*" data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_video')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <div class="options">
            <label class="field"><span><?= P\esc(P\t('video_quality')) ?>: <b data-quality-val>70</b></span>
                <input type="range" min="10" max="100" value="70" data-quality>
            </label>
        </div>
        <div class="actions">
            <button type="button" class="btn" data-run><?= P\esc(P\t('run')) ?></button>
            <button type="button" class="btn btn--ghost" data-clear hidden><?= P\esc(P\t('clear')) ?></button>
        </div>
        <div class="results" data-results></div>
    </section>

    <!-- ===== ویدیو: بندانگشتی ===== -->
    <section class="panel" data-panel="vthumb" hidden>
        <h2><?= P\esc(P\t('tool_vthumb')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_vthumb_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="video/*" data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_video')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <div class="options">
            <label class="field"><span><?= P\esc(P\t('time')) ?></span><input type="number" min="0" step="0.1" value="0" data-time></label>
            <label class="field"><span><?= P\esc(P\t('format')) ?></span>
                <select data-vfmt>
                    <option value="png">PNG</option>
                    <option value="jpg">JPEG</option>
                </select>
            </label>
        </div>
        <div class="actions">
            <button type="button" class="btn" data-run><?= P\esc(P\t('run')) ?></button>
            <button type="button" class="btn btn--ghost" data-clear hidden><?= P\esc(P\t('clear')) ?></button>
        </div>
        <div class="results" data-results></div>
    </section>

    <!-- ===== ویدیو: ادغام ===== -->
    <section class="panel" data-panel="vmerge" hidden>
        <h2><?= P\esc(P\t('tool_vmerge')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_vmerge_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="video/*" multiple data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_files')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <div class="actions">
            <button type="button" class="btn" data-run><?= P\esc(P\t('run')) ?></button>
            <button type="button" class="btn btn--ghost" data-clear hidden><?= P\esc(P\t('clear')) ?></button>
        </div>
        <div class="results" data-results></div>
    </section>

    <p class="empty" data-empty><?= P\esc(P\t('empty_hint')) ?></p>
</main>

<footer class="site-footer">
    <p class="site-credit"><?= P\esc(P\t('credit')) ?></p>
</footer>

<script>
window.PT_I18N = <?= json_encode($clientStrings, JSON_UNESCAPED_UNICODE) ?>;
</script>
<script src="assets/app.js?v=2"></script>
<script>
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js');
}
</script>
</body>
</html>