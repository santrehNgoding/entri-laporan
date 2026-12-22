// dashboard.js — mengisi dasbor admin dari satu objek data.
// Di Laravel: objek DATA diisi dari controller, mis. const DATA = @json($ringkasan);
var DATA = {
  tahun: '2026/2027',
  guruTugas: 120, lakiLaki: 68, perempuan: 52,
  pondok: 18, pendamping: 24,
  laporan: [
    { nama: 'Laporan 1', sudah: 96 },
    { nama: 'Laporan 2', sudah: 71 },
    { nama: 'Laporan 3', sudah: 38 }
  ]
};

var $ = function (id) { return document.getElementById(id); };
var ICON = function (n) { return '<svg class="ic"><use href="#i-' + n + '"/></svg>'; };

// tanggal & tahun pelajaran
var tahunAktif = AdminState.get('tahunAktif', DATA.tahun) || 'belum ada yang aktif';
$('tahun').textContent = tahunAktif;
$('heroTahun').textContent = 'Tahun pelajaran ' + tahunAktif;

// banner: ringkasan laporan terbaru
var last = DATA.laporan[DATA.laporan.length - 1];
$('heroText').textContent = last.sudah + ' dari ' + DATA.guruTugas + ' guru tugas sudah mengirim ' + last.nama.toLowerCase() + '.';

// kartu statistik
var cards = [
  { ico: '',  icon: 'users',     label: 'Total guru tugas',   val: DATA.guruTugas },
  { ico: 'm', icon: 'user',      label: 'Laki-laki',          val: DATA.lakiLaki },
  { ico: 'o', icon: 'user',      label: 'Perempuan',          val: DATA.perempuan },
  { ico: '',  icon: 'building',  label: 'Pondok / lembaga',   val: DATA.pondok },
  { ico: 'm', icon: 'usercheck', label: 'Pendamping',         val: DATA.pendamping }
];
$('stats').innerHTML = cards.map(function (c) {
  return '<div class="card stat"><div class="ico ' + c.ico + '">' + ICON(c.icon) + '</div><p>' + c.label + '</p><strong>' + c.val + '</strong></div>';
}).join('');

// grafik batang: sudah vs belum per laporan
$('cols').innerHTML = DATA.laporan.map(function (l) {
  var no = DATA.guruTugas - l.sudah;
  var hOk = (l.sudah / DATA.guruTugas) * 100, hNo = (no / DATA.guruTugas) * 100;
  return '<div class="col" title="' + l.nama + ': ' + l.sudah + ' sudah, ' + no + ' belum">' +
    '<div class="no" style="height:' + hNo + '%">' + (hNo > 8 ? no : '') + '</div>' +
    '<div class="ok" style="height:' + hOk + '%">' + (hOk > 8 ? l.sudah : '') + '</div></div>';
}).join('');
$('labels').innerHTML = DATA.laporan.map(function (l) { return '<span>' + l.nama + '</span>'; }).join('');

// donat per laporan
$('pick').innerHTML = DATA.laporan.map(function (l, i) { return '<option value="' + i + '">' + l.nama + '</option>'; }).join('');
$('pick').value = DATA.laporan.length - 1;
function drawDonut() {
  var l = DATA.laporan[$('pick').value];
  var pct = Math.round((l.sudah / DATA.guruTugas) * 100);
  $('donut').style.background = 'conic-gradient(#003007 0 ' + pct + '%, #F96300 ' + pct + '% 100%)';
  $('pct').textContent = pct + '%';
  $('nOk').textContent = l.sudah + ' guru tugas';
  $('nNo').textContent = (DATA.guruTugas - l.sudah) + ' guru tugas';
}
$('pick').addEventListener('change', drawDonut);
drawDonut();


// topbar & kartu statistik menempel saat scroll; beri latar hanya saat menempel
var tbar = document.querySelector('.topbar'), stats = $('stats');
function onScroll() {
  stats.classList.toggle('stuck', stats.getBoundingClientRect().top <= tbar.offsetHeight + 1 && getComputedStyle(stats).position === 'sticky');
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();
