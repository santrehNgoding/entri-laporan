// report-table.js — tabel guru tugas: filter, halaman, pratinjau, unduh.
// Di Laravel: ROWS diisi dari controller (const ROWS = @json($guruTugas);) atau diganti pemanggilan server-side.
(function () {
  var ROWS = [
    { nis: '2301001', nama: 'Ahmad Zainuddin',     kelas: 'XII IPA 1',  masuk: 2023, tempat: 'PP. Al-Hidayah',        pendamping: 'Ust. Ahmad Fauzi',     laporan: 3, status: 'disetujui' },
    { nis: '2301002', nama: 'Siti Nurhaliza',      kelas: 'XII IPS 2',  masuk: 2023, tempat: 'MI Miftahul Ulum',      pendamping: 'Ustzh. Nur Hidayati',  laporan: 3, status: 'menunggu' },
    { nis: '2301003', nama: 'Muhammad Rizqi',      kelas: 'XII Agama',  masuk: 2023, tempat: 'TPQ Al-Ikhlas',         pendamping: 'Ust. Hasan Basri',     laporan: 3, status: 'belum' },
    { nis: '2301004', nama: 'Nur Aini Fitriyah',   kelas: 'XII IPA 2',  masuk: 2023, tempat: 'MTs Darul Falah',       pendamping: 'Ustzh. Siti Aminah',   laporan: 2, status: 'disetujui' },
    { nis: '2301005', nama: 'Abdul Karim',         kelas: 'XII IPS 1',  masuk: 2023, tempat: 'PP. Raudlatul Ulum',    pendamping: 'Ust. Ahmad Fauzi',     laporan: 3, status: 'revisi' },
    { nis: '2301006', nama: 'Laila Mufidah',       kelas: 'XII Agama',  masuk: 2023, tempat: 'MI Miftahul Ulum',      pendamping: 'Ustzh. Nur Hidayati',  laporan: 3, status: 'disetujui' },
    { nis: '2401001', nama: 'Fahmi Alfarizi',      kelas: 'XI IPA 1',   masuk: 2024, tempat: 'PP. Al-Hidayah',        pendamping: 'Ust. Hasan Basri',     laporan: 2, status: 'menunggu' },
    { nis: '2401002', nama: 'Khoirun Nisa',        kelas: 'XI IPS 1',   masuk: 2024, tempat: 'TPQ Al-Ikhlas',         pendamping: 'Ustzh. Siti Aminah',   laporan: 3, status: 'belum' },
    { nis: '2401003', nama: 'Moh. Ilham Maulana',  kelas: 'XI IPA 2',   masuk: 2024, tempat: 'MTs Darul Falah',       pendamping: 'Ust. Ahmad Fauzi',     laporan: 3, status: 'disetujui' },
    { nis: '2401004', nama: 'Zahrotul Jannah',     kelas: 'XI Agama',   masuk: 2024, tempat: 'PP. Raudlatul Ulum',    pendamping: 'Ustzh. Nur Hidayati',  laporan: 2, status: 'revisi' },
    { nis: '2401005', nama: 'Yusuf Hidayatullah',  kelas: 'XI IPS 2',   masuk: 2024, tempat: 'MI Miftahul Ulum',      pendamping: 'Ust. Hasan Basri',     laporan: 3, status: 'belum' },
    { nis: '2401006', nama: 'Dewi Masyitoh',       kelas: 'XI IPA 1',   masuk: 2024, tempat: 'PP. Al-Hidayah',        pendamping: 'Ustzh. Siti Aminah',   laporan: 3, status: 'disetujui' },
    { nis: '2501001', nama: 'Rifqi Anwar',         kelas: 'X IPA 1',    masuk: 2025, tempat: 'TPQ Al-Ikhlas',         pendamping: 'Ust. Ahmad Fauzi',     laporan: 1, status: 'menunggu' },
    { nis: '2501002', nama: 'Salsabila Putri',     kelas: 'X IPS 1',    masuk: 2025, tempat: 'MTs Darul Falah',       pendamping: 'Ustzh. Nur Hidayati',  laporan: 1, status: 'belum' },
    { nis: '2501003', nama: 'Mahfudz Ridwan',      kelas: 'X Agama',    masuk: 2025, tempat: 'PP. Raudlatul Ulum',    pendamping: 'Ust. Hasan Basri',     laporan: 1, status: 'disetujui' },
    { nis: '2501004', nama: 'Aisyah Kamila',       kelas: 'X IPA 2',    masuk: 2025, tempat: 'PP. Al-Hidayah',        pendamping: 'Ustzh. Siti Aminah',   laporan: 1, status: 'revisi' }
  ];
  var STATUS = {
    belum:     { label: 'Belum kirim',         cls: 'badge-draft' },
    menunggu:  { label: 'Menunggu verifikasi', cls: 'badge-menunggu' },
    revisi:    { label: 'Perlu revisi',        cls: 'badge-revisi' },
    disetujui: { label: 'Disetujui',           cls: 'badge-disetujui' }
  };
  var PER_PAGE = 8, page = 1;
  var $ = function (id) { return document.getElementById(id); };
  var ic = function (n) { return '<svg class="ic"><use href="#i-' + n + '"/></svg>'; };
  var esc = function (v) {
    return String(v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  };

  // isi pilihan filter dari data
  function fill(sel, values) {
    $(sel).insertAdjacentHTML('beforeend', values.map(function (v) { return '<option value="' + esc(v) + '">' + esc(v) + '</option>'; }).join(''));
  }
  var uniq = function (k) { return ROWS.map(function (r) { return r[k]; }).filter(function (v, i, a) { return a.indexOf(v) === i; }); };
  fill('fMasuk', uniq('masuk').sort().reverse());
  fill('fTempat', uniq('tempat').sort());

  function filtered() {
    var q = $('q').value.trim().toLowerCase(), m = $('fMasuk').value, t = $('fTempat').value, s = $('fStatus').value;
    return ROWS.filter(function (r) {
      return (!q || r.nama.toLowerCase().indexOf(q) > -1 || r.nis.indexOf(q) > -1) &&
             (!m || String(r.masuk) === m) && (!t || r.tempat === t) && (!s || r.status === s);
    });
  }

  function render() {
    var list = filtered(), pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    if (page > pages) page = pages;
    var start = (page - 1) * PER_PAGE, slice = list.slice(start, start + PER_PAGE);

    $('rows').innerHTML = slice.length ? slice.map(function (r, i) {
      var st = STATUS[r.status], ok = r.status === 'disetujui';
      var off = ok ? '' : ' aria-disabled="true" title="Tersedia setelah laporan disetujui pendamping"';
      return '<tr>' +
        '<td>' + (start + i + 1) + '</td>' +
        '<td>' + esc(r.nis) + '</td>' +
        '<td><strong>' + esc(r.nama) + '</strong></td>' +
        '<td>' + esc(r.kelas) + '</td>' +
        '<td>' + esc(r.masuk) + '</td>' +
        '<td>' + esc(r.tempat) + '</td>' +
        '<td>' + esc(r.pendamping) + '</td>' +
        '<td><span class="badge ' + st.cls + '">' + st.label + '</span><span class="cell-sub">Laporan ' + esc(r.laporan) + '</span></td>' +
        '<td><div class="actions">' +
          '<button type="button" class="icon-btn" data-act="view" data-nis="' + esc(r.nis) + '" aria-label="Pratinjau laporan ' + esc(r.nama) + '"' + (ok ? ' title="Pratinjau"' : off) + '>' + ic('eye') + '</button>' +
          // Laravel: href="{{ route('admin.laporan.unduh', $laporan) }}"
          '<a class="icon-btn" href="#" data-act="dl" data-nis="' + esc(r.nis) + '" aria-label="Unduh laporan ' + esc(r.nama) + '"' + (ok ? ' title="Unduh PDF"' : off) + '>' + ic('download') + '</a>' +
        '</div></td></tr>';
    }).join('') : '<tr><td class="empty" colspan="9">Tidak ada guru tugas yang cocok dengan pencarian.</td></tr>';

    $('info').textContent = list.length
      ? 'Menampilkan ' + (start + 1) + '–' + (start + slice.length) + ' dari ' + list.length + ' guru tugas'
      : '0 guru tugas';
    $('prev').disabled = page <= 1;
    $('next').disabled = page >= pages;
  }

  ['q', 'fMasuk', 'fTempat', 'fStatus'].forEach(function (id) {
    $(id).addEventListener(id === 'q' ? 'input' : 'change', function () { page = 1; render(); });
  });
  $('reset').addEventListener('click', function () {
    ['q', 'fMasuk', 'fTempat', 'fStatus'].forEach(function (id) { $(id).value = ''; });
    page = 1; render();
  });
  $('prev').addEventListener('click', function () { page--; render(); });
  $('next').addEventListener('click', function () { page++; render(); });

  // pratinjau & unduh
  var dlg = $('dlg');
  function preview(r) {
    var st = STATUS[r.status];
    dlg.innerHTML =
      '<div class="dlg-head"><h3 id="dlgTitle">Pratinjau laporan ' + esc(r.laporan) + '</h3>' +
        '<button type="button" class="icon-btn" id="dlgX" aria-label="Tutup">' + ic('close') + '</button></div>' +
      '<div class="dlg-body"><dl class="info">' +
        '<div><dt>Nama lengkap</dt><dd>' + esc(r.nama) + '</dd></div>' +
        '<div><dt>NIS</dt><dd>' + esc(r.nis) + '</dd></div>' +
        '<div><dt>Kelas</dt><dd>' + esc(r.kelas) + '</dd></div>' +
        '<div><dt>Tempat bertugas</dt><dd>' + esc(r.tempat) + '</dd></div>' +
        '<div><dt>Guru pendamping</dt><dd>' + esc(r.pendamping) + '</dd></div>' +
        '<div><dt>Status</dt><dd><span class="badge ' + st.cls + '">' + st.label + '</span></dd></div>' +
      '</dl><div class="paper">Pratinjau dokumen laporan (PDF, kertas legal) akan tampil di sini.</div></div>' +
      '<div class="dlg-foot"><button type="button" class="btn-ghost" id="dlgClose">Tutup</button>' +
        '<a class="btn btn-fit" href="#" id="dlgDl">' + ic('download') + 'Unduh PDF</a></div>';
    dlg.showModal();
  }
  function find(nis) { return ROWS.filter(function (r) { return r.nis === nis; })[0]; }

  $('rows').addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    e.preventDefault();
    if (b.getAttribute('aria-disabled') === 'true') return;
    if (b.dataset.act === 'view') preview(find(b.dataset.nis));
    // b.dataset.act === 'dl' : di Laravel cukup biarkan href menuju route unduhan
  });
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg || e.target.closest('#dlgX') || e.target.closest('#dlgClose')) dlg.close();
    if (e.target.closest('#dlgDl')) e.preventDefault();
  });

  render();
})();
