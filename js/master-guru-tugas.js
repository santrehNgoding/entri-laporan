// master-guru-tugas.js — konfigurasi data master guru tugas (logika ada di master-table.js).
// Di Laravel: rows diisi dari database, mis. rows: @json($guruTugas)
(function () {
  var MALE = ['Ahmad', 'Muhammad', 'Abdul', 'Fahmi', 'Moh.', 'Yusuf', 'Rifqi', 'Mahfudz', 'Hasan', 'Ilham'];
  var FEMALE = ['Siti', 'Nur', 'Laila', 'Khoirun', 'Zahrotul', 'Dewi', 'Salsabila', 'Aisyah', 'Fatimah', 'Rohmatul'];
  var LN_M = ['Zainuddin', 'Rizqi', 'Karim', 'Alfarizi', 'Maulana', 'Hidayatullah', 'Anwar', 'Ridwan', 'Basri', 'Fauzi'];
  var LN_F = ['Nurhaliza', 'Fitriyah', 'Mufidah', 'Nisa', 'Jannah', 'Masyitoh', 'Putri', 'Kamila', 'Azzahra', 'Ulya'];
  var TEMPAT = ['PP. Al-Hidayah', 'MI Miftahul Ulum', 'TPQ Al-Ikhlas', 'MTs Darul Falah', 'PP. Raudlatul Ulum'];
  var PEND = ['Ust. Ahmad Fauzi', 'Ustzh. Nur Hidayati', 'Ust. Hasan Basri', 'Ustzh. Siti Aminah'];
  var STREAM = ['IPA 1', 'IPA 2', 'IPS 1', 'IPS 2', 'Agama'];
  var TINGKAT = { 2023: 'XII', 2024: 'XI', 2025: 'X' };
  var rows = [], seq = {};
  for (var i = 0; i < 48; i++) {
    var y = 2023 + (i % 3), male = i % 2 === 0; seq[y] = (seq[y] || 0) + 1;
    rows.push({
      nis: String(y).slice(2) + '01' + ('00' + seq[y]).slice(-3),
      nama: (male ? MALE : FEMALE)[(i >> 1) % 10] + ' ' + (male ? LN_M : LN_F)[(i * 3 + 1) % 10],
      jk: male ? 'Laki-laki' : 'Perempuan',
      kelas: TINGKAT[y] + ' ' + STREAM[i % 5], masuk: String(y),
      tempat: TEMPAT[(i * 3) % 5], pendamping: PEND[i % 4]
    });
  }

  MasterTable.init({
    rows: rows,
    cols: [
      { key: 'nis', label: 'NIS' }, { key: 'nama', label: 'Nama Lengkap' }, { key: 'jk', label: 'Jenis Kelamin' },
      { key: 'kelas', label: 'Kelas' }, { key: 'masuk', label: 'Tahun Masuk' },
      { key: 'tempat', label: 'Tempat Bertugas' }, { key: 'pendamping', label: 'Nama Guru Pendamping' }
    ],
    fields: [
      { key: 'nis', label: 'NIS', max: 15, numeric: true },
      { key: 'nama', label: 'Nama Lengkap', max: 100 },
      { key: 'jk', label: 'Jenis Kelamin', options: ['Laki-laki', 'Perempuan'] },
      { key: 'kelas', label: 'Kelas', max: 30 },
      { key: 'masuk', label: 'Tahun Masuk', max: 4, numeric: true },
      { key: 'tempat', label: 'Tempat Bertugas', max: 100 },
      { key: 'pendamping', label: 'Nama Guru Pendamping', max: 100 }
    ],
    sort: 'nis',
    strong: 'nama',
    keyText: function (r) { return 'NIS ' + r.nis; },
    itemLabel: 'guru tugas',
    filters: [
      { id: 'fNis', key: 'nis', mode: 'contains' },
      { id: 'fNama', key: 'nama', mode: 'contains' },
      { id: 'fMasuk', key: 'masuk', mode: 'equals', desc: true }
    ],
    unique: [{ key: 'nis', label: 'NIS' }],
    templateFile: 'template-guru-tugas.csv',
    exportPrefix: 'data-guru-tugas',
    title: 'Unggah data guru tugas',
    steps: [
      'Unduh template, lalu isi satu guru tugas per baris.',
      'NIS berupa angka. Jenis Kelamin diisi Laki-laki atau Perempuan (boleh L atau P).',
      'Tahun Masuk 4 digit (mis. 2025). Simpan sebagai file CSV, lalu pilih di bawah.'
    ],
    normalize: function (v) {
      var j = (v.jk || '').toLowerCase().replace(/[\s.]/g, '');
      if (['l', 'lk', 'laki-laki', 'lakilaki', 'pria'].indexOf(j) > -1) v.jk = 'Laki-laki';
      else if (['p', 'pr', 'perempuan', 'wanita'].indexOf(j) > -1) v.jk = 'Perempuan';
    },
    validate: function (v) {
      if (!/^\d{5,15}$/.test(v.nis)) return 'NIS harus angka (5–15 digit)';
      if (!v.nama || v.nama.length > 100) return 'Nama lengkap wajib diisi (maks. 100 karakter)';
      if (v.jk !== 'Laki-laki' && v.jk !== 'Perempuan') return 'Jenis kelamin harus Laki-laki atau Perempuan';
      if (!v.kelas) return 'Kelas wajib diisi';
      if (!/^20\d{2}$/.test(v.masuk)) return 'Tahun masuk harus 4 digit (mis. 2025)';
      if (!v.tempat) return 'Tempat bertugas wajib diisi';
      if (!v.pendamping) return 'Nama guru pendamping wajib diisi';
      return '';
    }
  });
})();
