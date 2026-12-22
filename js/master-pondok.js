// master-pondok.js — konfigurasi data master pondok / lembaga pendidikan (logika ada di master-table.js).
// Nama boleh sama; yang harus unik hanya Kode.
// Di Laravel: rows diisi dari database, mis. rows: @json($pondok)
MasterTable.init({
  rows: [
    { kode: 'PP-001', nama: 'PP. Al-Hidayah',          berdiri: '1978', alamat: 'Desa Sukamaju, Kec. Paiton, Kab. Probolinggo',            pengasuh: 'KH. Ahmad Zaini',        kontak: '081234560001' },
    { kode: 'PP-002', nama: 'PP. Raudlatul Ulum',      berdiri: '1965', alamat: 'Desa Karanganyar, Kec. Gending, Kab. Probolinggo',        pengasuh: 'KH. Abdul Hamid',        kontak: '081234560002' },
    { kode: 'PP-003', nama: 'PP. Nurul Huda',          berdiri: '1989', alamat: 'Desa Pajarakan Kulon, Kec. Pajarakan, Kab. Probolinggo',  pengasuh: 'KH. Hasan Mubarok',      kontak: '081234560003' },
    { kode: 'PP-004', nama: 'PP. Darus Salam',         berdiri: '2001', alamat: 'Desa Kedungdalem, Kec. Dringu, Kab. Probolinggo',         pengasuh: 'Ust. Muhammad Ridwan',   kontak: '' },
    { kode: 'PP-005', nama: 'PP. Salafiyah Al-Amin',   berdiri: '1972', alamat: 'Desa Sumberkerang, Kec. Tongas, Kab. Probolinggo',        pengasuh: 'KH. Abdullah Syafii',    kontak: '081234560005' },
    { kode: 'PP-006', nama: 'PP. Miftahul Falah',      berdiri: '1995', alamat: 'Desa Leces, Kec. Leces, Kab. Probolinggo',                pengasuh: 'Nyai Hj. Siti Aminah',   kontak: '081234560006' },
    { kode: 'LP-001', nama: 'MI Miftahul Ulum',        berdiri: '1984', alamat: 'Desa Sukamaju, Kec. Paiton, Kab. Probolinggo',            pengasuh: 'H. Ahmad Fauzi, S.Pd.I', kontak: '081234560011' },
    { kode: 'LP-002', nama: 'MTs Darul Falah',         berdiri: '1992', alamat: 'Desa Karanganyar, Kec. Gending, Kab. Probolinggo',        pengasuh: 'H. Nur Hidayat, M.Pd.',  kontak: '081234560012' },
    { kode: 'LP-003', nama: 'TPQ Al-Ikhlas',           berdiri: '2005', alamat: 'Desa Pajarakan Kulon, Kec. Pajarakan, Kab. Probolinggo',  pengasuh: 'Ust. Hasan Basri',       kontak: '' },
    { kode: 'LP-004', nama: 'TPQ Al-Ikhlas',           berdiri: '2010', alamat: 'Desa Tanjung, Kec. Paiton, Kab. Probolinggo',             pengasuh: 'Ustzh. Nur Hidayati',    kontak: '081234560014' },
    { kode: 'LP-005', nama: 'Madrasah Diniyah An-Nur', berdiri: '1998', alamat: 'Desa Kedungdalem, Kec. Dringu, Kab. Probolinggo',         pengasuh: 'KH. Muhammad Ilyas',     kontak: '081234560015' },
    { kode: 'LP-006', nama: 'MI Al-Falah',             berdiri: '1987', alamat: 'Desa Sumberkerang, Kec. Tongas, Kab. Probolinggo',        pengasuh: 'H. Yusuf Hidayatullah',  kontak: '081234560016' },
    { kode: 'LP-007', nama: 'MTs Nurul Hikmah',        berdiri: '2003', alamat: 'Desa Leces, Kec. Leces, Kab. Probolinggo',                pengasuh: 'Hj. Laila Mufidah',      kontak: '081234560017' },
    { kode: 'LP-008', nama: 'TPQ Baitul Quran',        berdiri: '2015', alamat: 'Desa Sukamaju, Kec. Paiton, Kab. Probolinggo',            pengasuh: 'Ust. Abdul Karim',       kontak: '' }
  ],
  cols: [
    { key: 'kode', label: 'Kode' }, { key: 'nama', label: 'Nama Pondok / Lembaga Pendidikan' },
    { key: 'berdiri', label: 'Tahun Berdiri' }, { key: 'alamat', label: 'Alamat' },
    { key: 'pengasuh', label: 'Nama Pengasuh / Pemilik' }, { key: 'kontak', label: 'Kontak' }
  ],
  fields: [
    { key: 'kode',     label: 'Kode', max: 15 },
    { key: 'nama',     label: 'Nama Pondok / Lembaga Pendidikan', max: 100 },
    { key: 'berdiri',  label: 'Tahun Berdiri', max: 4, numeric: true },
    { key: 'alamat',   label: 'Alamat', max: 200 },
    { key: 'pengasuh', label: 'Nama Pengasuh / Pemilik', max: 100 },
    { key: 'kontak',   label: 'Kontak (telepon/WhatsApp)', max: 20, numeric: true, optional: true }
  ],
  sort: 'kode',
  strong: 'nama',
  keyText: function (r) { return 'Kode ' + r.kode; },
  itemLabel: 'pondok / lembaga',
  filters: [
    { id: 'fKode', key: 'kode', mode: 'contains' },
    { id: 'fNama', key: 'nama', mode: 'contains' }
  ],
  unique: [{ key: 'kode', label: 'Kode' }],
  templateFile: 'template-pondok-lembaga.csv',
  exportPrefix: 'data-pondok-lembaga',
  title: 'Unggah data pondok / lembaga',
  steps: [
    'Unduh template, lalu isi satu pondok atau lembaga per baris.',
    'Kode harus unik. Nama boleh sama dengan data lain. Kontak boleh dikosongkan.',
    'Tahun Berdiri 4 digit (mis. 1985). Simpan sebagai file CSV, lalu pilih di bawah.'
  ],
  normalize: function (v) { v.kode = v.kode.toUpperCase(); },
  validate: function (v) {
    if (!/^[A-Z0-9][A-Z0-9\-_.]{1,14}$/.test(v.kode)) return 'Kode 2–15 karakter (huruf, angka, strip)';
    if (v.nama.length < 3 || v.nama.length > 100) return 'Nama pondok / lembaga 3–100 karakter';
    if (!/^\d{4}$/.test(v.berdiri) || +v.berdiri < 1800 || +v.berdiri > new Date().getFullYear()) return 'Tahun berdiri harus 4 digit (1800 sampai tahun ini)';
    if (!v.alamat || v.alamat.length > 200) return 'Alamat wajib diisi (maks. 200 karakter)';
    if (!v.pengasuh || v.pengasuh.length > 100) return 'Nama pengasuh / pemilik wajib diisi (maks. 100 karakter)';
    if (v.kontak && !/^\+?[0-9][0-9\-\s]{6,18}$/.test(v.kontak)) return 'Kontak hanya angka (7–20 karakter)';
    return '';
  }
});
