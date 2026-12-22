// sidebar.js — satu-satunya tempat daftar menu sidebar admin. Dimuat tepat setelah <aside id="sidebar"></aside>.
// Menambah halaman baru: ubah href '#' menjadi nama file halamannya. Menu aktif ditentukan otomatis dari nama file.
// Di Laravel: pindahkan ke partial Blade (resources/views/partials/sidebar.blade.php) dengan request()->routeIs().
(function () {
  var P = {
    home:     '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
    users:    '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6"/><path d="M16 4.8a3.5 3.5 0 010 6.4M18 14.4c2.2.7 3.5 2.6 3.5 5.6"/>',
    book:     '<path d="M4 4.5A2.5 2.5 0 016.5 2H20v17H6.5A2.5 2.5 0 004 21.5z"/><path d="M8 7h8"/>',
    building: '<path d="M4 21V5l8-2 8 2v16"/><path d="M9 9h.01M15 9h.01M9 13h.01M15 13h.01"/><path d="M10 21v-4h4v4"/>',
    layers:   '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    cap:      '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5"/>',
    event:    '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M9 15l2 2 4-4"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    user:     '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-7 8-7s8 3 8 7"/>',
    plus:     '<path d="M12 5v14M5 12h14"/>',
    logout:   '<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>'
  };

  // href '#' = halaman belum dibuat
  var MENUS = {
    admin: [
    { href: 'admin-dashboard.html',   label: 'Dasbor',              icon: 'home' },
    { group: 'Data master' },
    { href: 'master-guru-tugas.html', label: 'Guru tugas (siswa)',  icon: 'users' },
    { href: 'master-mapel.html',      label: 'Mata pelajaran',      icon: 'book' },
    { href: 'master-pondok.html',     label: 'Pondok / lembaga',    icon: 'building' },
    { href: 'master-unit.html',       label: 'Unit lembaga',        icon: 'layers' },
    { href: 'master-jenjang.html',    label: 'Jenjang pendidikan',  icon: 'cap' },
    { href: 'master-kegiatan.html',   label: 'Kegiatan',            icon: 'event' },
    { group: 'Pengaturan' },
    { href: 'pengaturan-tahun.html', label: 'Tahun pelajaran',     icon: 'calendar' },
    { href: 'pengaturan-admin.html', label: 'Profil & admin',      icon: 'user' }
  ],
    pendamping: [
      { href: 'pendamping-dashboard.html', label: 'Dasbor', icon: 'home' }
    ],
    guru: [
      { href: 'guru-dashboard.html',      label: 'Dasbor',            icon: 'home' },
      { href: 'guru-laporan-form.html?baru=1', label: 'Buat laporan baru', icon: 'plus' }
    ]
  };
  var KELUAR = { href: 'login.html', label: 'Keluar', icon: 'logout' };

  var esc = function (v) { return String(v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var icon = function (n) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + P[n] + '</svg>'; };
  var file = decodeURIComponent(location.pathname.split('/').pop() || '');

  function link(m) {
    var on = m.href !== '#' && m.href.split('?')[0] === file;
    return '<a href="' + esc(m.href) + '"' + (on ? ' class="active" aria-current="page"' : '') + '>' + icon(m.icon) + esc(m.label) + '</a>';
  }

  var el = document.getElementById('sidebar');
  if (!el) { console.error('sidebar.js: elemen <aside id="sidebar"> tidak ditemukan.'); return; }
  var role = MENUS[el.dataset.role] ? el.dataset.role : 'admin';   // <aside data-role="pendamping">
  var MENU = MENUS[role];
  el.innerHTML =
    '<div class="brand"><div class="brand-mark">' + icon('event') + '</div><div>Laporan Guru Tugas<small>' + ({ pendamping: 'Panel pendamping', guru: 'Panel guru tugas' }[role] || 'Panel admin') + '</small></div></div>' +
    '<nav class="nav" aria-label="Menu utama">' +
      MENU.map(function (m) { return m.group ? '<div class="nav-group">' + esc(m.group) + '</div>' : link(m); }).join('') +
    '</nav>' +
    '<div class="sidebar-foot nav">' + link(KELUAR) + '</div>';
})();
