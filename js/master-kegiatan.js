// master-kegiatan.js — konfigurasi data master kegiatan (logika ada di master-table.js).
// Di Laravel: rows diisi dari database, mis. rows: @json($kegiatan)
if (typeof MasterTable === 'undefined') {
  console.error('master-table.js belum termuat. Pastikan js/master-table.js ada dan dipanggil sebelum master-kegiatan.js.');
} else MasterTable.init({
  rows: [
    { kode: 'LF',  nama: 'Mengajar di Lembaga Formal' },
    { kode: 'MD',  nama: 'Mengajar di Madrasah Diniyah' },
    { kode: 'PK',  nama: 'Pengajian Kitab' },
    { kode: 'TPQ', nama: 'Mengajar di TPQ' },
    { kode: 'THF', nama: 'Pendampingan Tahfidz' },
    { kode: 'EKS', nama: 'Pembinaan Ekstrakurikuler' },
    { kode: 'KT',  nama: 'Kegiatan Tambahan' },
    { kode: 'HS',  nama: 'Hubungan Sosial dan Kemasyarakatan' }
  ],
  cols: [{ key: 'kode', label: 'Kode Kegiatan' }, { key: 'nama', label: 'Nama Kegiatan' }],
  sort: 'kode',
  strong: 'nama',
  keyText: function (r) { return 'Kode ' + r.kode; },
  itemLabel: 'kegiatan',
  filters: [{ id: 'fKode', key: 'kode', mode: 'contains' }, { id: 'fNama', key: 'nama', mode: 'contains' }],
  unique: [{ key: 'kode', label: 'Kode kegiatan' }, { key: 'nama', label: 'Nama kegiatan' }],
  templateFile: 'template-kegiatan.csv',
  exportPrefix: 'data-kegiatan',
  title: 'Unggah data kegiatan',
  steps: [
    'Unduh template, lalu isi satu kegiatan per baris.',
    'Kode Kegiatan 2–15 karakter (huruf, angka, strip) dan harus unik.',
    'Simpan sebagai file CSV, lalu pilih di bawah.'
  ],
  normalize: function (v) { v.kode = v.kode.toUpperCase(); },
  validate: function (v) {
    if (!/^[A-Z0-9][A-Z0-9\-_.]{1,14}$/.test(v.kode)) return 'Kode kegiatan 2–15 karakter (huruf, angka, strip)';
    if (v.nama.length < 3 || v.nama.length > 100) return 'Nama kegiatan 3–100 karakter';
    return '';
  }
});
