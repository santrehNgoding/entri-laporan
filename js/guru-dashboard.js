// guru-dashboard.js — dasbor guru tugas: daftar laporan sendiri, filter, pratinjau, edit, hapus, kirim.
// Aturan alur: Edit & Kirim hanya saat Draft / Perlu revisi; Hapus hanya saat Draft; Pratinjau selalu bisa.
(function () {
  'use strict';
  var Store = LaporanStore, S = AdminState, P = Store.PROFIL;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ic = function (n) { return '<svg class="ic"><use href="#i-' + n + '"/></svg>'; };
  var dlg = $('dlg');

  // ---------- identitas ----------
  $('ident').innerHTML = [['NIS', P.nis], ['Nama guru tugas (siswa)', P.nama], ['Kelas', P.kelas], ['Tahun masuk', P.masuk], ['Guru pendamping', P.pendamping], ['Lembaga pendidikan / pondok', P.tempat]]
    .map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('');

  // ---------- tombol laporan baru (butuh tahun pelajaran aktif) ----------
  var aktif = Store.tahunAktif();
  var add = $('btnNew');
  if (!aktif) { add.setAttribute('aria-disabled', 'true'); add.removeAttribute('href'); add.title = 'Belum ada tahun pelajaran aktif. Hubungi admin.'; $('noYear').hidden = false; }

  // ---------- tabel ----------
  function rows() { return Store.all().slice().sort(function (a, b) { return b.laporanKe - a.laporanKe; }); }
  function fillLaporan() {
    var el = $('fLaporan'), first = el.options[0].outerHTML, cur = el.value;
    el.innerHTML = first + rows().map(function (r) { return r.laporanKe; }).sort(function (a, b) { return a - b; }).map(function (n) { return '<option value="' + n + '">Laporan ke-' + n + '</option>'; }).join('');
    el.value = cur;
  }
  function filtered() {
    var st = $('fStatus').value, lk = $('fLaporan').value, from = $('fFrom').value, to = $('fTo').value;
    return rows().filter(function (r) {
      if (st && r.status !== st) return false;
      if (lk && String(r.laporanKe) !== lk) return false;
      if (from && (!r.dikirim || r.dikirim < from)) return false;
      if (to && (!r.dikirim || r.dikirim > to)) return false;
      return true;
    });
  }
  function counters() {
    var c = { draft: 0, menunggu: 0, revisi: 0, disetujui: 0 };
    Store.all().forEach(function (r) { c[r.status]++; });
    $('cDraft').textContent = c.draft; $('cMenunggu').textContent = c.menunggu; $('cRevisi').textContent = c.revisi; $('cSetuju').textContent = c.disetujui;
    var n = $('revNotice'); n.hidden = !c.revisi;
    if (c.revisi) n.innerHTML = '<strong>' + c.revisi + ' laporan perlu direvisi.</strong> Baca catatan pendamping pada pratinjau, perbaiki laporan, lalu kirim ulang.';
  }
  function btn(act, id, icon, label, enabled, why, extra) {
    return '<button type="button" class="icon-btn ' + (extra || '') + '" data-act="' + act + '" data-id="' + id + '" aria-label="' + label + '"' +
      (enabled ? ' title="' + label + '"' : ' aria-disabled="true" title="' + esc(why) + '"') + '>' + ic(icon) + '</button>';
  }
  function render() {
    var list = filtered();
    $('rows').innerHTML = list.length ? list.map(function (r, i) {
      var st = Store.STATUS[r.status], ed = Store.canEdit(r), dl = Store.canDelete(r);
      return '<tr><td>' + (i + 1) + '</td><td><strong>Laporan ke-' + r.laporanKe + '</strong></td><td>' + esc(r.tahun) + '</td>' +
        '<td><span class="badge ' + st.cls + '">' + st.label + '</span>' + (r.revisiKe ? '<span class="cell-sub">Dikirim ulang ' + r.revisiKe + '×</span>' : '') + '</td>' +
        '<td>' + (r.dikirim ? esc(LaporanDoc.tgl(r.dikirim)) : '—') + '</td>' +
        '<td><div class="note-cell" title="' + esc(r.catatan) + '">' + (r.catatan ? esc(r.catatan) : '—') + '</div></td>' +
        '<td><div class="actions">' +
          btn('view', r.id, 'eye', 'Pratinjau', true) +
          btn('edit', r.id, 'edit', 'Edit', ed, 'Hanya laporan Draft atau Perlu revisi yang bisa diedit') +
          btn('send', r.id, 'send', 'Kirim ke pendamping', ed, 'Hanya laporan Draft atau Perlu revisi yang bisa dikirim', 'go') +
          btn('del', r.id, 'trash', 'Hapus draft', dl, 'Hanya laporan Draft yang bisa dihapus', 'danger') +
        '</div></td></tr>';
    }).join('') : '<tr><td class="empty" colspan="7">Tidak ada laporan yang cocok dengan filter.</td></tr>';
    $('info').textContent = list.length + ' dari ' + Store.all().length + ' laporan';
    counters();
  }
  ['fStatus', 'fLaporan', 'fFrom', 'fTo'].forEach(function (id) { $(id).addEventListener('change', render); });
  $('reset').addEventListener('click', function () { ['fStatus', 'fLaporan', 'fFrom', 'fTo'].forEach(function (id) { $(id).value = ''; }); render(); });

  // ---------- aksi ----------
  LaporanUI.init(dlg, {
    onFix: function (r) { location.href = 'guru-laporan-form.html?id=' + r.id; },
    onSubmitted: function (r) { fillLaporan(); render(); S.toast('Laporan ke-' + r.laporanKe + ' dikirim ke pendamping.'); },
    onDeleted: function (r) { fillLaporan(); render(); S.toast('Draft laporan ke-' + r.laporanKe + ' dihapus.'); }
  });
  $('rows').addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    if (b.getAttribute('aria-disabled') === 'true') return;
    var r = Store.get(parseInt(b.dataset.id, 10)); if (!r) return;
    if (b.dataset.act === 'view') LaporanUI.preview(r);
    if (b.dataset.act === 'edit') location.href = 'guru-laporan-form.html?id=' + r.id;
    if (b.dataset.act === 'send') LaporanUI.submit(r);
    if (b.dataset.act === 'del') LaporanUI.confirmDelete(r);
  });

  fillLaporan(); render();
})();
