// guru-laporan-form.js — form laporan guru tugas (9 bagian sesuai Form_Entri_Laporan.docx).
// Buka dengan ?baru=1 untuk laporan baru, atau ?id=N untuk mengedit. Hanya status Draft / Perlu revisi yang bisa diedit.
(function () {
  'use strict';
  var Store = LaporanStore, S = AdminState, M = Store.MASTER, P = Store.PROFIL;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ic = function (n) { return '<svg class="ic"><use href="#i-' + n + '"/></svg>'; };
  var qs = new URLSearchParams(location.search), wantId = parseInt(qs.get('id'), 10) || 0;
  var body = $('formBody'), bar = $('actionBar'), dlg = $('dlg'), r = null, dirty = false;
  var MAX_FOTO = 6;

  // ---------- memuat laporan ----------
  function block(msg) {
    body.innerHTML = '<section class="card"><div class="notice" style="margin:0">' + msg + '</div><p style="margin-top:14px"><a class="btn-ghost" style="text-decoration:none" href="guru-dashboard.html">Kembali ke dasbor</a></p></section>';
    bar.hidden = true;
  }
  if (wantId) r = Store.get(wantId);
  else if (Store.tahunAktif()) r = Store.blank();

  if (wantId && !r) { block('Laporan tidak ditemukan.'); r = null; }
  else if (!wantId && !r) { block('Belum ada tahun pelajaran yang aktif, sehingga laporan baru belum bisa dibuat. Hubungi admin.'); }
  else if (r && !Store.canEdit(r)) { block('Laporan ke-' + r.laporanKe + ' berstatus <strong>' + esc(Store.STATUS[r.status].label) + '</strong> dan tidak dapat diedit. Laporan hanya bisa diubah saat berstatus Draft atau Perlu revisi.'); r = null; }
  if (!r) return;

  // ---------- akses data berdasarkan path ----------
  function g(path) { return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, r.data); }
  function put(path, val) { var k = path.split('.'), o = r.data; for (var i = 0; i < k.length - 1; i++) o = o[k[i]]; o[k[k.length - 1]] = val; }
  function mark() { dirty = true; }

  // ---------- potongan HTML ----------
  function fText(path, label, o) {
    o = o || {}; var id = 'f_' + path.replace(/\./g, '_');
    return '<div class="field"><label for="' + id + '">' + label + '</label><input type="text" id="' + id + '" data-p="' + path + '" value="' + esc(g(path)) + '" maxlength="' + (o.max || 150) + '" autocomplete="off"></div>';
  }
  function fArea(path, label, o) {
    o = o || {}; var id = 'f_' + path.replace(/\./g, '_');
    return '<div class="field"><label for="' + id + '">' + label + '</label><textarea id="' + id + '" data-p="' + path + '" maxlength="' + (o.max || 1500) + '" rows="' + (o.rows || 3) + '">' + esc(g(path)) + '</textarea></div>';
  }
  function fHari(path, label) {
    var id = 'f_' + path.replace(/\./g, '_'), v = String(g(path) || '');
    return '<div class="field"><label for="' + id + '">' + label + '</label><select id="' + id + '" data-p="' + path + '"><option value="">Pilih jumlah hari…</option>' +
      [1, 2, 3, 4, 5, 6, 7].map(function (n) { return '<option value="' + n + '"' + (v === String(n) ? ' selected' : '') + '>' + n + ' hari</option>'; }).join('') + '</select></div>';
  }
  function pill(attrs, checked, text, sm) {
    return '<label class="check-pill' + (sm ? ' sm' : '') + '"><input type="checkbox" ' + attrs + (checked ? ' checked' : '') + '>' + esc(text) + '</label>';
  }
  function mapelPicker(path) {
    var sel = g(path) || [];
    return '<div class="field"><label>Mata pelajaran <span class="opt">(boleh lebih dari satu)</span></label>' +
      '<input type="text" class="mini-search" data-filter placeholder="Cari mata pelajaran…" aria-label="Cari mata pelajaran" autocomplete="off">' +
      '<div class="mapel-grid">' + M.mapel.map(function (m) { return pill('data-p="' + path + '" data-v="' + esc(m.kode) + '"', sel.indexOf(m.kode) > -1, m.nama, true); }).join('') + '</div></div>';
  }
  function secCard(key, no, title, inner) {
    var on = g(key + '.aktif');
    return '<section class="card form-sec"><div class="sec-head"><h3>' + no + '. ' + title + '</h3><div class="sw"><span>Ada kegiatan</span>' +
      '<button type="button" class="switch" role="switch" aria-checked="' + !!on + '" data-tog="sec:' + key + '" aria-label="Ada kegiatan ' + esc(title) + '"><span></span></button></div></div>' +
      (on ? '<div class="sec-body">' + inner + '</div>' : '<p class="sec-off">Tidak ada kegiatan pada bagian ini.</p>') + '</section>';
  }
  var hint = function (t) { return '<p class="hint" style="margin:0 0 10px">' + t + '</p>'; };

  function sec1() {
    var d = g('formal.jenjang');
    var inner = hint('Pilih jenjang pendidikan yang Anda ajar (boleh lebih dari satu), lalu pilih mata pelajaran untuk tiap jenjang.') +
      '<div class="checks">' + M.jenjang.map(function (j) { return pill('data-tog="jenjang:' + esc(j.kode) + '"', d.some(function (x) { return x.kode === j.kode; }), j.nama); }).join('') + '</div>';
    d.forEach(function (j, i) {
      var p = 'formal.jenjang.' + i;
      inner += '<div class="sub-block"><h4>' + esc(M.jenjang.filter(function (x) { return x.kode === j.kode; })[0].nama) + '</h4>' + mapelPicker(p + '.mapel') +
        fArea(p + '.kendala', 'Kendala yang dihadapi') + fArea(p + '.solusi', 'Solusi') + '</div>';
    });
    return secCard('formal', 1, 'Lembaga Formal', inner);
  }
  function sec2() {
    var d = g('diniyah.kelas');
    var inner = hint('Pilih kelas yang Anda ajar (boleh lebih dari satu). Mata pelajaran dipilih untuk tiap kelas.') +
      '<div class="checks">' + M.kelasDiniyah.map(function (k) { return pill('data-tog="kelas:' + esc(k) + '"', d.some(function (x) { return x.nama === k; }), k); }).join('') + '</div>';
    d.forEach(function (k, i) { inner += '<div class="sub-block"><h4>Kelas: ' + esc(k.nama) + '</h4>' + mapelPicker('diniyah.kelas.' + i + '.mapel') + '</div>'; });
    inner += '<div style="margin-top:14px">' + fHari('diniyah.hari', 'Jumlah hari mengajar dalam 1 pekan') + fArea('diniyah.jadwal', 'Jadwal kegiatan mengajar') + fArea('diniyah.kendala', 'Kendala yang dihadapi') + fArea('diniyah.solusi', 'Solusi') + '</div>';
    return secCard('diniyah', 2, 'Madrasah Diniyah', inner);
  }
  function sec3() {
    var sel = g('kitab.peserta');
    var inner = '<div class="field"><label>Status peserta <span class="opt">(boleh lebih dari satu)</span></label><div class="checks">' +
      M.peserta.map(function (p) { return pill('data-p="kitab.peserta" data-v="' + esc(p) + '"', sel.indexOf(p) > -1, p); }).join('') + '</div></div>' +
      fText('kitab.materi', 'Materi / kitab yang diajarkan') + fHari('kitab.hari', 'Jumlah hari mengajar dalam 1 pekan') +
      fArea('kitab.jadwal', 'Jadwal kegiatan mengajar') + fArea('kitab.kendala', 'Kendala yang dihadapi') + fArea('kitab.solusi', 'Solusi');
    return secCard('kitab', 3, 'Pengajian Kitab', inner);
  }
  function sec4() {
    return secCard('tpq', 4, 'TPQ', fHari('tpq.hari', 'Jumlah hari mengajar dalam 1 pekan') + fArea('tpq.jadwal', 'Jadwal kegiatan mengajar') + fArea('tpq.kendala', 'Kendala yang dihadapi') + fArea('tpq.solusi', 'Solusi'));
  }
  function sec5() {
    var inner = hint('Centang kegiatan yang Anda lakukan, lalu uraikan kegiatan dan pesertanya.');
    M.tambahan.forEach(function (x) {
      var on = g('tambahan.' + x.key + '.aktif');
      inner += '<div class="sub-block" style="padding-bottom:' + (on ? '4px' : '12px') + '">' +
        pill('data-tog="tambahan:' + x.key + '"', on, x.nama) +
        (on ? '<div style="margin-top:12px">' + fArea('tambahan.' + x.key + '.uraian', 'Uraian kegiatan') + fArea('tambahan.' + x.key + '.peserta', 'Peserta kegiatan', { rows: 2 }) + '</div>' : '') + '</div>';
    });
    return '<section class="card form-sec"><div class="sec-head"><h3>5. Kegiatan Tambahan</h3></div><div class="sec-body">' + inner + '</div></section>';
  }
  function simple(no, title, path, h) {
    return '<section class="card form-sec"><div class="sec-head"><h3>' + no + '. ' + title + '</h3></div><div class="sec-body">' + hint(h) + fArea(path, 'Uraian', { rows: 5, max: 3000 }) + '</div></section>';
  }
  function sec8() {
    var rows = g('izin'), inner = hint('Isi bila Anda pulang atau keluar dari lokasi penempatan. Boleh lebih dari satu kali; kosongkan bila tidak ada.');
    rows.forEach(function (z, i) {
      inner += '<div class="izin-row"><input type="date" data-p="izin.' + i + '.tanggal" value="' + esc(z.tanggal) + '" aria-label="Tanggal izin ke-' + (i + 1) + '">' +
        '<input type="text" data-p="izin.' + i + '.kepentingan" value="' + esc(z.kepentingan) + '" placeholder="Kepentingan" maxlength="200" aria-label="Kepentingan izin ke-' + (i + 1) + '" autocomplete="off">' +
        '<button type="button" class="icon-btn danger" data-act="izinDel" data-i="' + i + '" aria-label="Hapus izin ke-' + (i + 1) + '">' + ic('trash') + '</button></div>';
    });
    inner += '<button type="button" class="btn-ghost" data-act="izinAdd">' + ic('plus') + 'Tambah izin</button>';
    return '<section class="card form-sec"><div class="sec-head"><h3>8. Perizinan</h3></div><div class="sec-body">' + inner + '</div></section>';
  }
  function sec9() {
    var f = g('foto');
    var inner = hint('Unggah foto kegiatan (maksimal ' + MAX_FOTO + ' foto, JPG/PNG/WebP, maksimal 5 MB per foto). Foto otomatis dikecilkan.') +
      '<label class="btn-ghost label-btn" for="foto">' + ic('upload') + 'Tambah foto</label><input type="file" id="foto" class="sr-only" accept="image/jpeg,image/png,image/webp" multiple>' +
      '<div class="alert" id="fotoErr" role="alert" style="margin-top:12px"></div>';
    if (f.length) inner += '<div class="thumbs">' + f.map(function (src, i) {
      return '<div class="thumb"><img src="' + src + '" alt="Dokumentasi ' + (i + 1) + '"><button type="button" class="icon-btn danger" data-act="fotoDel" data-i="' + i + '" aria-label="Hapus foto ' + (i + 1) + '">' + ic('trash') + '</button></div>';
    }).join('') + '</div>';
    return '<section class="card form-sec"><div class="sec-head"><h3>9. Dokumentasi Foto</h3></div><div class="sec-body">' + inner + '</div></section>';
  }
  function ident() {
    return '<section class="card form-sec"><div class="sec-head"><h3>Identitas Guru Tugas</h3><span class="badge ' + Store.STATUS[r.status].cls + '">' + Store.STATUS[r.status].label + '</span></div>' +
      '<dl class="ident"><div><dt>NIS</dt><dd>' + esc(P.nis) + '</dd></div><div><dt>Nama guru tugas (siswa)</dt><dd>' + esc(P.nama) + '</dd></div><div><dt>Tahun masuk</dt><dd>' + esc(P.masuk) + '</dd></div>' +
      '<div><dt>Guru pendamping</dt><dd>' + esc(P.pendamping) + '</dd></div><div><dt>Lembaga pendidikan / pondok</dt><dd>' + esc(P.tempat) + '</dd></div>' +
      '<div><dt>Laporan ke</dt><dd>' + esc(r.laporanKe) + ' · ' + esc(r.tahun) + '</dd></div></dl></section>' +
      (r.status === 'revisi' && r.catatan ? '<div class="notice"><strong>Catatan pendamping:</strong> ' + esc(r.catatan) + '</div>' : '');
  }
  function render() {
    body.innerHTML = ident() + sec1() + sec2() + sec3() + sec4() + sec5() +
      simple(6, 'Hubungan Sosial', 'sosial', 'Uraikan hubungan Anda dengan pengasuh, pengurus, dan masyarakat sekitar.') +
      simple(7, 'Deskripsi Lokasi Penempatan', 'lokasi', 'Gambarkan kondisi lokasi penempatan (akses, fasilitas, lingkungan).') + sec8() + sec9();
  }

  // ---------- peristiwa ----------
  function toggleIn(arr, v, on) { var i = arr.indexOf(v); if (on && i < 0) arr.push(v); if (!on && i > -1) arr.splice(i, 1); }
  body.addEventListener('input', function (e) {
    var t = e.target;
    if (t.hasAttribute('data-filter')) {   // cari mata pelajaran (tidak mengubah data)
      var q = t.value.trim().toLowerCase();
      [].forEach.call(t.parentNode.querySelectorAll('.check-pill'), function (l) { l.style.display = !q || l.textContent.toLowerCase().indexOf(q) > -1 ? '' : 'none'; });
      return;
    }
    if (t.dataset.p && t.type !== 'checkbox') { put(t.dataset.p, t.value); mark(); }
  });
  body.addEventListener('change', function (e) {
    var t = e.target;
    if (t.id === 'foto') { addFotos(t); return; }
    if (t.dataset.p && t.type === 'checkbox') { toggleIn(g(t.dataset.p), t.dataset.v, t.checked); mark(); return; }
    if (t.dataset.p) { put(t.dataset.p, t.value); mark(); return; }
    if (t.dataset.tog) tog(t.dataset.tog);
  });
  body.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-tog]'); if (b) { tog(b.dataset.tog); return; }
    var a = e.target.closest('[data-act]'); if (!a) return;
    var i = parseInt(a.dataset.i, 10);
    if (a.dataset.act === 'izinAdd') r.data.izin.push({ tanggal: '', kepentingan: '' });
    if (a.dataset.act === 'izinDel') r.data.izin.splice(i, 1);
    if (a.dataset.act === 'fotoDel') r.data.foto.splice(i, 1);
    mark(); render();
  });
  function tog(spec) {
    var k = spec.indexOf(':'), type = spec.slice(0, k), v = spec.slice(k + 1), d = r.data;
    if (type === 'sec') d[v].aktif = !d[v].aktif;
    if (type === 'jenjang') { var j = d.formal.jenjang, ix = j.map(function (x) { return x.kode; }).indexOf(v); if (ix > -1) j.splice(ix, 1); else j.push({ kode: v, mapel: [], kendala: '', solusi: '' }); }
    if (type === 'kelas') { var kl = d.diniyah.kelas, iy = kl.map(function (x) { return x.nama; }).indexOf(v); if (iy > -1) kl.splice(iy, 1); else kl.push({ nama: v, mapel: [] }); }
    if (type === 'tambahan') d.tambahan[v].aktif = !d.tambahan[v].aktif;
    mark(); render();
  }

  // ---------- foto ----------
  function shrink(file, cb) {
    if (['image/jpeg', 'image/png', 'image/webp'].indexOf(file.type) < 0) return cb('"' + file.name + '": format harus JPG, PNG, atau WebP.');
    if (file.size > 5 * 1024 * 1024) return cb('"' + file.name + '": ukuran melebihi 5 MB.');
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      var k = Math.min(1, 960 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); cb(null, c.toDataURL('image/jpeg', 0.65));      // olah ulang menjadi JPEG: aman & ringan
    };
    img.onerror = function () { URL.revokeObjectURL(url); cb('"' + file.name + '": file tidak dapat dibaca.'); };
    img.src = url;
  }
  function addFotos(input) {
    var files = [].slice.call(input.files), errs = [], left = MAX_FOTO - r.data.foto.length;
    if (!files.length) return;
    if (files.length > left) { errs.push('Maksimal ' + MAX_FOTO + ' foto; hanya ' + Math.max(left, 0) + ' foto lagi yang bisa ditambahkan.'); files = files.slice(0, Math.max(left, 0)); }
    var pending = files.length;
    var finish = function () { mark(); render(); if (errs.length) { var b = $('fotoErr'); b.innerHTML = errs.map(esc).join('<br>'); b.classList.add('show'); } };
    if (!pending) { finish(); return; }
    files.forEach(function (f) { shrink(f, function (err, data) { if (err) errs.push(err); else r.data.foto.push(data); if (--pending === 0) finish(); }); });
  }

  // ---------- simpan, pratinjau, kirim ----------
  function save(quiet) {
    var ok = Store.save(r);
    if (ok) {
      dirty = false;
      if (!wantId) { wantId = r.id; try { history.replaceState(null, '', 'guru-laporan-form.html?id=' + r.id); } catch (e) { /* abaikan */ } }
      if (!quiet) S.toast('Draft tersimpan.');
    } else S.toast('Gagal menyimpan: penyimpanan browser penuh. Kurangi jumlah foto.');
    return ok;
  }
  LaporanUI.init(dlg, {
    onFix: function () { /* tutup dialog; pengguna melengkapi form */ },
    onSubmitted: function () { dirty = false; S.toast('Laporan dikirim ke pendamping.'); setTimeout(function () { location.href = 'guru-dashboard.html'; }, 900); }
  });
  $('btnSave').addEventListener('click', function () { save(false); });
  $('btnPreview').addEventListener('click', function () { LaporanUI.preview(r); });
  $('btnSubmit').addEventListener('click', function () { if (save(true)) LaporanUI.submit(r); });
  window.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

  render();
})();
