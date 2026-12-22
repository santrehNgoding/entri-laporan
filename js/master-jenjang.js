// master-jenjang.js — konfigurasi data master jenjang pendidikan (logika ada di master-table.js).
// Di Laravel: rows diisi dari database, mis. rows: @json($jenjang)
if (typeof MasterTable === 'undefined') {
  console.error('master-table.js belum termuat. Pastikan js/master-table.js ada dan dipanggil sebelum master-jenjang.js.');
} else MasterTable.init({
  rows: [
    { kode: 'PAUD', nama: 'Pendidikan Anak Usia Dini (PAUD)' },
    { kode: 'RA',   nama: 'Raudhatul Athfal / Taman Kanak-kanak (RA/TK)' },
    { kode: 'SD',   nama: 'Sekolah Dasar / Madrasah Ibtidaiyah (SD/MI)' },
    { kode: 'SMP',  nama: 'Sekolah Menengah Pertama / Madrasah Tsanawiyah (SMP/MTs)' },
    { kode: 'SMA',  nama: 'Sekolah Menengah Atas / Madrasah Aliyah (SMA/SMK/MA)' },
    { kode: 'PT',   nama: 'Perguruan Tinggi' },
    { kode: 'DNY',  nama: 'Pendidikan Diniyah (Ula, Wustha, Ulya)' },
    { kode: 'NF',   nama: 'Pendidikan Nonformal' }
  ],
  cols: [{ key: 'kode', label: 'Kode Jenjang' }, { key: 'nama', label: 'Jenjang Pendidikan' }],
  sort: 'kode',
  strong: 'nama',
  keyText: function (r) { return 'Kode ' + r.kode; },
  itemLabel: 'jenjang pendidikan',
  filters: [{ id: 'fKode', key: 'kode', mode: 'contains' }, { id: 'fNama', key: 'nama', mode: 'contains' }],
  unique: [{ key: 'kode', label: 'Kode jenjang' }, { key: 'nama', label: 'Jenjang pendidikan' }],
  templateFile: 'template-jenjang-pendidikan.csv',
  exportPrefix: 'data-jenjang-pendidikan',
  title: 'Unggah data jenjang pendidikan',
  steps: [
    'Unduh template, lalu isi satu jenjang pendidikan per baris.',
    'Kode Jenjang 2–15 karakter (huruf, angka, strip) dan harus unik.',
    'Simpan sebagai file CSV, lalu pilih di bawah.'
  ],
  normalize: function (v) { v.kode = v.kode.toUpperCase(); },
  validate: function (v) {
    if (!/^[A-Z0-9][A-Z0-9\-_.]{1,14}$/.test(v.kode)) return 'Kode jenjang 2–15 karakter (huruf, angka, strip)';
    if (v.nama.length < 2 || v.nama.length > 100) return 'Jenjang pendidikan 2–100 karakter';
    return '';
  }
});
