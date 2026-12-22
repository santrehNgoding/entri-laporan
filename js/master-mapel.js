// master-mapel.js — konfigurasi data master mata pelajaran (logika ada di master-table.js).
// Di Laravel: rows diisi dari database, mis. rows: @json($mapel)
MasterTable.init({
  rows: [
    { kode: 'QH',  nama: "Al-Qur'an Hadis" },       { kode: 'AA',  nama: 'Akidah Akhlak' },
    { kode: 'FQH', nama: 'Fikih' },                  { kode: 'SKI', nama: 'Sejarah Kebudayaan Islam' },
    { kode: 'BAR', nama: 'Bahasa Arab' },            { kode: 'BIN', nama: 'Bahasa Indonesia' },
    { kode: 'BIG', nama: 'Bahasa Inggris' },         { kode: 'MTK', nama: 'Matematika' },
    { kode: 'IPA', nama: 'Ilmu Pengetahuan Alam' },  { kode: 'IPS', nama: 'Ilmu Pengetahuan Sosial' },
    { kode: 'PKN', nama: 'Pendidikan Kewarganegaraan' }, { kode: 'PAI', nama: 'Pendidikan Agama Islam' },
    { kode: 'BIO', nama: 'Biologi' },                { kode: 'FIS', nama: 'Fisika' },
    { kode: 'KIM', nama: 'Kimia' },                  { kode: 'SEJ', nama: 'Sejarah' },
    { kode: 'GEO', nama: 'Geografi' },               { kode: 'EKO', nama: 'Ekonomi' },
    { kode: 'SOS', nama: 'Sosiologi' },              { kode: 'SBD', nama: 'Seni Budaya' },
    { kode: 'PJK', nama: 'Pendidikan Jasmani dan Olahraga' }, { kode: 'INF', nama: 'Informatika' },
    { kode: 'PRK', nama: 'Prakarya' },               { kode: 'NHW', nama: 'Nahwu' },
    { kode: 'SHR', nama: 'Sharaf' },                 { kode: 'TJW', nama: 'Tajwid' },
    { kode: 'THF', nama: 'Tahfidz' },                { kode: 'TWH', nama: 'Tauhid' },
    { kode: 'USF', nama: 'Ushul Fikih' },            { kode: 'MST', nama: 'Mustholah Hadis' },
    { kode: 'BLG', nama: 'Balaghah' },               { kode: 'TFS', nama: 'Ilmu Tafsir' },
    { kode: 'KHT', nama: 'Khat (Kaligrafi)' },       { kode: 'AKH', nama: 'Akhlak Tasawuf' },
    { kode: 'FRD', nama: 'Faraid' },                 { kode: 'MNT', nama: 'Mantiq' }
  ],
  cols: [{ key: 'kode', label: 'Kode Mapel' }, { key: 'nama', label: 'Nama Mata Pelajaran' }],
  sort: 'kode',
  strong: 'nama',
  keyText: function (r) { return 'Kode ' + r.kode; },
  itemLabel: 'mata pelajaran',
  filters: [{ id: 'fKode', key: 'kode', mode: 'contains' }, { id: 'fNama', key: 'nama', mode: 'contains' }],
  unique: [{ key: 'kode', label: 'Kode mapel' }, { key: 'nama', label: 'Mata pelajaran' }],
  templateFile: 'template-mata-pelajaran.csv',
  exportPrefix: 'data-mata-pelajaran',
  title: 'Unggah data mata pelajaran',
  steps: [
    'Unduh template, lalu isi satu mata pelajaran per baris.',
    'Kode Mapel 2–15 karakter (huruf, angka, strip) dan harus unik.',
    'Simpan sebagai file CSV, lalu pilih di bawah.'
  ],
  normalize: function (v) { v.kode = v.kode.toUpperCase(); },
  validate: function (v) {
    if (!/^[A-Z0-9][A-Z0-9\-_.]{1,14}$/.test(v.kode)) return 'Kode mapel 2–15 karakter (huruf, angka, strip)';
    if (v.nama.length < 3 || v.nama.length > 100) return 'Nama mata pelajaran 3–100 karakter';
    return '';
  }
});
