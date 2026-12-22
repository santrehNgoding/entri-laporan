// master-table.js — modul tabel data master berbasis konfigurasi:
// filter, pagination, tambah/edit/hapus, unggah/unduh CSV.
// Id elemen halaman: rows, total, info, pages, size, reset, btnTemplate, btnExport, btnUpload, btnAdd, dlg + id filter dari konfigurasi.
// Di Laravel: rows dari database; simpan/hapus/unggah diproses server (validasi ulang di server) agar aman dan mendukung .xlsx.
var MasterTable = (function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var ic = function (n) { return '<svg class="ic"><use href="#i-' + n + '"/></svg>'; };
  var esc = function (v) {
    return String(v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  };
  var cmp = function (a, b) { return String(a).localeCompare(String(b), 'id', { numeric: true }); };

  function toast(msg) {
    var t = $('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 3200);
  }

  function init(cfg) {
    // pengaman: beri tahu elemen halaman yang hilang, alih-alih diam saja
    var need = ['rows', 'total', 'info', 'pages', 'size', 'reset', 'btnTemplate', 'btnExport', 'btnUpload', 'btnAdd', 'dlg']
      .concat(cfg.filters.map(function (f) { return f.id; }));
    var miss = need.filter(function (id) { return !$(id); });
    if (miss.length) { console.error('MasterTable: elemen berikut tidak ada di halaman: ' + miss.join(', ') + '. Pastikan file HTML-nya versi terbaru.'); return; }
    var nextId = 1, page = 1, size = 10, chosen = null, editing = null;
    var ROWS = cfg.rows.map(function (r) { return Object.assign({ _id: nextId++ }, r); });
    var labels = cfg.cols.map(function (c) { return c.label; });
    var fields = cfg.fields || cfg.cols.map(function (c) { return { key: c.key, label: c.label, max: 100 }; });
    var sortRows = function () { ROWS.sort(function (a, b) { return cmp(a[cfg.sort], b[cfg.sort]); }); };
    sortRows();

    // ---------- filter ----------
    function fillSelects() {
      cfg.filters.forEach(function (f) {
        var el = $(f.id);
        if (el.tagName !== 'SELECT') return;
        var cur = el.value, first = el.options[0].outerHTML;
        var vals = ROWS.map(function (r) { return String(r[f.key]); }).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort(cmp);
        if (f.desc) vals.reverse();
        el.innerHTML = first + vals.map(function (v) { return '<option value="' + esc(v) + '">' + esc(v) + '</option>'; }).join('');
        el.value = cur;
      });
    }
    function filtered() {
      return ROWS.filter(function (r) {
        return cfg.filters.every(function (f) {
          var v = $(f.id).value.trim().toLowerCase();
          if (!v) return true;
          var x = String(r[f.key]).toLowerCase();
          return f.mode === 'equals' ? x === v : x.indexOf(v) > -1;
        });
      });
    }

    // ---------- tampilan ----------
    function pageButtons(pages) {
      var set = [1, pages, page - 1, page, page + 1].filter(function (p) { return p >= 1 && p <= pages; })
        .filter(function (v, i, a) { return a.indexOf(v) === i; }).sort(function (a, b) { return a - b; });
      var h = '<button type="button" class="page-btn" data-p="' + (page - 1) + '"' + (page <= 1 ? ' disabled' : '') + ' aria-label="Halaman sebelumnya">‹</button>';
      set.forEach(function (p, i) {
        if (i && p - set[i - 1] > 1) h += '<span class="dots">…</span>';
        h += '<button type="button" class="page-btn' + (p === page ? ' current' : '') + '" data-p="' + p + '"' + (p === page ? ' aria-current="page"' : '') + '>' + p + '</button>';
      });
      return h + '<button type="button" class="page-btn" data-p="' + (page + 1) + '"' + (page >= pages ? ' disabled' : '') + ' aria-label="Halaman berikutnya">›</button>';
    }
    function render() {
      var list = filtered(), pages = Math.max(1, Math.ceil(list.length / size));
      if (page > pages) page = pages;
      var start = (page - 1) * size, slice = list.slice(start, start + size);
      $('rows').innerHTML = slice.length ? slice.map(function (r, i) {
        var who = esc(r[cfg.strong]);
        return '<tr><td>' + (start + i + 1) + '</td>' + cfg.cols.map(function (c) {
          return '<td>' + (c.key === cfg.strong ? '<strong>' + esc(r[c.key]) + '</strong>' : esc(r[c.key])) + '</td>';
        }).join('') +
          '<td><div class="actions">' +
          '<button type="button" class="icon-btn" data-act="edit" data-id="' + r._id + '" aria-label="Edit ' + who + '" title="Edit">' + ic('edit') + '</button>' +
          '<button type="button" class="icon-btn danger" data-act="del" data-id="' + r._id + '" aria-label="Hapus ' + who + '" title="Hapus">' + ic('trash') + '</button>' +
          '</div></td></tr>';
      }).join('') : '<tr><td class="empty" colspan="' + (cfg.cols.length + 2) + '">Tidak ada data yang cocok dengan pencarian.</td></tr>';
      $('total').textContent = 'Total ' + ROWS.length + ' ' + cfg.itemLabel + ' terdaftar';
      $('info').textContent = list.length ? '· ' + (start + 1) + '–' + (start + slice.length) + ' dari ' + list.length : '· 0 data';
      $('pages').innerHTML = pageButtons(pages);
    }
    cfg.filters.forEach(function (f) {
      $(f.id).addEventListener($(f.id).tagName === 'SELECT' ? 'change' : 'input', function () { page = 1; render(); });
    });
    $('size').addEventListener('change', function () { size = parseInt(this.value, 10); page = 1; render(); });
    $('reset').addEventListener('click', function () { cfg.filters.forEach(function (f) { $(f.id).value = ''; }); page = 1; render(); });
    $('pages').addEventListener('click', function (e) {
      var b = e.target.closest('[data-p]');
      if (!b || b.disabled) return;
      page = parseInt(b.dataset.p, 10); render();
    });

    // ---------- unik ----------
    function uniqueError(v, ownId) {
      var msg = '';
      (cfg.unique || []).forEach(function (u) {
        if (msg) return;
        var dup = ROWS.some(function (r) { return r._id !== ownId && String(r[u.key]).toLowerCase() === v[u.key].toLowerCase(); });
        if (dup) msg = u.label + ' "' + v[u.key] + '" sudah terdaftar';
      });
      return msg;
    }
    function cleanValues(v) { if (cfg.normalize) cfg.normalize(v); return v; }

    // ---------- tambah / edit / hapus ----------
    var dlg = $('dlg');
    function fieldHTML(f, val) {
      var id = 'f_' + f.key, v = esc(val || ''), req = f.optional ? '' : ' required';
      var label = '<label for="' + id + '">' + esc(f.label) + (f.optional ? ' <span class="opt">(opsional)</span>' : '') + '</label>';
      if (f.options) {
        return '<div class="field">' + label + '<select id="' + id + '" name="' + f.key + '"' + req + '>' +
          '<option value="">Pilih…</option>' + f.options.map(function (o) { return '<option' + (o === val ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select></div>';
      }
      return '<div class="field">' + label + '<input type="text" id="' + id + '" name="' + f.key + '" value="' + v + '" maxlength="' + (f.max || 100) + '"' +
        (f.numeric ? ' inputmode="numeric"' : '') + ' autocomplete="off"' + req + '></div>';
    }
    function openForm(row) {
      editing = row ? row._id : null;
      dlg.innerHTML =
        '<form id="entryForm" novalidate>' +
        '<div class="dlg-head"><h3 id="dlgTitle">' + (row ? 'Edit' : 'Tambah') + ' ' + esc(cfg.itemLabel) + '</h3><button type="button" class="icon-btn" id="dlgX" aria-label="Tutup">' + ic('close') + '</button></div>' +
        '<div class="dlg-body"><div class="form-grid">' + fields.map(function (f) { return fieldHTML(f, row ? row[f.key] : ''); }).join('') + '</div>' +
        '<div class="alert" id="formErr" role="alert"></div></div>' +
        '<div class="dlg-foot"><button type="button" class="btn-ghost" id="dlgClose">Batal</button><button type="submit" class="btn btn-fit">Simpan</button></div></form>';
      dlg.showModal();
      var first = dlg.querySelector('input,select'); if (first) first.focus();
    }
    function openDelete(row) {
      dlg.innerHTML =
        '<div class="dlg-head"><h3 id="dlgTitle">Hapus ' + esc(cfg.itemLabel) + '?</h3><button type="button" class="icon-btn" id="dlgX" aria-label="Tutup">' + ic('close') + '</button></div>' +
        '<div class="dlg-body"><p>Data berikut akan dihapus permanen dan tidak dapat dikembalikan:</p>' +
        '<p class="del-name"><strong>' + esc(row[cfg.strong]) + '</strong><span class="cell-sub">' + esc(cfg.keyText(row)) + '</span></p></div>' +
        '<div class="dlg-foot"><button type="button" class="btn-ghost" id="dlgClose">Batal</button>' +
        '<button type="button" class="btn btn-fit btn-danger" id="doDelete" data-id="' + row._id + '">Hapus</button></div>';
      dlg.showModal();
    }
    function findRow(id) { return ROWS.filter(function (r) { return r._id === id; })[0]; }
    $('btnAdd').addEventListener('click', function () { openForm(null); });
    $('rows').addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]');
      if (!b) return;
      var row = findRow(parseInt(b.dataset.id, 10));
      if (!row) return;
      if (b.dataset.act === 'edit') openForm(row); else openDelete(row);
    });
    dlg.addEventListener('submit', function (e) {
      if (e.target.id !== 'entryForm') return;
      e.preventDefault();
      var v = {}, msgs = [], form = e.target;
      fields.forEach(function (f) { v[f.key] = (form.elements[f.key].value || '').trim(); });
      cleanValues(v);
      fields.forEach(function (f) { if (!v[f.key] && !f.optional) msgs.push(f.label + ' wajib diisi'); });
      if (!msgs.length) { var m = cfg.validate(v) || uniqueError(v, editing); if (m) msgs.push(m); }
      var box = $('formErr');
      if (msgs.length) { box.innerHTML = msgs.map(esc).join('<br>'); box.classList.add('show'); return; }
      if (editing) Object.assign(findRow(editing), v);
      else ROWS.push(Object.assign({ _id: nextId++ }, v));
      sortRows(); fillSelects(); render(); dlg.close();
      toast(editing ? 'Data berhasil diperbarui.' : 'Data berhasil ditambahkan.');
      editing = null;
    });

    // ---------- CSV: unduh (pemisah titik koma, cocok untuk Excel berbahasa Indonesia) ----------
    function cell(v) {
      v = String(v);
      if (/^[=+\-@\t\r]/.test(v)) v = "'" + v;           // cegah formula injection di Excel
      return '"' + v.replace(/"/g, '""') + '"';
    }
    function toCSV(rows) {
      var out = [labels.map(cell).join(';')];
      rows.forEach(function (r) { out.push(cfg.cols.map(function (c) { return cell(r[c.key]); }).join(';')); });
      return '\ufeff' + out.join('\r\n');
    }
    function save(name, text) {
      var url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
      var a = document.createElement('a');
      a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }
    $('btnTemplate').addEventListener('click', function () { save(cfg.templateFile, toCSV([])); });
    $('btnExport').addEventListener('click', function () { save(cfg.exportPrefix + '-' + new Date().toISOString().slice(0, 10) + '.csv', toCSV(ROWS)); });

    // ---------- CSV: unggah ----------
    function parseCSV(text) {
      text = text.replace(/^\ufeff/, '');
      var first = text.split(/\r?\n/)[0] || '';
      var d = first.split(';').length > first.split(',').length ? ';' : ',';
      var rows = [], row = [], cur = '', q = false;
      for (var i = 0; i < text.length; i++) {
        var c = text[i];
        if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
        else if (c === '"') q = true;
        else if (c === d) { row.push(cur); cur = ''; }
        else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); cur = ''; rows.push(row); row = []; }
        else cur += c;
      }
      if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
      return rows.filter(function (r) { return r.some(function (c) { return c.trim() !== ''; }); });
    }
    function importCSV(text) {
      var rows = parseCSV(text), errs = [], added = 0;
      if (rows.length < 2) return { fatal: 'File kosong atau hanya berisi judul kolom.' };
      if (rows.length > 2001) return { fatal: 'Maksimal 2.000 baris data per unggahan.' };
      var head = rows[0].map(function (h) { return h.trim().toLowerCase(); });
      var idx = labels.map(function (l) { return head.indexOf(l.toLowerCase()); });
      var missing = labels.filter(function (l, i) { return idx[i] < 0; });
      if (missing.length) return { fatal: 'Kolom tidak ditemukan: ' + missing.join(', ') + '. Gunakan template yang disediakan.' };
      rows.slice(1).forEach(function (r, k) {
        var v = {};
        cfg.cols.forEach(function (c, i) { v[c.key] = (r[idx[i]] || '').trim(); });
        cleanValues(v);
        var msg = cfg.validate(v) || uniqueError(v, null);
        if (msg) { errs.push('Baris ' + (k + 2) + ': ' + msg); return; }
        ROWS.push(Object.assign({ _id: nextId++ }, v)); added++;
      });
      sortRows();
      return { added: added, errs: errs };
    }

    $('btnUpload').addEventListener('click', function () {
      chosen = null;
      dlg.innerHTML =
        '<div class="dlg-head"><h3 id="dlgTitle">' + esc(cfg.title) + '</h3><button type="button" class="icon-btn" id="dlgX" aria-label="Tutup">' + ic('close') + '</button></div>' +
        '<div class="dlg-body"><ol class="steps">' + cfg.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' +
          '<label class="drop" for="file">' + ic('upload') + '<span id="fname">Pilih file CSV (maks. 2 MB)</span></label>' +
          '<input type="file" id="file" class="sr-only" accept=".csv,text/csv">' +
          '<div class="result" id="result" role="status" aria-live="polite"></div></div>' +
        '<div class="dlg-foot"><button type="button" class="btn-ghost" id="dlgClose">Tutup</button>' +
        '<button type="button" class="btn btn-fit" id="doUpload" disabled>Unggah</button></div>';
      dlg.showModal();
    });
    dlg.addEventListener('change', function (e) {
      if (e.target.id !== 'file') return;
      var f = e.target.files[0], res = $('result');
      chosen = null; $('doUpload').disabled = true; res.innerHTML = '';
      if (!f) { $('fname').textContent = 'Pilih file CSV (maks. 2 MB)'; return; }
      $('fname').innerHTML = '<b>' + esc(f.name) + '</b>';
      if (!/\.csv$/i.test(f.name)) { res.innerHTML = '<p class="warn">File harus berformat .csv. Di Excel: Simpan Sebagai › CSV.</p>'; return; }
      if (f.size > 2 * 1024 * 1024) { res.innerHTML = '<p class="warn">Ukuran file melebihi 2 MB.</p>'; return; }
      chosen = f; $('doUpload').disabled = false;
    });
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.closest('#dlgX') || e.target.closest('#dlgClose')) { dlg.close(); return; }
      var del = e.target.closest('#doDelete');
      if (del) {
        var id = parseInt(del.dataset.id, 10);
        ROWS = ROWS.filter(function (r) { return r._id !== id; });
        fillSelects(); render(); dlg.close(); toast('Data berhasil dihapus.');
        return;
      }
      if (!e.target.closest('#doUpload') || !chosen) return;
      var btn = $('doUpload'), res = $('result'), reader = new FileReader();
      btn.disabled = true;
      reader.onload = function () {
        var out = importCSV(String(reader.result));
        if (out.fatal) { res.innerHTML = '<p class="warn">' + esc(out.fatal) + '</p>'; btn.disabled = false; return; }
        var h = '<p class="ok">' + out.added + ' data berhasil ditambahkan.</p>';
        if (out.errs.length) h += '<p class="warn">' + out.errs.length + ' baris dilewati:</p><ul class="errs">' +
          out.errs.slice(0, 50).map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>';
        res.innerHTML = h; chosen = null; fillSelects(); page = 1; render();
      };
      reader.onerror = function () { res.innerHTML = '<p class="warn">File tidak dapat dibaca.</p>'; btn.disabled = false; };
      reader.readAsText(chosen, 'utf-8');
    });

    fillSelects();
    render();
  }
  return { init: init };
})();
