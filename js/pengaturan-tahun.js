// pengaturan-tahun.js — kelola tahun pelajaran: tambah, aktifkan, nonaktifkan (hanya satu yang aktif).
// Prototipe: disimpan di localStorage. Di Laravel: tabel tahun_pelajaran + kolom is_active, validasi ulang di server.
(function () {
  'use strict';
  var S = AdminState, $ = function (id) { return document.getElementById(id); };
  var ic = function (n) { return '<svg class="ic"><use href="#i-' + n + '"/></svg>'; };
  var esc = function (v) { return String(v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var FORMAT = /^(\d{4})\/(\d{4})$/;

  var list = S.get('tahunList', ['2024/2025', '2025/2026', '2026/2027', '2027/2028']);
  if (!Array.isArray(list)) list = [];
  list = list.filter(function (y) { return typeof y === 'string' && FORMAT.test(y); });
  var active = S.get('tahunAktif', '2026/2027');
  if (list.indexOf(active) < 0) active = '';
  var dlg = $('dlg');

  function save() { S.set('tahunList', list); S.set('tahunAktif', active); S.applyTahun(); }

  function render() {
    var sorted = list.slice().sort().reverse();
    $('rows').innerHTML = sorted.length ? sorted.map(function (y, i) {
      var on = y === active;
      return '<tr><td>' + (i + 1) + '</td><td><strong>' + esc(y) + '</strong></td>' +
        '<td><span class="badge ' + (on ? 'badge-disetujui' : 'badge-draft') + '">' + (on ? 'Aktif' : 'Nonaktif') + '</span></td>' +
        '<td><button type="button" class="switch" role="switch" aria-checked="' + on + '" data-y="' + esc(y) + '" ' +
        'aria-label="' + (on ? 'Nonaktifkan' : 'Aktifkan') + ' tahun pelajaran ' + esc(y) + '" title="' + (on ? 'Nonaktifkan' : 'Aktifkan') + '"><span></span></button></td></tr>';
    }).join('') : '<tr><td class="empty" colspan="4">Belum ada tahun pelajaran. Tambahkan yang pertama.</td></tr>';
    $('notice').hidden = !!active || !list.length;
  }

  $('rows').addEventListener('click', function (e) {
    var b = e.target.closest('.switch'); if (!b) return;
    var y = b.dataset.y;
    if (y === active) { confirmOff(y); return; }
    active = y; save(); render();
    S.toast('Tahun pelajaran ' + y + ' diaktifkan.' );
  });

  function confirmOff(y) {
    dlg.innerHTML =
      '<div class="dlg-head"><h3 id="dlgTitle">Nonaktifkan tahun pelajaran?</h3><button type="button" class="icon-btn" id="dlgX" aria-label="Tutup">' + ic('close') + '</button></div>' +
      '<div class="dlg-body"><p>Tahun pelajaran <strong>' + esc(y) + '</strong> sedang aktif. Jika dinonaktifkan, dasbor tidak punya tahun acuan sampai ada tahun lain yang diaktifkan.</p></div>' +
      '<div class="dlg-foot"><button type="button" class="btn-ghost" id="dlgClose">Batal</button><button type="button" class="btn btn-fit btn-danger" id="doOff" data-y="' + esc(y) + '">Nonaktifkan</button></div>';
    dlg.showModal();
  }

  $('btnAdd').addEventListener('click', function () {
    dlg.innerHTML =
      '<form id="entryForm" novalidate>' +
      '<div class="dlg-head"><h3 id="dlgTitle">Tambah tahun pelajaran</h3><button type="button" class="icon-btn" id="dlgX" aria-label="Tutup">' + ic('close') + '</button></div>' +
      '<div class="dlg-body"><div class="field"><label for="f_tahun">Tahun pelajaran</label>' +
      '<input type="text" id="f_tahun" name="tahun" placeholder="2026/2027" maxlength="9" inputmode="numeric" autocomplete="off" required>' +
      '<p class="hint">Tulis dengan format 2026/2027. Tahun kedua harus satu tahun setelah tahun pertama. Tahun yang baru ditambahkan berstatus nonaktif.</p></div>' +
      '<div class="alert" id="formErr" role="alert"></div></div>' +
      '<div class="dlg-foot"><button type="button" class="btn-ghost" id="dlgClose">Batal</button><button type="submit" class="btn btn-fit">Simpan</button></div></form>';
    dlg.showModal(); $('f_tahun').focus();
  });

  dlg.addEventListener('submit', function (e) {
    if (e.target.id !== 'entryForm') return;
    e.preventDefault();
    var v = (e.target.elements.tahun.value || '').trim(), m = FORMAT.exec(v), msg = '';
    if (!m) msg = 'Format harus seperti 2026/2027.';
    else if (+m[2] !== +m[1] + 1) msg = 'Tahun kedua harus ' + (+m[1] + 1) + ' (contoh: ' + m[1] + '/' + (+m[1] + 1) + ').';
    else if (+m[1] < 2000 || +m[1] > 2100) msg = 'Tahun pertama harus antara 2000 dan 2100.';
    else if (list.indexOf(v) > -1) msg = 'Tahun pelajaran ' + v + ' sudah ada.';
    var box = $('formErr');
    if (msg) { box.textContent = msg; box.classList.add('show'); return; }
    list.push(v); save(); render(); dlg.close();
    S.toast('Tahun pelajaran ' + v + ' ditambahkan (nonaktif).');
  });

  dlg.addEventListener('click', function (e) {
    if (e.target === dlg || e.target.closest('#dlgX') || e.target.closest('#dlgClose')) { dlg.close(); return; }
    var off = e.target.closest('#doOff');
    if (off) { active = ''; save(); render(); dlg.close(); S.toast('Tahun pelajaran ' + off.dataset.y + ' dinonaktifkan.'); }
  });

  render();
})();
