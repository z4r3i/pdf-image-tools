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
    'generic_error' => P\t('generic_error'),
    'invalid_page_range' => P\t('invalid_page_range'),
    'download' => P\t('download'),
    'result' => P\t('result'),
    'results' => P\t('results'),
    'original_size' => P\t('original_size'),
    'new_size' => P\t('new_size'),
    'saved' => P\t('saved'),
    'files_selected' => P\t('files_selected'),
    'clear' => P\t('clear'),
    'run' => P\t('run'),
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
    <link rel="stylesheet" href="assets/style.css?v=1">
    <script src="https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js"></script>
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
    </div>
    <div class="toolnav__group">
        <span class="toolnav__cat"><?= P\esc(P\t('cat_pdf')) ?></span>
        <button type="button" class="chip toolnav__btn" data-tool="merge"><?= P\esc(P\t('tool_merge')) ?></button>
        <button type="button" class="chip toolnav__btn" data-tool="split"><?= P\esc(P\t('tool_split')) ?></button>
        <button type="button" class="chip toolnav__btn" data-tool="img2pdf"><?= P\esc(P\t('tool_img2pdf')) ?></button>
    </div>
</nav>

<main class="content">
    <!-- ابزار تصویر: فشرده‌سازی و تبدیل (چند فایل) -->
    <section class="panel" data-panel="compress" hidden>
        <h2><?= P\esc(P\t('tool_compress')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_compress_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="image/*" multiple data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_files')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <div class="options">
            <label class="field">
                <span><?= P\esc(P\t('format')) ?></span>
                <select data-format>
                    <option value="image/jpeg">JPEG</option>
                    <option value="image/webp">WebP</option>
                    <option value="image/png">PNG</option>
                </select>
            </label>
            <label class="field">
                <span><?= P\esc(P\t('quality')) ?>: <b data-quality-val>80</b></span>
                <input type="range" min="10" max="100" value="80" data-quality>
            </label>
        </div>
        <div class="actions">
            <button type="button" class="btn" data-run><?= P\esc(P\t('run')) ?></button>
            <button type="button" class="btn btn--ghost" data-clear hidden><?= P\esc(P\t('clear')) ?></button>
        </div>
        <div class="results" data-results></div>
    </section>

    <!-- ابزار تصویر: تغییر اندازه -->
    <section class="panel" data-panel="resize" hidden>
        <h2><?= P\esc(P\t('tool_resize')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_resize_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="image/*" data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_file')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <div class="options">
            <label class="field">
                <span><?= P\esc(P\t('width')) ?></span>
                <input type="number" min="1" placeholder="px" data-width>
            </label>
            <label class="field">
                <span><?= P\esc(P\t('height')) ?></span>
                <input type="number" min="1" placeholder="px" data-height>
            </label>
            <label class="check">
                <input type="checkbox" checked data-keepratio> <?= P\esc(P\t('keep_ratio')) ?>
            </label>
        </div>
        <div class="actions">
            <button type="button" class="btn" data-run><?= P\esc(P\t('run')) ?></button>
            <button type="button" class="btn btn--ghost" data-clear hidden><?= P\esc(P\t('clear')) ?></button>
        </div>
        <div class="results" data-results></div>
    </section>

    <!-- ابزار تصویر: چرخش و آینه‌ای -->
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
        <div class="preview-wrap" data-preview-wrap hidden>
            <canvas data-preview></canvas>
        </div>
        <div class="actions">
            <button type="button" class="btn" data-download hidden><?= P\esc(P\t('download')) ?></button>
        </div>
        <div class="results" data-results></div>
    </section>

    <!-- ابزار تصویر: واترمارک -->
    <section class="panel" data-panel="watermark" hidden>
        <h2><?= P\esc(P\t('tool_watermark')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_watermark_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="image/*" data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_file')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <div class="options">
            <label class="field field--wide">
                <span><?= P\esc(P\t('watermark_text')) ?></span>
                <input type="text" data-text placeholder="Amir Mahdi Zarei">
            </label>
            <label class="field">
                <span><?= P\esc(P\t('opacity')) ?>: <b data-opacity-val>0.7</b></span>
                <input type="range" min="0.1" max="1" step="0.05" value="0.7" data-opacity>
            </label>
            <label class="field">
                <span><?= P\esc(P\t('position')) ?></span>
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

    <!-- ابزار PDF: ادغام -->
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

    <!-- ابزار PDF: استخراج صفحات -->
    <section class="panel" data-panel="split" hidden>
        <h2><?= P\esc(P\t('tool_split')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_split_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="application/pdf" data-input hidden>
            <span class="dropzone__label"><?= P\esc(P\t('pick_file')) ?></span>
            <span class="dropzone__hint" data-filecount></span>
        </label>
        <div class="options">
            <label class="field field--wide">
                <span><?= P\esc(P\t('page_range')) ?></span>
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

    <!-- ابزار PDF: تصویر به PDF -->
    <section class="panel" data-panel="img2pdf" hidden>
        <h2><?= P\esc(P\t('tool_img2pdf')) ?></h2>
        <p class="panel-desc"><?= P\esc(P\t('tool_img2pdf_desc')) ?></p>
        <label class="dropzone" data-dropzone>
            <input type="file" accept="image/*" multiple data-input hidden>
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
<script src="assets/app.js?v=1"></script>
<script>
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js');
}
</script>
</body>
</html>