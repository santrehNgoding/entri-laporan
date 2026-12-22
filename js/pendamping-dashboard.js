// pendamping-dashboard.js — daftar laporan guru tugas yang dikirim ke pendamping: filter, periksa, setujui / minta revisi.
// Alur: Draft → Menunggu verifikasi → (Perlu revisi → guru tugas perbaiki & kirim ulang) → Disetujui → masuk ke admin.
// Di Laravel: rows = laporan dari guru tugas yang didampingi pendamping yang sedang masuk; perubahan status diproses server.
(function () {
  'use strict';
  var S = AdminState, $ = function (id) { return document.getElementById(id); };
  var ic = function (n) { return '<svg class="ic"><use href="#i-' + n + '"/></svg>'; };
  var esc = function (v) { return String(v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var STATUS = {
    menunggu:  { label: 'Menunggu verifikasi', cls: 'badge-menunggu' },
    revisi:    { label: 'Perlu revisi',        cls: 'badge-revisi' },
    disetujui: { label: 'Disetujui',           cls: 'badge-disetujui' }
  };
  var tgl = function (iso) { return new Date(iso + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }); };

  // ---------- data contoh ----------
  var SISWA = [
    ['2301001', 'Ahmad Rizqi', 'XII IPA 1', '2023'], ['2301005', 'Abdul Karim', 'XII IPS 1', '2023'],
    ['2401003', 'Moh. Ilham Maulana', 'XI IPA 2', '2024'], ['2401006', 'Dewi Masyitoh', 'XI IPA 1', '2024'],
    ['2501001', 'Rifqi Anwar', 'X IPA 1', '2025'], ['2501003', 'Mahfudz Ridwan', 'X Agama', '2025'],
    ['2301004', 'Nur Aini Fitriyah', 'XII IPA 2', '2023']
  ];
  var LAP = [   // [indeks siswa, laporan ke, status, tanggal kirim, catatan]
    [0, 1, 'disetujui', '2026-09-12', 'Laporan sudah lengkap dan rapi.'], [0, 2, 'disetujui', '2026-10-20', ''], [0, 3, 'menunggu', '2026-12-14', ''],
    [1, 1, 'disetujui', '2026-09-14', ''], [1, 2, 'revisi', '2026-10-22', 'Bagian hubungan sosial belum diisi dan lokasi kegiatan belum lengkap. Mohon dilengkapi lalu kirim ulang.'],
    [2, 1, 'disetujui', '2026-09-13', ''], [2, 2, 'menunggu', '2026-10-21', ''],
    [3, 1, 'menunggu', '2026-12-10', ''], [4, 1, 'menunggu', '2026-12-15', ''],
    [5, 1, 'revisi', '2026-12-08', 'Jam kegiatan pengajian kitab belum sesuai dengan jadwal. Mohon diperiksa kembali.'],
    [6, 1, 'disetujui', '2026-09-15', ''], [6, 2, 'menunggu', '2026-10-23', '']
  ];
  var rows = LAP.map(function (l, i) {
    var s = SISWA[l[0]], slug = s[1].replace(/[^A-Za-z]+/g, '-').replace(/^-|-$/g, '');
    return { id: i + 1, nis: s[0], nama: s[1], kelas: s[2], masuk: s[3], laporan: String(l[1]), status: l[2], tgl: l[3], catatan: l[4],
             file: 'Laporan-' + l[1] + '_' + s[0] + '_' + slug + '.pdf' };
  }).sort(function (a, b) { return a.tgl < b.tgl ? 1 : a.tgl > b.tgl ? -1 : 0; });

  // ---------- filter, tampilan ----------
  var page = 1, size = 10, cur = null, dlg = $('dlg');
  var cmp = function (a, b) { return String(a).localeCompare(String(b), 'id', { numeric: true }); };
  function fillSelect(id, key, labelFn, desc) {
    var el = $(id), first = el.options[0].outerHTML;
    var v = rows.map(function (r) { return r[key]; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort(cmp);
    if (desc) v.reverse();
    el.innerHTML = first + v.map(function (x) { return '<option value="' + esc(x) + '">' + esc(labelFn ? labelFn(x) : x) + '</option>'; }).join('');
  }
  fillSelect('fMasuk', 'masuk', null, true);
  fillSelect('fLaporan', 'laporan', function (x) { return 'Laporan ke-' + x; });

  function filtered() {
    var n = $('fNis').value.trim(), m = $('fNama').value.trim().toLowerCase(), t = $('fMasuk').value, st = $('fStatus').value, l = $('fLaporan').value;
    return rows.filter(function (r) {
      return (!n || r.nis.indexOf(n) > -1) && (!m || r.nama.toLowerCase().indexOf(m) > -1) &&
             (!t || r.masuk === t) && (!st || r.status === st) && (!l || r.laporan === l);
    });
  }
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
  function counters() {
    var c = { menunggu: 0, revisi: 0, disetujui: 0 };
    rows.forEach(function (r) { c[r.status]++; });
    $('cMenunggu').textContent = c.menunggu; $('cRevisi').textContent = c.revisi; $('cSetuju').textContent = c.disetujui; $('cTotal').textContent = rows.length;
  }
  function render() {
    var list = filtered(), pages = Math.max(1, Math.ceil(list.length / size));
    if (page > pages) page = pages;
    var start = (page - 1) * size, slice = list.slice(start, start + size);
    $('rows').innerHTML = slice.length ? slice.map(function (r, i) {
      var st = STATUS[r.status], act = r.status === 'menunggu';
      return '<tr><td>' + (start + i + 1) + '</td><td>' + esc(r.nis) + '</td><td><strong>' + esc(r.nama) + '</strong></td><td>' + esc(r.kelas) + '</td><td>' + esc(r.masuk) + '</td>' +
        '<td>Ke-' + esc(r.laporan) + '</td><td><span class="badge ' + st.cls + '">' + st.label + '</span></td>' +
        '<td><div class="file-cell">' + ic('file') + '<span class="name" title="' + esc(r.file) + '">' + esc(r.file) + '</span>' +
          // Laravel: href="{{ route('pendamping.laporan.unduh', $laporan) }}"
          '<a class="icon-btn" href="#" data-act="dl" data-id="' + r.id + '" aria-label="Unduh ' + esc(r.file) + '" title="Unduh">' + ic('download') + '</a></div></td>' +
        '<td><button type="button" class="btn-ghost' + (act ? '' : '') + '" data-act="open" data-id="' + r.id + '">' + (act ? 'Periksa' : 'Lihat') + '</button></td></tr>';
    }).join('') : '<tr><td class="empty" colspan="9">Tidak ada laporan yang cocok dengan pencarian.</td></tr>';
    $('info').textContent = list.length ? '· ' + (start + 1) + '–' + (start + slice.length) + ' dari ' + list.length : '· 0 data';
    $('pages').innerHTML = pageButtons(pages);
    counters();
  }
  ['fNis', 'fNama'].forEach(function (id) { $(id).addEventListener('input', function () { page = 1; render(); }); });
  ['fMasuk', 'fStatus', 'fLaporan'].forEach(function (id) { $(id).addEventListener('change', function () { page = 1; render(); }); });
  $('size').addEventListener('change', function () { size = parseInt(this.value, 10); page = 1; render(); });
  $('reset').addEventListener('click', function () { ['fNis', 'fNama', 'fMasuk', 'fStatus', 'fLaporan'].forEach(function (id) { $(id).value = ''; }); page = 1; render(); });
  $('pages').addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (!b || b.disabled) return; page = parseInt(b.dataset.p, 10); render(); });

  // ---------- periksa laporan ----------
  function find(id) { return rows.filter(function (r) { return r.id === id; })[0]; }
  function openReview(r) {
    cur = r;
    var act = r.status === 'menunggu', st = STATUS[r.status];
    var note = { menunggu: '', revisi: 'Laporan sudah dikembalikan. Menunggu guru tugas memperbaiki dan mengirim ulang.', disetujui: 'Laporan sudah disetujui dan diteruskan ke admin.' }[r.status];
    dlg.innerHTML =
      '<div class="dlg-head"><h3 id="dlgTitle">' + (act ? 'Periksa' : 'Lihat') + ' laporan ke-' + esc(r.laporan) + '</h3><button type="button" class="icon-btn" id="dlgX" aria-label="Tutup">' + ic('close') + '</button></div>' +
      '<div class="dlg-body"><dl class="info">' +
        '<div><dt>Guru tugas</dt><dd>' + esc(r.nama) + '</dd></div><div><dt>NIS</dt><dd>' + esc(r.nis) + '</dd></div>' +
        '<div><dt>Kelas</dt><dd>' + esc(r.kelas) + '</dd></div><div><dt>Tahun masuk</dt><dd>' + esc(r.masuk) + '</dd></div>' +
        '<div><dt>Dikirim</dt><dd>' + tgl(r.tgl) + '</dd></div><div><dt>Status</dt><dd><span class="badge ' + st.cls + '">' + st.label + '</span></dd></div></dl>' +
        '<div class="paper">Pratinjau dokumen laporan (PDF, kertas legal) akan tampil di sini.</div>' +
        '<div class="dl-row"><span>' + esc(r.file) + '</span><a class="btn-ghost" href="#" data-act="dl" data-id="' + r.id + '">' + ic('download') + 'Unduh PDF</a></div>' +
        (note ? '<p class="hint" style="margin:0">' + note + '</p>' : '') +
        '<div class="field" style="margin:0"><label for="catatan">Catatan untuk guru tugas' + (act ? ' <span class="opt">(wajib bila meminta revisi)</span>' : '') + '</label>' +
        '<textarea id="catatan" maxlength="1000"' + (act ? '' : ' readonly') + '>' + esc(r.catatan) + '</textarea></div>' +
        '<div class="alert" id="formErr" role="alert"></div></div>' +
      '<div class="dlg-foot"><button type="button" class="btn-ghost" id="dlgClose">' + (act ? 'Batal' : 'Tutup') + '</button>' +
        (act ? '<button type="button" class="btn-ghost btn-line" id="doRevisi">Minta revisi</button><button type="button" class="btn btn-fit" id="doSetuju">' + ic('usercheck') + 'Setujui laporan</button>' : '') + '</div>';
    dlg.showModal();
    if (act) $('catatan').focus();
  }
  $('rows').addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    e.preventDefault();
    var r = find(parseInt(b.dataset.id, 10)); if (!r) return;
    if (b.dataset.act === 'open') openReview(r);   // 'dl': di Laravel biarkan href menuju route unduhan
  });
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg || e.target.closest('#dlgX') || e.target.closest('#dlgClose')) { dlg.close(); return; }
    if (e.target.closest('[data-act=dl]')) { e.preventDefault(); return; }
    var ok = e.target.closest('#doSetuju'), rev = e.target.closest('#doRevisi');
    if (!cur || (!ok && !rev) || cur.status !== 'menunggu') return;
    var note = $('catatan').value.trim(), box = $('formErr');
    if (rev && note.length < 5) {
      box.textContent = 'Tuliskan catatan revisi (minimal 5 karakter) agar guru tugas tahu bagian yang perlu diperbaiki.'; box.classList.add('show'); return;
    }
    cur.status = ok ? 'disetujui' : 'revisi'; cur.catatan = note;
    var nama = cur.nama, n = cur.laporan; cur = null;
    dlg.close(); render();
    S.toast(ok ? 'Laporan ke-' + n + ' ' + nama + ' disetujui dan diteruskan ke admin.' : 'Laporan ke-' + n + ' ' + nama + ' dikembalikan untuk direvisi.');
  });

  render();
})();
