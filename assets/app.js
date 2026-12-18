/*
 * ابزار فایل — تصویر، PDF و ویدیو. همهٔ پردازش‌ها سمت کلاینت.
 * تصویر: Canvas API · PDF: pdf-lib · ویدیو: ffmpeg.wasm (هر دو از CDN، با بارگذاری تنبل).
 */
(function () {
  'use strict';

  var I = window.PT_I18N || {};
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  var PDF_LIB_URL = 'https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js';
  var FFMPEG_JS_URL = 'https://unpkg.com/@ffmpeg/ffmpeg@0.12.15/dist/umd/ffmpeg.js';
  var FFMPEG_CORE_BASE = 'https://unpkg.com/@ffmpeg/core@0.12.10/dist/umd';

  /* ---------- ابزارهای کمکی ---------- */
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtBytes(n) {
    if (!Number.isFinite(n)) return '';
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / (1024 * 1024)).toFixed(2) + ' MB';
  }
  function baseName(name) { return name.replace(/\.[^.]+$/, ''); }
  function extensionOf(file, fallback) {
    var m = /\.([A-Za-z0-9]+)$/.exec(file.name || '');
    return m ? '.' + m[1].toLowerCase() : (fallback || '');
  }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function loadImage(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('load')); };
      img.src = url;
    });
  }

  function setStatus(panel, msg, kind) {
    var results = $('[data-results]', panel);
    if (!results) return;
    results.innerHTML = '';
    var p = document.createElement('p');
    p.className = 'status' + (kind ? ' status--' + kind : '');
    p.textContent = msg;
    results.appendChild(p);
  }

  function renderResult(panel, blob, filename, metaText) {
    var results = $('[data-results]', panel);
    if (!results) return;
    results.innerHTML = '';
    var item = document.createElement('div');
    item.className = 'result-item';
    var info = document.createElement('div');
    info.className = 'result-item__info';
    var name = document.createElement('span');
    name.className = 'result-item__name';
    name.textContent = filename;
    info.appendChild(name);
    if (metaText) {
      var meta = document.createElement('span');
      meta.className = 'result-item__meta';
      meta.textContent = metaText;
      info.appendChild(meta);
    }
    item.appendChild(info);
    var dl = document.createElement('button');
    dl.type = 'button';
    dl.className = 'btn btn--sm';
    dl.textContent = I.download || 'Download';
    dl.addEventListener('click', function () { downloadBlob(blob, filename); });
    item.appendChild(dl);
    results.appendChild(item);
  }

  function loadScript(url) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = url;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error('script load failed')); };
      document.head.appendChild(s);
    });
  }

  function toBlobURL(url, mimeType) {
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error('fetch failed');
      return res.arrayBuffer();
    }).then(function (buf) {
      return URL.createObjectURL(new Blob([buf], { type: mimeType }));
    });
  }

  /* ---------- بارگذاری تنبل موتورهای PDF و ویدیو ---------- */
  var pdfLibPromise = null;
  function ensurePdfLib() {
    if (window.PDFLib) return Promise.resolve();
    if (!pdfLibPromise) {
      pdfLibPromise = loadScript(PDF_LIB_URL).catch(function (e) { pdfLibPromise = null; throw e; });
    }
    return pdfLibPromise;
  }

  var ffmpegInstance = null;
  var ffmpegPromise = null;
  function ensureFFmpeg() {
    if (ffmpegInstance) return Promise.resolve(ffmpegInstance);
    if (!ffmpegPromise) {
      ffmpegPromise = loadScript(FFMPEG_JS_URL).then(function () {
        var mod = window.FFmpegWASM;
        if (!mod || !mod.FFmpeg) throw new Error('FFmpegWASM missing');
        var ffmpeg = new mod.FFmpeg();
        return Promise.all([
          toBlobURL(FFMPEG_CORE_BASE + '/ffmpeg-core.js', 'text/javascript'),
          toBlobURL(FFMPEG_CORE_BASE + '/ffmpeg-core.wasm', 'application/wasm'),
        ]).then(function (urls) {
          return ffmpeg.load({ coreURL: urls[0], wasmURL: urls[1] }).then(function () {
            ffmpegInstance = ffmpeg;
            return ffmpeg;
          });
        });
      }).catch(function (e) { ffmpegPromise = null; throw e; });
    }
    return ffmpegPromise;
  }

  function withPdfLib(panel, fn) {
    ensurePdfLib().then(function () {
      return fn(window.PDFLib);
    }).catch(function () {
      if (!window.PDFLib) setStatus(panel, I.pdf_engine_error, 'err');
      else setStatus(panel, I.generic_error, 'err');
    });
  }

  /* ---------- تم ---------- */
  var themeBtn = $('#theme-toggle');
  function syncTheme() {
    if (themeBtn) themeBtn.setAttribute('aria-pressed', String(document.documentElement.dataset.theme === 'light'));
  }
  if (themeBtn) {
    syncTheme();
    themeBtn.addEventListener('click', function () {
      var next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem('pt-theme', next); } catch (e) {}
      syncTheme();
    });
  }

  /* ---------- ناوبری ابزارها ---------- */
  var panels = $$('.panel');
  var toolBtns = $$('.toolnav__btn');
  var emptyHint = $('[data-empty]');
  function showTool(name) {
    panels.forEach(function (p) { p.hidden = p.dataset.panel !== name; });
    toolBtns.forEach(function (b) { b.classList.toggle('is-active', b.dataset.tool === name); });
    if (emptyHint) emptyHint.hidden = true;
  }
  toolBtns.forEach(function (b) {
    b.addEventListener('click', function () { showTool(b.dataset.tool); });
  });

  /* ---------- اتصال عمومی پنل‌ها ---------- */
  function bindPanel(panel, opts) {
    opts = opts || {};
    var input = $('[data-input]', panel);
    var dropzone = $('[data-dropzone]', panel);
    var filecount = $('[data-filecount]', panel);
    var clearBtn = $('[data-clear]', panel);
    var state = { files: [] };

    function refresh() {
      var n = state.files.length;
      if (filecount) filecount.textContent = n ? (I.files_selected || '{count} file(s) selected').replace('{count}', n) : '';
      if (clearBtn) clearBtn.hidden = n === 0;
      if (dropzone) dropzone.classList.toggle('has-files', n > 0);
    }
    function setFiles(files) {
      state.files = Array.prototype.slice.call(files);
      refresh();
      if (opts.onFiles) opts.onFiles(state.files);
    }

    if (input) input.addEventListener('change', function () { setFiles(input.files); });
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (input) input.value = '';
        state.files = [];
        refresh();
        var results = $('[data-results]', panel);
        if (results) results.innerHTML = '';
        if (opts.onClear) opts.onClear();
      });
    }
    if (dropzone) {
      ['dragenter', 'dragover'].forEach(function (ev) {
        dropzone.addEventListener(ev, function (e) { e.preventDefault(); dropzone.classList.add('is-drag'); });
      });
      ['dragleave', 'drop'].forEach(function (ev) {
        dropzone.addEventListener(ev, function (e) { e.preventDefault(); dropzone.classList.remove('is-drag'); });
      });
      dropzone.addEventListener('drop', function (e) {
        var dt = e.dataTransfer;
        if (dt && dt.files && dt.files.length) setFiles(dt.files);
      });
    }
    return state;
  }

  /* ================= ابزارهای تصویر ================= */

  /* فشرده‌سازی و تبدیل (دسته‌جمعی) */
  (function compressTool() {
    var panel = $('[data-panel="compress"]');
    if (!panel) return;
    var state = bindPanel(panel, {});
    var formatSel = $('[data-format]', panel);
    var quality = $('[data-quality]', panel);
    var qualityVal = $('[data-quality-val]', panel);
    var runBtn = $('[data-run]', panel);
    quality.addEventListener('input', function () { qualityVal.textContent = quality.value; });

    runBtn.addEventListener('click', function () {
      if (!state.files.length) { setStatus(panel, I.no_files, 'err'); return; }
      setStatus(panel, I.processing);
      var results = $('[data-results]', panel);
      results.innerHTML = '';
      var type = formatSel.value;
      var q = Number(quality.value) / 100;
      var ext = type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg';
      var chain = Promise.resolve();
      state.files.forEach(function (file) {
        chain = chain.then(function () {
          return loadImage(file).then(function (img) {
            var canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            var ctx = canvas.getContext('2d');
            if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
            ctx.drawImage(img, 0, 0);
            return new Promise(function (res) { canvas.toBlob(res, type, type === 'image/png' ? undefined : q); })
              .then(function (blob) {
                var orig = file.size, neu = blob.size;
                var pct = orig > 0 ? Math.max(0, Math.round((1 - neu / orig) * 100)) : 0;
                var item = document.createElement('div');
                item.className = 'result-item';
                var info = document.createElement('div');
                info.className = 'result-item__info';
                var name = document.createElement('span');
                name.className = 'result-item__name';
                name.textContent = file.name;
                info.appendChild(name);
                var meta = document.createElement('span');
                meta.className = 'result-item__meta';
                meta.textContent = (I.original_size || 'Original') + ': ' + fmtBytes(orig) + ' → ' +
                  (I.new_size || 'New') + ': ' + fmtBytes(neu) + (neu < orig ? ' · ' + (I.saved || '{pct}% smaller').replace('{pct}', pct) : '');
                info.appendChild(meta);
                item.appendChild(info);
                var dl = document.createElement('button');
                dl.type = 'button';
                dl.className = 'btn btn--sm';
                dl.textContent = I.download || 'Download';
                dl.addEventListener('click', function () { downloadBlob(blob, baseName(file.name) + '.' + ext); });
                item.appendChild(dl);
                results.appendChild(item);
              });
          });
        });
      });
      chain.catch(function () { setStatus(panel, I.generic_error, 'err'); });
    });
  })();

  /* تغییر اندازه */
  (function resizeTool() {
    var panel = $('[data-panel="resize"]');
    if (!panel) return;
    var widthIn = $('[data-width]', panel);
    var heightIn = $('[data-height]', panel);
    var keepRatio = $('[data-keepratio]', panel);
    var runBtn = $('[data-run]', panel);
    var natural = null;

    var state = bindPanel(panel, {
      onFiles: function (files) {
        var file = files[0];
        if (!file) { natural = null; return; }
        loadImage(file).then(function (img) {
          natural = { w: img.naturalWidth, h: img.naturalHeight };
          widthIn.value = natural.w;
          heightIn.value = natural.h;
        }).catch(function () { natural = null; });
      },
      onClear: function () { natural = null; widthIn.value = ''; heightIn.value = ''; }
    });

    function linkFrom(changed) {
      if (!natural || !keepRatio.checked) return;
      var w = Number(widthIn.value), h = Number(heightIn.value);
      if (changed === 'width' && w > 0) heightIn.value = Math.round(w * natural.h / natural.w);
      else if (changed === 'height' && h > 0) widthIn.value = Math.round(h * natural.w / natural.h);
    }
    widthIn.addEventListener('input', function () { linkFrom('width'); });
    heightIn.addEventListener('input', function () { linkFrom('height'); });

    runBtn.addEventListener('click', function () {
      var file = state.files[0];
      if (!file) { setStatus(panel, I.no_files, 'err'); return; }
      setStatus(panel, I.processing);
      loadImage(file).then(function (img) {
        var nw = Number(widthIn.value) || img.naturalWidth;
        var nh = Number(heightIn.value) || img.naturalHeight;
        var canvas = document.createElement('canvas');
        canvas.width = nw;
        canvas.height = nh;
        canvas.getContext('2d').drawImage(img, 0, 0, nw, nh);
        return new Promise(function (res) { canvas.toBlob(res, 'image/png'); }).then(function (blob) {
          renderResult(panel, blob, baseName(file.name) + '-resized.png', nw + '×' + nh + ' · ' + fmtBytes(blob.size));
        });
      }).catch(function () { setStatus(panel, I.generic_error, 'err'); });
    });
  })();

  /* چرخش و آینه‌ای (پیش‌نمایش زنده) */
  (function rotateTool() {
    var panel = $('[data-panel="rotate"]');
    if (!panel) return;
    var canvas = $('[data-preview]', panel);
    var wrap = $('[data-preview-wrap]', panel);
    var transforms = $('[data-transforms]', panel);
    var dlBtn = $('[data-download]', panel);
    var img = null;
    var rotation = 0, flipH = false, flipV = false;

    bindPanel(panel, {
      onFiles: function (files) {
        var file = files[0];
        if (!file) return;
        loadImage(file).then(function (loaded) {
          img = loaded;
          rotation = 0; flipH = false; flipV = false;
          transforms.hidden = false;
          wrap.hidden = false;
          dlBtn.hidden = false;
          draw();
        }).catch(function () { setStatus(panel, I.generic_error, 'err'); });
      },
      onClear: function () { img = null; transforms.hidden = true; wrap.hidden = true; dlBtn.hidden = true; }
    });

    function draw() {
      if (!img) return;
      var swap = rotation === 90 || rotation === 270;
      var w = swap ? img.naturalHeight : img.naturalWidth;
      var h = swap ? img.naturalWidth : img.naturalHeight;
      canvas.width = w;
      canvas.height = h;
      var ctx = canvas.getContext('2d');
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(rotation * Math.PI / 180);
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      ctx.restore();
    }

    $$('[data-rotate]', panel).forEach(function (b) {
      b.addEventListener('click', function () {
        rotation = (rotation + (b.dataset.rotate === 'left' ? 270 : 90)) % 360;
        draw();
      });
    });
    $$('[data-flip]', panel).forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.dataset.flip === 'h') flipH = !flipH; else flipV = !flipV;
        draw();
      });
    });
    var resetBtn = $('[data-reset]', panel);
    if (resetBtn) resetBtn.addEventListener('click', function () { rotation = 0; flipH = false; flipV = false; draw(); });
    dlBtn.addEventListener('click', function () {
      canvas.toBlob(function (blob) { if (blob) downloadBlob(blob, 'rotated.png'); }, 'image/png');
    });
  })();

  /* واترمارک تصویر */
  (function watermarkTool() {
    var panel = $('[data-panel="watermark"]');
    if (!panel) return;
    var state = bindPanel(panel, {});
    var textIn = $('[data-text]', panel);
    var opacity = $('[data-opacity]', panel);
    var opacityVal = $('[data-opacity-val]', panel);
    var position = $('[data-position]', panel);
    var runBtn = $('[data-run]', panel);
    opacity.addEventListener('input', function () { opacityVal.textContent = opacity.value; });

    runBtn.addEventListener('click', function () {
      var file = state.files[0];
      if (!file) { setStatus(panel, I.no_files, 'err'); return; }
      var text = textIn.value.trim();
      if (!text) { setStatus(panel, I.need_text, 'err'); return; }
      setStatus(panel, I.processing);
      loadImage(file).then(function (img) {
        var canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        var ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        var fontSize = Math.max(16, Math.round(canvas.width / 18));
        ctx.font = fontSize + 'px Vazirmatn, Tahoma, sans-serif';
        ctx.globalAlpha = Number(opacity.value);
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = 'rgba(0,0,0,0.65)';
        ctx.lineWidth = Math.max(1, fontSize / 14);
        ctx.lineJoin = 'round';
        var tw = ctx.measureText(text).width;
        var pad = Math.round(fontSize * 0.6);
        var x, y, pos = position.value;
        if (pos === 'center') { x = (canvas.width - tw) / 2; y = canvas.height / 2 + fontSize / 3; }
        else if (pos === 'tl') { x = pad; y = pad + fontSize; }
        else if (pos === 'tr') { x = canvas.width - tw - pad; y = pad + fontSize; }
        else if (pos === 'bl') { x = pad; y = canvas.height - pad; }
        else { x = canvas.width - tw - pad; y = canvas.height - pad; }
        ctx.strokeText(text, x, y);
        ctx.fillText(text, x, y);
        ctx.globalAlpha = 1;
        return new Promise(function (res) { canvas.toBlob(res, 'image/png'); }).then(function (blob) {
          renderResult(panel, blob, baseName(file.name) + '-watermarked.png', fmtBytes(blob.size));
        });
      }).catch(function () { setStatus(panel, I.generic_error, 'err'); });
    });
  })();

  /* برش */
  (function cropTool() {
    var panel = $('[data-panel="crop"]');
    if (!panel) return;
    var state = bindPanel(panel, {
      onFiles: function (files) {
        var file = files[0];
        if (!file) return;
        loadImage(file).then(function (img) {
          $('[data-cropw]', panel).value = img.naturalWidth;
          $('[data-croph]', panel).value = img.naturalHeight;
          $('[data-cropx]', panel).value = 0;
          $('[data-cropy]', panel).value = 0;
        }).catch(function () {});
      },
      onClear: function () {}
    });
    var runBtn = $('[data-run]', panel);
    runBtn.addEventListener('click', function () {
      var file = state.files[0];
      if (!file) { setStatus(panel, I.no_files, 'err'); return; }
      setStatus(panel, I.processing);
      loadImage(file).then(function (img) {
        var x = Math.max(0, Number($('[data-cropx]', panel).value) || 0);
        var y = Math.max(0, Number($('[data-cropy]', panel).value) || 0);
        var w = Number($('[data-cropw]', panel).value) || img.naturalWidth;
        var h = Number($('[data-croph]', panel).value) || img.naturalHeight;
        w = Math.min(w, img.naturalWidth - x);
        h = Math.min(h, img.naturalHeight - y);
        if (w <= 0 || h <= 0) { setStatus(panel, I.generic_error, 'err'); return; }
        var canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, x, y, w, h, 0, 0, w, h);
        return new Promise(function (res) { canvas.toBlob(res, 'image/png'); }).then(function (blob) {
          renderResult(panel, blob, baseName(file.name) + '-cropped.png', w + '×' + h + ' · ' + fmtBytes(blob.size));
        });
      }).catch(function () { setStatus(panel, I.generic_error, 'err'); });
    });
  })();

  /* فیلترها */
  (function filtersTool() {
    var panel = $('[data-panel="filters"]');
    if (!panel) return;
    var state = bindPanel(panel, {});
    var typeSel = $('[data-filtertype]', panel);
    var strength = $('[data-strength]', panel);
    var strengthVal = $('[data-strength-val]', panel);
    var runBtn = $('[data-run]', panel);
    strength.addEventListener('input', function () { strengthVal.textContent = strength.value; });

    function buildFilter(type, s) {
      switch (type) {
        case 'grayscale': return 'grayscale(' + s + ')';
        case 'sepia': return 'sepia(' + s + ')';
        case 'invert': return 'invert(' + s + ')';
        case 'brightness': return 'brightness(' + (0.5 + s * 1.5).toFixed(2) + ')';
        case 'contrast': return 'contrast(' + (0.5 + s * 1.5).toFixed(2) + ')';
        case 'blur': return 'blur(' + (s * 10).toFixed(1) + 'px)';
        default: return 'none';
      }
    }

    runBtn.addEventListener('click', function () {
      var file = state.files[0];
      if (!file) { setStatus(panel, I.no_files, 'err'); return; }
      var type = typeSel.value;
      if (type === 'none') { setStatus(panel, I.need_text, 'err'); return; }
      setStatus(panel, I.processing);
      var s = Number(strength.value) / 100;
      loadImage(file).then(function (img) {
        var canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        var ctx = canvas.getContext('2d');
        ctx.filter = buildFilter(type, s);
        ctx.drawImage(img, 0, 0);
        return new Promise(function (res) { canvas.toBlob(res, 'image/png'); }).then(function (blob) {
          renderResult(panel, blob, baseName(file.name) + '-' + type + '.png', fmtBytes(blob.size));
        });
      }).catch(function () { setStatus(panel, I.generic_error, 'err'); });
    });
  })();

  /* مشخصات تصویر */
  (function infoTool() {
    var panel = $('[data-panel="info"]');
    if (!panel) return;
    var state = bindPanel(panel, {});
    var runBtn = $('[data-run]', panel);
    runBtn.addEventListener('click', function () {
      var file = state.files[0];
      if (!file) { setStatus(panel, I.no_files, 'err'); return; }
      setStatus(panel, I.processing);
      loadImage(file).then(function (img) {
        var w = img.naturalWidth, h = img.naturalHeight;
        var g = gcd(w, h) || 1;
        var results = $('[data-results]', panel);
        results.innerHTML = '';
        var card = document.createElement('div');
        card.className = 'info-card';
        var rows = [
          [I.info_name || 'File name', file.name],
          [I.info_dimensions || 'Dimensions', w + ' × ' + h],
          [I.info_ratio || 'Aspect ratio', (w / g) + ':' + (h / g)],
          [I.info_megapixels || 'Megapixels', (w * h / 1e6).toFixed(2)],
          [I.info_type || 'Type', file.type || '—'],
          [I.info_size || 'Size', fmtBytes(file.size)],
        ];
        rows.forEach(function (r) {
          var row = document.createElement('div');
          row.className = 'info-row';
          var k = document.createElement('span');
          k.className = 'info-row__key';
          k.textContent = r[0];
          var v = document.createElement('span');
          v.className = 'info-row__val';
          v.textContent = r[1];
          row.appendChild(k);
          row.appendChild(v);
          card.appendChild(row);
        });
        results.appendChild(card);
      }).catch(function () { setStatus(panel, I.generic_error, 'err'); });
    });
  })();

  /* کلاژ */
  (function collageTool() {
    var panel = $('[data-panel="collage"]');
    if (!panel) return;
    var state = bindPanel(panel, {});
    var colsIn = $('[data-cols]', panel);
    var gapIn = $('[data-gap]', panel);
    var bgIn = $('[data-bg]', panel);
    var runBtn = $('[data-run]', panel);
    runBtn.addEventListener('click', function () {
      if (!state.files.length) { setStatus(panel, I.no_files, 'err'); return; }
      setStatus(panel, I.processing);
      Promise.all(state.files.map(loadImage)).then(function (imgs) {
        var cols = Math.max(1, Number(colsIn.value) || 2);
        var gap = Math.max(0, Number(gapIn.value) || 0);
        var rows = Math.ceil(imgs.length / cols);
        var cellW = 400, cellH = 300;
        var canvas = document.createElement('canvas');
        canvas.width = cols * cellW + (cols + 1) * gap;
        canvas.height = rows * cellH + (rows + 1) * gap;
        var ctx = canvas.getContext('2d');
        ctx.fillStyle = bgIn.value || '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        imgs.forEach(function (img, i) {
          var r = Math.floor(i / cols), c = i % cols;
          var cellX = gap + c * (cellW + gap);
          var cellY = gap + r * (cellH + gap);
          var scale = Math.min(cellW / img.naturalWidth, cellH / img.naturalHeight);
          var dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
          ctx.drawImage(img, cellX + (cellW - dw) / 2, cellY + (cellH - dh) / 2, dw, dh);
        });
        return new Promise(function (res) { canvas.toBlob(res, 'image/jpeg', 0.92); }).then(function (blob) {
          renderResult(panel, blob, 'collage.jpg', imgs.length + ' images · ' + fmtBytes(blob.size));
        });
      }).catch(function () { setStatus(panel, I.generic_error, 'err'); });
    });
  })();

  /* ================= ابزارهای PDF ================= */

  function parsePageRange(range, total) {
    var indices = {};
    var parts = String(range).split(',');
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i].trim();
      if (!part) continue;
      var m = /^(\d+)\s*-\s*(\d+)$/.exec(part);
      if (m) {
        var a = parseInt(m[1], 10), b = parseInt(m[2], 10);
        if (a < 1 || b > total || a > b) return [];
        for (var p = a; p <= b; p++) indices[p - 1] = true;
      } else if (/^\d+$/.test(part)) {
        var n = parseInt(part, 10);
        if (n < 1 || n > total) return [];
        indices[n - 1] = true;
      } else {
        return [];
      }
    }
    return Object.keys(indices).map(Number).sort(function (x, y) { return x - y; });
  }

  /* ادغام PDF */
  (function mergeTool() {
    var panel = $('[data-panel="merge"]');
    if (!panel) return;
    var filelist = $('[data-filelist]', panel);
    var state = bindPanel(panel, {
      onFiles: function (files) {
        if (!filelist) return;
        filelist.innerHTML = '';
        if (!files.length) { filelist.hidden = true; return; }
        filelist.hidden = false;
        files.forEach(function (f, i) {
          var li = document.createElement('li');
          li.textContent = (i + 1) + '. ' + f.name;
          filelist.appendChild(li);
        });
      },
      onClear: function () { if (filelist) { filelist.innerHTML = ''; filelist.hidden = true; } }
    });
    var runBtn = $('[data-run]', panel);
    runBtn.addEventListener('click', function () {
      if (!state.files.length) { setStatus(panel, I.no_files, 'err'); return; }
      setStatus(panel, I.processing);
      withPdfLib(panel, function (PDFLib) {
        return PDFLib.PDFDocument.create().then(function (out) {
          var chain = Promise.resolve();
          state.files.forEach(function (file) {
            chain = chain.then(function () {
              return file.arrayBuffer().then(function (bytes) {
                return PDFLib.PDFDocument.load(bytes);
              }).then(function (src) {
                return out.copyPages(src, src.getPageIndices());
              }).then(function (pages) {
                pages.forEach(function (p) { out.addPage(p); });
              });
            });
          });
          return chain.then(function () { return out.save(); });
        }).then(function (bytes) {
          var blob = new Blob([bytes], { type: 'application/pdf' });
          renderResult(panel, blob, 'merged.pdf', state.files.length + ' → 1 PDF · ' + fmtBytes(blob.size));
        });
      });
    });
  })();

  /* استخراج صفحات */
  (function splitTool() {
    var panel = $('[data-panel="split"]');
    if (!panel) return;
    var state = bindPanel(panel, {});
    var rangeIn = $('[data-range]', panel);
    var runBtn = $('[data-run]', panel);
    runBtn.addEventListener('click', function () {
      var file = state.files[0];
      if (!file) { setStatus(panel, I.no_files, 'err'); return; }
      var range = rangeIn.value.trim();
      if (!range) { setStatus(panel, I.invalid_page_range, 'err'); return; }
      setStatus(panel, I.processing);
      withPdfLib(panel, function (PDFLib) {
        return file.arrayBuffer().then(function (bytes) {
          return PDFLib.PDFDocument.load(bytes);
        }).then(function (src) {
          var indices = parsePageRange(range, src.getPageCount());
          if (!indices.length) throw new Error('range');
          return PDFLib.PDFDocument.create().then(function (out) {
            return out.copyPages(src, indices).then(function (pages) {
              pages.forEach(function (p) { out.addPage(p); });
              return out.save();
            });
          });
        }).then(function (bytes) {
          var blob = new Blob([bytes], { type: 'application/pdf' });
          renderResult(panel, blob, baseName(file.name) + '-pages.pdf', 'PDF · ' + fmtBytes(blob.size));
        });
      });
    });
  })();

  /* تصویر به PDF */
  (function img2pdfTool() {
    var panel = $('[data-panel="img2pdf"]');
    if (!panel) return;
    var state = bindPanel(panel, {});
    var runBtn = $('[data-run]', panel);
    runBtn.addEventListener('click', function () {
      if (!state.files.length) { setStatus(panel, I.no_files, 'err'); return; }
      setStatus(panel, I.processing);
      withPdfLib(panel, function (PDFLib) {
        return PDFLib.PDFDocument.create().then(function (out) {
          var chain = Promise.resolve();
          state.files.forEach(function (file) {
            chain = chain.then(function () {
              if (file.type === 'image/png') {
                return file.arrayBuffer().then(function (b) { return out.embedPng(b); });
              }
              if (file.type === 'image/jpeg') {
                return file.arrayBuffer().then(function (b) { return out.embedJpg(b); });
              }
              return loadImage(file).then(function (img) {
                var canvas = document.createElement('canvas');
                canvas.width = img.naturalWidth;
                canvas.height = img.naturalHeight;
                var ctx = canvas.getContext('2d');
                ctx.fillStyle = '#fff';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0);
                return new Promise(function (res) { canvas.toBlob(res, 'image/jpeg', 0.92); });
              }).then(function (blob) { return blob.arrayBuffer(); })
                .then(function (b) { return out.embedJpg(b); });
            }).then(function (embedded) {
              var page = out.addPage([embedded.width, embedded.height]);
              page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
            });
          });
          return chain.then(function () { return out.save(); });
        }).then(function (bytes) {
          var blob = new Blob([bytes], { type: 'application/pdf' });
          renderResult(panel, blob, 'images.pdf', state.files.length + ' images · ' + fmtBytes(blob.size));
        });
      });
    });
  })();

  /* چرخش صفحات PDF */
  (function pdfRotateTool() {
    var panel = $('[data-panel="pdfrotate"]');
    if (!panel) return;
    var state = bindPanel(panel, {});
    var degIn = $('[data-deg]', panel);
    var runBtn = $('[data-run]', panel);
    runBtn.addEventListener('click', function () {
      var file = state.files[0];
      if (!file) { setStatus(panel, I.no_files, 'err'); return; }
      var deg = Number(degIn.value) || 90;
      setStatus(panel, I.processing);
      withPdfLib(panel, function (PDFLib) {
        return file.arrayBuffer().then(function (bytes) {
          return PDFLib.PDFDocument.load(bytes);
        }).then(function (doc) {
          doc.getPages().forEach(function (p) {
            var curDeg = p.getRotation().angle * 180 / Math.PI;
            p.setRotation(PDFLib.degrees((curDeg + deg) % 360));
          });
          return doc.save();
        }).then(function (bytes) {
          var blob = new Blob([bytes], { type: 'application/pdf' });
          renderResult(panel, blob, baseName(file.name) + '-rotated.pdf', 'PDF · ' + fmtBytes(blob.size));
        });
      });
    });
  })();

  /* حذف صفحات PDF */
  (function pdfDeleteTool() {
    var panel = $('[data-panel="pdfdelete"]');
    if (!panel) return;
    var state = bindPanel(panel, {});
    var rangeIn = $('[data-range]', panel);
    var runBtn = $('[data-run]', panel);
    runBtn.addEventListener('click', function () {
      var file = state.files[0];
      if (!file) { setStatus(panel, I.no_files, 'err'); return; }
      var range = rangeIn.value.trim();
      if (!range) { setStatus(panel, I.invalid_page_range, 'err'); return; }
      setStatus(panel, I.processing);
      withPdfLib(panel, function (PDFLib) {
        return file.arrayBuffer().then(function (bytes) {
          return PDFLib.PDFDocument.load(bytes);
        }).then(function (doc) {
          var total = doc.getPageCount();
          var toDelete = parsePageRange(range, total);
          if (!toDelete.length) throw new Error('range');
          toDelete.sort(function (a, b) { return b - a; }).forEach(function (idx) { doc.removePage(idx); });
          if (doc.getPageCount() === 0) throw new Error('empty');
          return doc.save();
        }).then(function (bytes) {
          var blob = new Blob([bytes], { type: 'application/pdf' });
          renderResult(panel, blob, baseName(file.name) + '-trimmed.pdf', 'PDF · ' + fmtBytes(blob.size));
        });
      });
    });
  })();

  /* شماره صفحات PDF */
  (function pdfNumTool() {
    var panel = $('[data-panel="pdfnum"]');
    if (!panel) return;
    var state = bindPanel(panel, {});
    var posIn = $('[data-pos]', panel);
    var startIn = $('[data-start]', panel);
    var runBtn = $('[data-run]', panel);
    runBtn.addEventListener('click', function () {
      var file = state.files[0];
      if (!file) { setStatus(panel, I.no_files, 'err'); return; }
      setStatus(panel, I.processing);
      withPdfLib(panel, function (PDFLib) {
        return file.arrayBuffer().then(function (bytes) {
          return PDFLib.PDFDocument.load(bytes);
        }).then(function (doc) {
          return doc.embedFont(PDFLib.StandardFonts.Helvetica).then(function (font) {
            var start = parseInt(startIn.value, 10) || 1;
            var size = 12;
            doc.getPages().forEach(function (p, i) {
              var w = p.getSize().width;
              var text = String(start + i);
              var tw = font.widthOfTextAtSize(text, size);
              var x;
              var pos = posIn.value;
              if (pos === 'left') x = 30;
              else if (pos === 'right') x = w - tw - 30;
              else x = (w - tw) / 2;
              p.drawText(text, { x: x, y: 25, size: size, font: font, color: PDFLib.rgb(0.3, 0.3, 0.3) });
            });
            return doc.save();
          });
        }).then(function (bytes) {
          var blob = new Blob([bytes], { type: 'application/pdf' });
          renderResult(panel, blob, baseName(file.name) + '-numbered.pdf', 'PDF · ' + fmtBytes(blob.size));
        });
      });
    });
  })();

  /* متادیتای PDF */
  (function pdfMetaTool() {
    var panel = $('[data-panel="pdfmeta"]');
    if (!panel) return;
    var state = bindPanel(panel, {});
    var runBtn = $('[data-run]', panel);
    runBtn.addEventListener('click', function () {
      var file = state.files[0];
      if (!file) { setStatus(panel, I.no_files, 'err'); return; }
      var title = $('[data-title]', panel).value.trim();
      var author = $('[data-author]', panel).value.trim();
      var subject = $('[data-subject]', panel).value.trim();
      var keywords = $('[data-keywords]', panel).value.trim();
      var creator = $('[data-creator]', panel).value.trim();
      if (!title && !author && !subject && !keywords && !creator) { setStatus(panel, I.need_text, 'err'); return; }
      setStatus(panel, I.processing);
      withPdfLib(panel, function (PDFLib) {
        return file.arrayBuffer().then(function (bytes) {
          return PDFLib.PDFDocument.load(bytes);
        }).then(function (doc) {
          if (title) doc.setTitle(title);
          if (author) doc.setAuthor(author);
          if (subject) doc.setSubject(subject);
          if (creator) doc.setCreator(creator);
          if (keywords) doc.setKeywords(keywords.split(',').map(function (s) { return s.trim(); }).filter(Boolean));
          return doc.save();
        }).then(function (bytes) {
          var blob = new Blob([bytes], { type: 'application/pdf' });
          renderResult(panel, blob, baseName(file.name) + '-meta.pdf', 'PDF · ' + fmtBytes(blob.size));
        });
      });
    });
  })();

  /* واترمارک PDF */
  (function pdfWatermarkTool() {
    var panel = $('[data-panel="pdfwatermark"]');
    if (!panel) return;
    var state = bindPanel(panel, {});
    var textIn = $('[data-text]', panel);
    var sizeIn = $('[data-size]', panel);
    var opacityIn = $('[data-opacity]', panel);
    var runBtn = $('[data-run]', panel);
    runBtn.addEventListener('click', function () {
      var file = state.files[0];
      if (!file) { setStatus(panel, I.no_files, 'err'); return; }
      var text = textIn.value.trim();
      if (!text) { setStatus(panel, I.need_text, 'err'); return; }
      setStatus(panel, I.processing);
      withPdfLib(panel, function (PDFLib) {
        return file.arrayBuffer().then(function (bytes) {
          return PDFLib.PDFDocument.load(bytes);
        }).then(function (doc) {
          return doc.embedFont(PDFLib.StandardFonts.Helvetica).then(function (font) {
            var size = Number(sizeIn.value) || 40;
            var opacity = Number(opacityIn.value);
            doc.getPages().forEach(function (p) {
              var w = p.getSize().width, h = p.getSize().height;
              var tw = font.widthOfTextAtSize(text, size);
              p.drawText(text, {
                x: (w - tw) / 2,
                y: h / 2 - size / 3,
                size: size,
                font: font,
                opacity: opacity,
                color: PDFLib.rgb(0.5, 0.5, 0.5),
              });
            });
            return doc.save();
          });
        }).then(function (bytes) {
          var blob = new Blob([bytes], { type: 'application/pdf' });
          renderResult(panel, blob, baseName(file.name) + '-watermarked.pdf', 'PDF · ' + fmtBytes(blob.size));
        });
      });
    });
  })();

  /* ================= ابزارهای ویدیو ================= */

  var VIDEO_MIME = {
    mp4: 'video/mp4', webm: 'video/webm', mkv: 'video/x-matroska', mov: 'video/quicktime',
    gif: 'image/gif', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
    mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', m4a: 'audio/mp4',
  };

  function runVideo(panel, inputFiles, buildArgs, outputName, mime) {
    setStatus(panel, I.ffmpeg_loading);
    ensureFFmpeg().then(function (ffmpeg) {
      setStatus(panel, I.processing);
      var written = [];
      var chain = Promise.resolve();
      inputFiles.forEach(function (file, i) {
        chain = chain.then(function () {
          var name = 'in' + i + extensionOf(file, '.mp4');
          written.push(name);
          return file.arrayBuffer().then(function (buf) {
            return ffmpeg.writeFile(name, new Uint8Array(buf));
          });
        });
      });
      return chain.then(function () {
        return ffmpeg.exec(buildArgs(written));
      }).then(function () {
        return ffmpeg.readFile(outputName);
      }).then(function (data) {
        var blob = new Blob([data], { type: mime });
        renderResult(panel, blob, outputName, fmtBytes(blob.size));
      }).catch(function () {
        setStatus(panel, I.generic_error, 'err');
      }).then(function () {
        written.concat([outputName]).forEach(function (n) {
          try { const p = ffmpeg.deleteFile(n); if (p && p.catch) p.catch(function () {}); } catch (e) {}
        });
      });
    }).catch(function () {
      setStatus(panel, I.ffmpeg_engine_error, 'err');
    });
  }

  /* برش ویدیو */
  (function vtrimTool() {
    var panel = $('[data-panel="vtrim"]');
    if (!panel) return;
    var state = bindPanel(panel, {});
    var startIn = $('[data-start]', panel);
    var durIn = $('[data-duration]', panel);
    var runBtn = $('[data-run]', panel);
    runBtn.addEventListener('click', function () {
      var file = state.files[0];
      if (!file) { setStatus(panel, I.no_files, 'err'); return; }
      var start = startIn.value.trim() || '0';
      var dur = durIn.value.trim();
      if (!dur) { setStatus(panel, I.generic_error, 'err'); return; }
      runVideo(panel, [file], function (names) {
        return ['-i', names[0], '-ss', start, '-t', dur, 'out.mp4'];
      }, 'out.mp4', VIDEO_MIME.mp4);
    });
  })();

  /* تبدیل ویدیو */
  (function vconvertTool() {
    var panel = $('[data-panel="vconvert"]');
    if (!panel) return;
    var state = bindPanel(panel, {});
    var fmtIn = $('[data-vformat]', panel);
    var runBtn = $('[data-run]', panel);
    runBtn.addEventListener('click', function () {
      var file = state.files[0];
      if (!file) { setStatus(panel, I.no_files, 'err'); return; }
      var ext = fmtIn.value;
      runVideo(panel, [file], function (names) {
        return ['-i', names[0], 'out.' + ext];
      }, 'out.' + ext, VIDEO_MIME[ext] || 'video/mp4');
    });
  })();

  /* ویدیو به گیف */
  (function vgifTool() {
    var panel = $('[data-panel="vgif"]');
    if (!panel) return;
    var state = bindPanel(panel, {});
    var startIn = $('[data-start]', panel);
    var durIn = $('[data-duration]', panel);
    var fpsIn = $('[data-fps]', panel);
    var widthIn = $('[data-width]', panel);
    var runBtn = $('[data-run]', panel);
    runBtn.addEventListener('click', function () {
      var file = state.files[0];
      if (!file) { setStatus(panel, I.no_files, 'err'); return; }
      var fps = Number(fpsIn.value) || 10;
      var width = Number(widthIn.value) || 480;
      var start = startIn.value.trim();
      var dur = durIn.value.trim();
      runVideo(panel, [file], function (names) {
        var a = [];
        if (start) a.push('-ss', start);
        a.push('-i', names[0]);
        if (dur) a.push('-t', dur);
        a.push('-vf', 'fps=' + fps + ',scale=' + width + ':-1');
        a.push('out.gif');
        return a;
      }, 'out.gif', VIDEO_MIME.gif);
    });
  })();

  /* استخراج صدا */
  (function vaudioTool() {
    var panel = $('[data-panel="vaudio"]');
    if (!panel) return;
    var state = bindPanel(panel, {});
    var fmtIn = $('[data-afmt]', panel);
    var runBtn = $('[data-run]', panel);
    runBtn.addEventListener('click', function () {
      var file = state.files[0];
      if (!file) { setStatus(panel, I.no_files, 'err'); return; }
      var ext = fmtIn.value;
      runVideo(panel, [file], function (names) {
        return ['-i', names[0], '-vn', 'out.' + ext];
      }, 'out.' + ext, VIDEO_MIME[ext] || 'audio/mpeg');
    });
  })();

  /* فشرده‌سازی ویدیو */
  (function vcompressTool() {
    var panel = $('[data-panel="vcompress"]');
    if (!panel) return;
    var state = bindPanel(panel, {});
    var quality = $('[data-quality]', panel);
    var qualityVal = $('[data-quality-val]', panel);
    var runBtn = $('[data-run]', panel);
    quality.addEventListener('input', function () { qualityVal.textContent = quality.value; });
    runBtn.addEventListener('click', function () {
      var file = state.files[0];
      if (!file) { setStatus(panel, I.no_files, 'err'); return; }
      var q = Number(quality.value);
      var crf = Math.round(51 - (q / 100) * 40);
      runVideo(panel, [file], function (names) {
        return ['-i', names[0], '-c:v', 'libx264', '-crf', String(crf), '-preset', 'fast', '-movflags', '+faststart', 'out.mp4'];
      }, 'out.mp4', VIDEO_MIME.mp4);
    });
  })();

  /* تصویر بندانگشتی */
  (function vthumbTool() {
    var panel = $('[data-panel="vthumb"]');
    if (!panel) return;
    var state = bindPanel(panel, {});
    var timeIn = $('[data-time]', panel);
    var fmtIn = $('[data-vfmt]', panel);
    var runBtn = $('[data-run]', panel);
    runBtn.addEventListener('click', function () {
      var file = state.files[0];
      if (!file) { setStatus(panel, I.no_files, 'err'); return; }
      var time = timeIn.value.trim() || '0';
      var ext = fmtIn.value;
      runVideo(panel, [file], function (names) {
        return ['-ss', time, '-i', names[0], '-vframes', '1', 'out.' + ext];
      }, 'out.' + ext, VIDEO_MIME[ext] || 'image/png');
    });
  })();

  /* ادغام ویدیو */
  (function vmergeTool() {
    var panel = $('[data-panel="vmerge"]');
    if (!panel) return;
    var state = bindPanel(panel, {});
    var runBtn = $('[data-run]', panel);
    runBtn.addEventListener('click', function () {
      if (state.files.length < 2) { setStatus(panel, I.no_files, 'err'); return; }
      setStatus(panel, I.ffmpeg_loading);
      ensureFFmpeg().then(function (ffmpeg) {
        setStatus(panel, I.processing);
        var written = [];
        var chain = Promise.resolve();
        state.files.forEach(function (file, i) {
          chain = chain.then(function () {
            var name = 'in' + i + extensionOf(file, '.mp4');
            written.push(name);
            return file.arrayBuffer().then(function (buf) {
              return ffmpeg.writeFile(name, new Uint8Array(buf));
            });
          });
        });
        return chain.then(function () {
          var list = written.map(function (n) { return "file '" + n + "'"; }).join('\n');
          return ffmpeg.writeFile('list.txt', new TextEncoder().encode(list));
        }).then(function () {
          return ffmpeg.exec(['-f', 'concat', '-safe', '0', '-i', 'list.txt', '-c:v', 'libx264', '-c:a', 'aac', '-preset', 'fast', 'out.mp4']);
        }).then(function () {
          return ffmpeg.readFile('out.mp4');
        }).then(function (data) {
          var blob = new Blob([data], { type: VIDEO_MIME.mp4 });
          renderResult(panel, blob, 'merged.mp4', state.files.length + ' videos · ' + fmtBytes(blob.size));
        }).catch(function () {
          setStatus(panel, I.generic_error, 'err');
        }).then(function () {
          written.concat(['list.txt', 'out.mp4']).forEach(function (n) {
            try { const p = ffmpeg.deleteFile(n); if (p && p.catch) p.catch(function () {}); } catch (e) {}
          });
        });
      }).catch(function () {
        setStatus(panel, I.ffmpeg_engine_error, 'err');
      });
    });
  })();
})();