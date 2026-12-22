// laporan-doc.js — menyusun dokumen laporan (kop, isi, tanda tangan QR) untuk pratinjau & cetak/PDF.
// Format: kertas legal, spasi 1,5, ada kop. Di Laravel: pakai template yang sama untuk DomPDF/Snappy.
var LaporanDoc = (function () {
  'use strict';
  var S = LaporanStore, M = S.MASTER;
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var br = function (v) { return esc(v).replace(/\r?\n/g, '<br>'); };
  var nm = function (list, k) { var f = list.filter(function (x) { return x.kode === k; })[0]; return f ? f.nama : k; };
  var tgl = function (iso) { return iso ? new Date(iso + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : ''; };
  var jpegOk = function (f) { return /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(f || ''); };
  var kv = function (k, v) { return '<div class="kv"><span class="k">' + esc(k) + '</span><span class="v">: ' + (v ? br(v) : '-') + '</span></div>'; };
  var sec = function (no, title, body) { return '<section class="doc-sec"><h3>' + no + '. ' + esc(title) + '</h3>' + body + '</section>'; };
  var none = function (t) { return '<p class="none">' + t + '</p>'; };

  // QR digambar sebagai SVG (vektor, tajam saat dicetak)
  function qrSvg(text) {
    if (typeof qrcode === 'undefined') return '';
    var q = qrcode(0, 'M'); q.addData(text); q.make();
    var n = q.getModuleCount(), p = '';
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (q.isDark(y, x)) p += 'M' + x + ' ' + y + 'h1v1h-1z';
    return '<svg class="qr" viewBox="0 0 ' + n + ' ' + n + '" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" role="img" aria-label="Kode QR tanda tangan guru tugas"><path fill="#000" d="' + p + '"/></svg>';
  }

  function kop() {
    return '<header class="kop"><img src="img/logo.png" alt="Logo madrasah"><div class="t"><div class="y">YAYASAN MAMBAUL ULUM</div><div class="m">MADRASAH ALIYAH<br>MAMBAUL ULUM</div>' +
      '<div class="n">N S M : 131235130034</div><div class="s">STATUS : TERAKREDITASI B</div><div class="a">SUKODADI PAITON PROBOLINGGO</div></div></header>' +
      '<div class="kop-box">Sekretariat : Jl. Pesantren Mambaul Ulum Sukodadi Paiton Probolinggo 67291 Telp. ( 0335 ) 771550</div>';
  }

  function html(r) {
    var d = r.data, P = S.PROFIL, sent = !!r.ttd, h = '';
    h += '<article class="doc-paper' + (sent ? '' : ' doc-draft') + '">' + kop();
    h += '<h2 class="doc-title">LAPORAN GURU TUGAS</h2><p class="doc-sub">Laporan Ke-' + esc(r.laporanKe) + ' · Tahun Pelajaran ' + esc(r.tahun) + '</p>';
    h += '<section class="doc-sec"><h3>Identitas Guru Tugas</h3>' + kv('NIS', P.nis) + kv('Nama Guru Tugas (Siswa)', P.nama) + kv('Tahun Masuk', P.masuk) +
         kv('Guru Pendamping', P.pendamping) + kv('Nama Lembaga Pendidikan / Pondok', P.tempat) + kv('Laporan Ke', r.laporanKe) + '</section>';

    // 1
    h += sec(1, 'Lembaga Formal', !d.formal.aktif ? none('Tidak ada kegiatan.') : d.formal.jenjang.map(function (j) {
      return '<div class="doc-block"><b>' + esc(nm(M.jenjang, j.kode)) + '</b>' + kv('Mata pelajaran', j.mapel.map(function (k) { return nm(M.mapel, k); }).join(', ')) + kv('Kendala yang dihadapi', j.kendala) + kv('Solusi', j.solusi) + '</div>';
    }).join(''));
    // 2
    h += sec(2, 'Madrasah Diniyah', !d.diniyah.aktif ? none('Tidak ada kegiatan.') :
      d.diniyah.kelas.map(function (k) { return '<div class="doc-block"><b>Kelas: ' + esc(k.nama) + '</b>' + kv('Mata pelajaran', k.mapel.map(function (x) { return nm(M.mapel, x); }).join(', ')) + '</div>'; }).join('') +
      kv('Jumlah hari mengajar dalam 1 pekan', d.diniyah.hari + ' hari') + kv('Jadwal kegiatan mengajar', d.diniyah.jadwal) + kv('Kendala yang dihadapi', d.diniyah.kendala) + kv('Solusi', d.diniyah.solusi));
    // 3
    h += sec(3, 'Pengajian Kitab', !d.kitab.aktif ? none('Tidak ada kegiatan.') :
      kv('Status peserta', d.kitab.peserta.join(', ')) + kv('Materi / kitab', d.kitab.materi) + kv('Jumlah hari mengajar dalam 1 pekan', d.kitab.hari + ' hari') +
      kv('Jadwal kegiatan mengajar', d.kitab.jadwal) + kv('Kendala yang dihadapi', d.kitab.kendala) + kv('Solusi', d.kitab.solusi));
    // 4
    h += sec(4, 'TPQ', !d.tpq.aktif ? none('Tidak ada kegiatan.') :
      kv('Jumlah hari mengajar dalam 1 pekan', d.tpq.hari + ' hari') + kv('Jadwal kegiatan mengajar', d.tpq.jadwal) + kv('Kendala yang dihadapi', d.tpq.kendala) + kv('Solusi', d.tpq.solusi));
    // 5
    var tb = M.tambahan.filter(function (x) { return d.tambahan[x.key].aktif; });
    h += sec(5, 'Kegiatan Tambahan', !tb.length ? none('Tidak ada kegiatan tambahan.') : tb.map(function (x) {
      return '<div class="doc-block"><b>' + esc(x.nama) + '</b>' + kv('Uraian kegiatan', d.tambahan[x.key].uraian) + kv('Peserta', d.tambahan[x.key].peserta) + '</div>';
    }).join(''));
    // 6 - 7
    h += sec(6, 'Hubungan Sosial', '<p>' + (d.sosial ? br(d.sosial) : '-') + '</p>');
    h += sec(7, 'Deskripsi Lokasi Penempatan', '<p>' + (d.lokasi ? br(d.lokasi) : '-') + '</p>');
    // 8
    h += sec(8, 'Perizinan (pulang / keluar)', !d.izin.length ? none('Tidak ada izin pulang atau keluar.') :
      '<table class="doc-tbl"><thead><tr><th>No</th><th>Tanggal</th><th>Kepentingan</th></tr></thead><tbody>' +
      d.izin.map(function (z, i) { return '<tr><td>' + (i + 1) + '</td><td>' + esc(tgl(z.tanggal)) + '</td><td>' + esc(z.kepentingan) + '</td></tr>'; }).join('') + '</tbody></table>');
    // 9
    var fotos = d.foto.filter(jpegOk);
    h += sec(9, 'Dokumentasi Foto', !fotos.length ? none('Belum ada foto.') :
      '<div class="doc-photos">' + fotos.map(function (f, i) { return '<figure><img src="' + f + '" alt="Dokumentasi ' + (i + 1) + '"><figcaption>Foto ' + (i + 1) + '</figcaption></figure>'; }).join('') + '</div>');

    // tanda tangan
    var kode = r.ttd;
    h += '<div class="doc-sign"><p>Paiton, ' + esc(tgl(r.dikirim || S.today())) + '</p><p>Guru Tugas,</p>' +
      (sent ? '<div class="qr-wrap">' + qrSvg('https://laporan.example/verifikasi/' + kode) + '</div><p class="qr-code">' + esc(kode) + '</p>'
            : '<div class="qr-empty">Tanda tangan QR dibuat otomatis saat laporan dikirim</div>') +
      '<p class="sign-name"><u>' + esc(P.nama) + '</u><br>NIS ' + esc(P.nis) + '</p>' +
      (sent ? '<p class="qr-note">Ditandatangani secara elektronik. Pindai QR untuk memeriksa keaslian dokumen.</p>' : '') + '</div>';
    return h + '</article>';
  }

  function print(r) {
    var a = document.getElementById('printArea');
    if (!a) { a = document.createElement('div'); a.id = 'printArea'; document.body.appendChild(a); }
    a.innerHTML = html(r); document.body.classList.add('printing');
    var done = function () { document.body.classList.remove('printing'); a.innerHTML = ''; window.removeEventListener('afterprint', done); document.removeEventListener('click', done); };
    window.addEventListener('afterprint', done);
    document.addEventListener('click', done, { once: true });   // cadangan bila browser tidak memicu afterprint
    window.print();
  }
  return { html: html, print: print, qrSvg: qrSvg, tgl: tgl };
})();
