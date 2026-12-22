// laporan-store.js — penyimpanan laporan guru tugas (prototipe: localStorage) + aturan alur status + validasi.
// Alur: Draft → Menunggu verifikasi → (Perlu revisi → guru tugas perbaiki & kirim ulang) → Disetujui → masuk ke admin.
// Di Laravel: tabel laporan + relasi; seluruh aturan status & validasi di sini WAJIB diulang di server.
var LaporanStore = (function () {
  'use strict';
  var KEY = 'guruLaporan.v1';

  // Akun guru tugas yang sedang masuk (contoh). Di Laravel: dari sesi login.
  var PROFIL = { nis: '2301001', nama: 'Ahmad Rizqi', kelas: 'XII IPA 1', masuk: '2023', pendamping: 'Ust. Ahmad Fauzi', tempat: 'PP. Al-Hidayah' };

  var STATUS = {
    draft:     { label: 'Draft',               cls: 'badge-draft' },
    menunggu:  { label: 'Menunggu verifikasi', cls: 'badge-menunggu' },
    revisi:    { label: 'Perlu revisi',        cls: 'badge-revisi' },
    disetujui: { label: 'Disetujui',           cls: 'badge-disetujui' }
  };

  // Data master (salinan dari halaman data master). Di Laravel: dibaca dari database.
  var MASTER = {
    jenjang: [
      { kode: 'PAUD', nama: 'Pendidikan Anak Usia Dini (PAUD)' }, { kode: 'RA', nama: 'Raudhatul Athfal / Taman Kanak-kanak (RA/TK)' },
      { kode: 'SD', nama: 'Sekolah Dasar / Madrasah Ibtidaiyah (SD/MI)' }, { kode: 'SMP', nama: 'Sekolah Menengah Pertama / Madrasah Tsanawiyah (SMP/MTs)' },
      { kode: 'SMA', nama: 'Sekolah Menengah Atas / Madrasah Aliyah (SMA/SMK/MA)' }, { kode: 'PT', nama: 'Perguruan Tinggi' },
      { kode: 'DNY', nama: 'Pendidikan Diniyah (Ula, Wustha, Ulya)' }, { kode: 'NF', nama: 'Pendidikan Nonformal' }
    ],
    mapel: [
      ['QH', "Al-Qur'an Hadis"], ['AA', 'Akidah Akhlak'], ['FQH', 'Fikih'], ['SKI', 'Sejarah Kebudayaan Islam'], ['BAR', 'Bahasa Arab'],
      ['BIN', 'Bahasa Indonesia'], ['BIG', 'Bahasa Inggris'], ['MTK', 'Matematika'], ['IPA', 'Ilmu Pengetahuan Alam'], ['IPS', 'Ilmu Pengetahuan Sosial'],
      ['PKN', 'Pendidikan Kewarganegaraan'], ['PAI', 'Pendidikan Agama Islam'], ['BIO', 'Biologi'], ['FIS', 'Fisika'], ['KIM', 'Kimia'],
      ['SEJ', 'Sejarah'], ['GEO', 'Geografi'], ['EKO', 'Ekonomi'], ['SOS', 'Sosiologi'], ['SBD', 'Seni Budaya'],
      ['PJK', 'Pendidikan Jasmani dan Olahraga'], ['INF', 'Informatika'], ['PRK', 'Prakarya'], ['NHW', 'Nahwu'], ['SHR', 'Sharaf'],
      ['TJW', 'Tajwid'], ['THF', 'Tahfidz'], ['TWH', 'Tauhid'], ['USF', 'Ushul Fikih'], ['MST', 'Mustholah Hadis'],
      ['BLG', 'Balaghah'], ['TFS', 'Ilmu Tafsir'], ['KHT', 'Khat (Kaligrafi)'], ['AKH', 'Akhlak Tasawuf'], ['FRD', 'Faraid'], ['MNT', 'Mantiq']
    ].map(function (m) { return { kode: m[0], nama: m[1] }; }),
    kelasDiniyah: ['Tidak ada tingkatan', 'Sufla / Ibtidaiyah', 'Wustha / Tsanawiyah', 'Ulya / Aliyah'],
    peserta: ['Santri', 'Masyarakat umum'],
    tambahan: [
      { key: 'safinah',  nama: 'Pengajian kitab Safinah' }, { key: 'tarikh', nama: 'Pembelajaran kitab Tarikhun Nabi' },
      { key: 'ubudiyah', nama: 'Praktik ubudiyah' },        { key: 'quran',  nama: "Ngaji Al-Qur'an" },
      { key: 'ziarah',   nama: 'Ziarah maqbaroh' },         { key: 'anjang', nama: 'Anjang sana' }
    ]
  };

  // ---------- util ----------
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function tahunAktif() { var t = (typeof AdminState !== 'undefined') ? AdminState.get('tahunAktif', '2026/2027') : '2026/2027'; return t || ''; }
  function fnv(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('00000000' + h.toString(16)).slice(-8).toUpperCase(); }
  // Prototipe: kode dihitung dari data. Di Laravel: token acak disimpan di database lalu diverifikasi lewat URL.
  function kodeVerifikasi(r) { return 'LGT-' + String(r.tahun || '').slice(0, 4) + '-' + fnv([PROFIL.nis, r.laporanKe, r.dikirim, r.revisiKe || 0].join('|')); }

  function emptyData() {
    var t = {}; MASTER.tambahan.forEach(function (x) { t[x.key] = { aktif: false, uraian: '', peserta: '' }; });
    return {
      formal: { aktif: false, jenjang: [] },
      diniyah: { aktif: false, kelas: [], hari: '', jadwal: '', kendala: '', solusi: '' },
      kitab: { aktif: false, peserta: [], materi: '', hari: '', jadwal: '', kendala: '', solusi: '' },
      tpq: { aktif: false, hari: '', jadwal: '', kendala: '', solusi: '' },
      tambahan: t, sosial: '', lokasi: '', izin: [], foto: []
    };
  }
  function fill(def, val) {
    if (Array.isArray(def)) return Array.isArray(val) ? val : def;
    if (def && typeof def === 'object') { var o = {}; for (var k in def) o[k] = fill(def[k], (val && typeof val === 'object') ? val[k] : undefined); return o; }
    return (val === undefined || val === null) ? def : val;
  }

  // ---------- data contoh ----------
  function demoFull() {
    var d = emptyData();
    d.formal = { aktif: true, jenjang: [
      { kode: 'SD',  mapel: ['BAR', 'FQH', 'THF'], kendala: 'Sebagian siswa belum lancar membaca huruf hijaiyah.', solusi: 'Memberi bimbingan tambahan setelah jam pelajaran.' },
      { kode: 'SMP', mapel: ['BAR', 'NHW'],        kendala: 'Waktu pelajaran sering terpotong kegiatan sekolah.',   solusi: 'Mengatur ulang jadwal bersama guru kelas.' } ] };
    d.diniyah = { aktif: true, kelas: [{ nama: 'Sufla / Ibtidaiyah', mapel: ['AA', 'TWH'] }, { nama: 'Wustha / Tsanawiyah', mapel: ['FQH', 'NHW'] }],
      hari: '5', jadwal: "Senin sampai Jumat, ba'da Maghrib hingga pukul 20.00.", kendala: 'Jumlah kitab pegangan santri belum merata.', solusi: 'Menggunakan satu kitab untuk dua santri.' };
    d.kitab = { aktif: true, peserta: ['Santri', 'Masyarakat umum'], materi: 'Kitab Safinatun Najah', hari: '3', jadwal: "Senin, Rabu, dan Jumat ba'da Subuh.", kendala: 'Peserta dari masyarakat sering datang terlambat.', solusi: 'Memulai dengan pembacaan doa agar peserta menyesuaikan waktu.' };
    d.tpq = { aktif: true, hari: '6', jadwal: 'Setiap sore pukul 15.30 sampai 17.00.', kendala: 'Anak-anak mudah kehilangan fokus.', solusi: 'Menyelingi pelajaran dengan nyanyian dan permainan edukatif.' };
    d.tambahan.safinah = { aktif: true, uraian: 'Membaca dan memaknai kitab Safinah bersama santri baru.', peserta: 'Santri baru, sekitar 20 orang.' };
    d.tambahan.ziarah  = { aktif: true, uraian: 'Ziarah ke maqbaroh masyayikh pada malam Jumat.', peserta: 'Seluruh santri dan pengurus.' };
    d.sosial = 'Hubungan dengan pengasuh, pengurus, dan masyarakat sekitar berjalan baik. Ikut serta dalam kegiatan gotong royong dan pengajian rutin warga.';
    d.lokasi = 'Pondok berada di lingkungan perkampungan dengan akses jalan beraspal, sekitar 2 km dari jalan raya. Fasilitas lengkap dan suasana kondusif.';
    d.izin = [{ tanggal: '2026-09-05', kepentingan: 'Menghadiri acara keluarga' }];
    return d;
  }
  function demoDraft() {
    var d = emptyData();
    d.formal = { aktif: true, jenjang: [{ kode: 'SD', mapel: ['BAR'], kendala: '', solusi: '' }] };
    d.sosial = 'Hubungan dengan lingkungan berjalan baik.';
    return d;
  }
  function seed() {
    var list = [
      { id: 1, laporanKe: 1, tahun: '2026/2027', status: 'disetujui', dibuat: '2026-09-10', diperbarui: '2026-09-12', dikirim: '2026-09-12', revisiKe: 0, catatan: 'Laporan sudah lengkap dan rapi.', data: demoFull() },
      { id: 2, laporanKe: 2, tahun: '2026/2027', status: 'revisi',    dibuat: '2026-10-15', diperbarui: '2026-10-22', dikirim: '2026-10-20', revisiKe: 0, catatan: 'Bagian lokasi penempatan masih terlalu singkat dan dokumentasi foto belum ada. Mohon dilengkapi lalu kirim ulang.', data: demoFull() },
      { id: 3, laporanKe: 3, tahun: '2026/2027', status: 'draft',     dibuat: '2026-12-10', diperbarui: '2026-12-10', dikirim: '', revisiKe: 0, catatan: '', data: demoDraft() }
    ];
    list.forEach(function (r) { r.ttd = (r.status === 'draft') ? '' : kodeVerifikasi(r); });
    return list;
  }

  // ---------- penyimpanan ----------
  var cache = null;
  function norm(r) { r.data = fill(emptyData(), r.data); return r; }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(cache)); return true; } catch (e) { return false; } }
  function all() {
    if (cache) return cache;
    try { var v = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(v)) { cache = v.map(norm); return cache; } } catch (e) { /* abaikan, pakai contoh */ }
    cache = seed().map(norm); persist(); return cache;
  }
  function get(id) { return all().filter(function (r) { return r.id === id; })[0] || null; }
  function nextKe() { return all().reduce(function (m, r) { return Math.max(m, r.laporanKe); }, 0) + 1; }
  function blank() {
    return { id: 0, laporanKe: nextKe(), tahun: tahunAktif(), status: 'draft', dibuat: today(), diperbarui: today(), dikirim: '', ttd: '', revisiKe: 0, catatan: '', data: emptyData() };
  }
  function save(r) {
    r.diperbarui = today();
    if (!r.id) { r.id = all().reduce(function (m, x) { return Math.max(m, x.id); }, 0) + 1; all().push(r); }
    return persist();
  }
  function remove(id) { var r = get(id); if (!r || r.status !== 'draft') return false; cache = all().filter(function (x) { return x.id !== id; }); return persist(); }
  function submit(id) {
    var r = get(id); if (!r || !canEdit(r)) return false;
    if (r.status === 'revisi') r.revisiKe = (r.revisiKe || 0) + 1;
    r.status = 'menunggu'; r.dikirim = today(); r.diperbarui = today(); r.ttd = kodeVerifikasi(r);
    return persist();
  }
  // aturan alur: edit & kirim hanya saat Draft / Perlu revisi; hapus hanya saat Draft
  function canEdit(r) { return r.status === 'draft' || r.status === 'revisi'; }
  function canDelete(r) { return r.status === 'draft'; }

  // ---------- validasi sebelum kirim ----------
  function validate(r) {
    var d = r.data, e = [];
    var nm = function (list, k) { var f = list.filter(function (x) { return x.kode === k; })[0]; return f ? f.nama : k; };
    var hari = function (v) { return /^[1-7]$/.test(String(v)); };
    var txt = function (v) { return String(v || '').trim().length >= 3; };
    var anyActive = d.formal.aktif || d.diniyah.aktif || d.kitab.aktif || d.tpq.aktif || MASTER.tambahan.some(function (x) { return d.tambahan[x.key].aktif; });
    if (!anyActive) e.push('Isi minimal satu kegiatan pada bagian 1 sampai 5.');
    if (d.formal.aktif) {
      if (!d.formal.jenjang.length) e.push('1. Lembaga Formal: pilih minimal satu jenjang pendidikan.');
      d.formal.jenjang.forEach(function (j) {
        var n = '1. Lembaga Formal (' + nm(MASTER.jenjang, j.kode).split(' (')[0] + ')';
        if (!j.mapel.length) e.push(n + ': pilih minimal satu mata pelajaran.');
        if (!txt(j.kendala)) e.push(n + ': kendala wajib diisi.');
        if (!txt(j.solusi)) e.push(n + ': solusi wajib diisi.');
      });
    }
    if (d.diniyah.aktif) {
      if (!d.diniyah.kelas.length) e.push('2. Madrasah Diniyah: pilih minimal satu kelas.');
      d.diniyah.kelas.forEach(function (k) { if (!k.mapel.length) e.push('2. Madrasah Diniyah (' + k.nama + '): pilih minimal satu mata pelajaran.'); });
      if (!hari(d.diniyah.hari)) e.push('2. Madrasah Diniyah: jumlah hari mengajar wajib dipilih.');
      if (!txt(d.diniyah.jadwal)) e.push('2. Madrasah Diniyah: jadwal kegiatan wajib diisi.');
      if (!txt(d.diniyah.kendala)) e.push('2. Madrasah Diniyah: kendala wajib diisi.');
      if (!txt(d.diniyah.solusi)) e.push('2. Madrasah Diniyah: solusi wajib diisi.');
    }
    if (d.kitab.aktif) {
      if (!d.kitab.peserta.length) e.push('3. Pengajian Kitab: pilih status peserta.');
      if (!txt(d.kitab.materi)) e.push('3. Pengajian Kitab: materi/kitab wajib diisi.');
      if (!hari(d.kitab.hari)) e.push('3. Pengajian Kitab: jumlah hari mengajar wajib dipilih.');
      if (!txt(d.kitab.jadwal)) e.push('3. Pengajian Kitab: jadwal kegiatan wajib diisi.');
      if (!txt(d.kitab.kendala)) e.push('3. Pengajian Kitab: kendala wajib diisi.');
      if (!txt(d.kitab.solusi)) e.push('3. Pengajian Kitab: solusi wajib diisi.');
    }
    if (d.tpq.aktif) {
      if (!hari(d.tpq.hari)) e.push('4. TPQ: jumlah hari mengajar wajib dipilih.');
      if (!txt(d.tpq.jadwal)) e.push('4. TPQ: jadwal kegiatan wajib diisi.');
      if (!txt(d.tpq.kendala)) e.push('4. TPQ: kendala wajib diisi.');
      if (!txt(d.tpq.solusi)) e.push('4. TPQ: solusi wajib diisi.');
    }
    MASTER.tambahan.forEach(function (x) {
      var t = d.tambahan[x.key];
      if (t.aktif && (!txt(t.uraian) || !txt(t.peserta))) e.push('5. Kegiatan Tambahan (' + x.nama + '): uraian dan peserta wajib diisi.');
    });
    if (String(d.sosial).trim().length < 10) e.push('6. Hubungan Sosial: wajib diisi (minimal 10 karakter).');
    if (String(d.lokasi).trim().length < 10) e.push('7. Deskripsi Lokasi Penempatan: wajib diisi (minimal 10 karakter).');
    d.izin.forEach(function (z, i) { if (!z.tanggal || !txt(z.kepentingan)) e.push('8. Perizinan: baris ke-' + (i + 1) + ' belum lengkap (tanggal dan kepentingan).'); });
    if (!d.foto.length) e.push('9. Dokumentasi: unggah minimal satu foto.');
    return e;
  }

  return { PROFIL: PROFIL, STATUS: STATUS, MASTER: MASTER, today: today, tahunAktif: tahunAktif, kodeVerifikasi: kodeVerifikasi,
           all: all, get: get, blank: blank, save: save, remove: remove, submit: submit, canEdit: canEdit, canDelete: canDelete, validate: validate };
})();
