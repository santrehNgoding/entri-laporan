// master-unit.js — konfigurasi data master unit lembaga pendidikan (logika ada di master-table.js).
// Di Laravel: rows diisi dari database, mis. rows: @json($unit)
if (typeof MasterTable === 'undefined') {
  console.error('master-table.js belum termuat. Pastikan js/master-table.js ada dan dipanggil sebelum master-unit.js.');
} else MasterTable.init({
  rows: [
    { kode: 'MI',  nama: 'Madrasah Ibtidaiyah (MI)' },     { kode: 'MTS', nama: 'Madrasah Tsanawiyah (MTs)' },
    { kode: 'MA',  nama: 'Madrasah Aliyah (MA)' },          { kode: 'SD',  nama: 'Sekolah Dasar (SD)' },
    { kode: 'SMP', nama: 'Sekolah Menengah Pertama (SMP)' }, { kode: 'SMA', nama: 'Sekolah Menengah Atas (SMA)' },
    { kode: 'SMK', nama: 'Sekolah Menengah Kejuruan (SMK)' }, { kode: 'MD',  nama: 'Madrasah Diniyah' },
    { kode: 'TPQ', nama: 'Taman Pendidikan Al-Quran (TPQ)' }, { kode: 'PK',  nama: 'Pengajian Kitab' },
    { kode: 'MJT', nama: 'Majelis Taklim' },                 { kode: 'THF', nama: 'Rumah Tahfidz' }
  ],
  cols: [{ key: 'kode', label: 'Kode Unit' }, { key: 'nama', label: 'Nama Unit Pondok / Lembaga Pendidikan' }],
  sort: 'kode',
  strong: 'nama',
  keyText: function (r) { return 'Kode ' + r.kode; },
  itemLabel: 'unit lembaga',
  filters: [{ id: 'fKode', key: 'kode', mode: 'contains' }, { id: 'fNama', key: 'nama', mode: 'contains' }],
  unique: [{ key: 'kode', label: 'Kode unit' }, { key: 'nama', label: 'Nama unit' }],
  templateFile: 'template-unit-lembaga.csv',
  exportPrefix: 'data-unit-lembaga',
  title: 'Unggah data unit lembaga',
  steps: [
    'Unduh template, lalu isi satu unit lembaga per baris.',
    'Kode Unit 2–15 karakter (huruf, angka, strip) dan harus unik.',
    'Simpan sebagai file CSV, lalu pilih di bawah.'
  ],
  normalize: function (v) { v.kode = v.kode.toUpperCase(); },
  validate: function (v) {
    if (!/^[A-Z0-9][A-Z0-9\-_.]{1,14}$/.test(v.kode)) return 'Kode unit 2–15 karakter (huruf, angka, strip)';
    if (v.nama.length < 2 || v.nama.length > 100) return 'Nama unit 2–100 karakter';
    return '';
  }
});
