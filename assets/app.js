/*
 * ابزار PDF و تصویر — همهٔ پردازش‌ها سمت کلاینت.
 * تصویرها با Canvas API و PDFها با کتابخانهٔ pdf-lib (از CDN) پردازش می‌شوند.
 */
(function () {
  'use strict';

  var I = window.PT_I18N || {};
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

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

  /* ---- تم ---- */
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

  /* ---- ناوبری ابزارها ---- */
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

  /* ---- اتصال عمومی پنل‌ها (ورود فایل، کش، شمارش) ---- */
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

  /* ============ ابزار تصویر: فشرده‌سازی و تبدیل ============ */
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
            return new Promise(function (res) {
              canvas.toBlob(res, type, type === 'image/png' ? undefined : q);
            }).then(function (blob) {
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

  /* ============ ابزار تصویر: تغییر اندازه ============ */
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
        var ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, nw, nh);
        return new Promise(function (res) { canvas.toBlob(res, 'image/png'); }).then(function (blob) {
          renderResult(panel, blob, baseName(file.name) + '-resized.png', nw + '×' + nh + ' · ' + fmtBytes(blob.size));
        });
      }).catch(function () { setStatus(panel, I.generic_error, 'err'); });
    });
  })();

  /* ============ ابزار تصویر: چرخش و آینه‌ای ============ */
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
      onClear: function () {
        img = null;
        transforms.hidden = true;
        wrap.hidden = true;
        dlBtn.hidden = true;
      }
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
    if (resetBtn) resetBtn.addEventListener('click', function () {
      rotation = 0; flipH = false; flipV = false; draw();
    });
    dlBtn.addEventListener('click', function () {
      canvas.toBlob(function (blob) { if (blob) downloadBlob(blob, 'rotated.png'); }, 'image/png');
    });
  })();

  /* ============ ابزار تصویر: واترمارک ============ */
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
      if (!text) { setStatus(panel, I.need_text || I.generic_error, 'err'); return; }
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

  /* ============ ابزار PDF: ادغام ============ */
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
      if (!window.PDFLib) { setStatus(panel, I.pdf_engine_error, 'err'); return; }
      setStatus(panel, I.processing);
      var out = null;
      window.PDFLib.PDFDocument.create().then(function (doc) {
        out = doc;
        var chain = Promise.resolve();
        state.files.forEach(function (file) {
          chain = chain.then(function () {
            return file.arrayBuffer().then(function (bytes) {
              return window.PDFLib.PDFDocument.load(bytes);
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
      }).catch(function () { setStatus(panel, I.generic_error, 'err'); });
    });
  })();

  /* ============ ابزار PDF: استخراج صفحات ============ */
  function parsePageRange(range, total) {
    var indices = {};
    var parts = range.split(',');
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i].trim();
      if (!part) continue;
      var m = part.match(/^(\d+)\s*-\s*(\d+)$/);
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

  (function splitTool() {
    var panel = $('[data-panel="split"]');
    if (!panel) return;
    var state = bindPanel(panel, {});
    var rangeIn = $('[data-range]', panel);
    var runBtn = $('[data-run]', panel);
    runBtn.addEventListener('click', function () {
      var file = state.files[0];
      if (!file) { setStatus(panel, I.no_files, 'err'); return; }
      if (!window.PDFLib) { setStatus(panel, I.pdf_engine_error, 'err'); return; }
      var range = rangeIn.value.trim();
      if (!range) { setStatus(panel, I.invalid_page_range, 'err'); return; }
      setStatus(panel, I.processing);
      file.arrayBuffer().then(function (bytes) {
        return window.PDFLib.PDFDocument.load(bytes);
      }).then(function (src) {
        var total = src.getPageCount();
        var indices = parsePageRange(range, total);
        if (!indices.length) throw new Error('range');
        return window.PDFLib.PDFDocument.create().then(function (out) {
          return out.copyPages(src, indices).then(function (pages) {
            pages.forEach(function (p) { out.addPage(p); });
            return out.save();
          });
        });
      }).then(function (bytes) {
        var blob = new Blob([bytes], { type: 'application/pdf' });
        renderResult(panel, blob, baseName(file.name) + '-pages.pdf', 'PDF · ' + fmtBytes(blob.size));
      }).catch(function (e) {
        setStatus(panel, e && e.message === 'range' ? I.invalid_page_range : I.generic_error, 'err');
      });
    });
  })();

  /* ============ ابزار PDF: تصویر به PDF ============ */
  (function img2pdfTool() {
    var panel = $('[data-panel="img2pdf"]');
    if (!panel) return;
    var state = bindPanel(panel, {});
    var runBtn = $('[data-run]', panel);
    runBtn.addEventListener('click', function () {
      if (!state.files.length) { setStatus(panel, I.no_files, 'err'); return; }
      if (!window.PDFLib) { setStatus(panel, I.pdf_engine_error, 'err'); return; }
      setStatus(panel, I.processing);
      window.PDFLib.PDFDocument.create().then(function (out) {
        var chain = Promise.resolve();
        state.files.forEach(function (file) {
          chain = chain.then(function () {
            if (file.type === 'image/png') {
              return file.arrayBuffer().then(function (b) { return out.embedPng(b); });
            }
            if (file.type === 'image/jpeg') {
              return file.arrayBuffer().then(function (b) { return out.embedJpg(b); });
            }
            // سایر قالب‌ها (WebP/GIF/…) را با Canvas به JPEG تبدیل می‌کنیم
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
      }).catch(function () { setStatus(panel, I.generic_error, 'err'); });
    });
  })();
})();