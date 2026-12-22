// shell.js — perilaku kerangka halaman: tanggal, tahun aktif, profil admin di topbar, sidebar HP, topbar sticky.
// AdminState menyimpan data prototipe di localStorage browser. Di Laravel: ganti dengan data dari database/sesi.
(function () {
  var $ = function (id) { return document.getElementById(id); };

  var S = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    toast: function (msg) {
      var t = $('toast');
      if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
      t.textContent = msg; t.classList.add('show');
      clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 3200);
    },
    initials: function (n) {
      return String(n || '').trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join('').toUpperCase() || 'AD';
    },
    // foto hanya diterima bila berupa data JPEG hasil olahan halaman profil
    fotoOk: function (f) { return /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(f || ''); },
    applyProfile: function () {
      if (document.body.dataset.role && document.body.dataset.role !== 'admin') return;   // identitas pendamping ditulis di halamannya
      var av = document.querySelector('.me .avatar'); if (!av) return;
      var p = S.get('adminProfil', null) || {};
      var strong = document.querySelector('.me strong'), span = document.querySelector('.me span');
      if (p.nama && strong) strong.textContent = p.nama;
      if (span) span.textContent = p.jabatan || 'Administrator';
      if (S.fotoOk(p.foto)) {
        av.style.backgroundImage = 'url("' + p.foto + '")'; av.style.backgroundSize = 'cover'; av.style.backgroundPosition = 'center'; av.textContent = '';
      } else { av.style.backgroundImage = ''; av.textContent = S.initials(p.nama || 'Admin Utama'); }
    },
    applyTahun: function () {
      var th = $('tahun'); if (!th) return;
      th.textContent = S.get('tahunAktif', '2026/2027') || 'belum ada yang aktif';
    }
  };
  window.AdminState = S;

  var t = $('today');
  if (t) t.textContent = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  S.applyTahun();
  S.applyProfile();

  var tb = document.querySelector('.topbar');
  if (tb) {
    var f = function () { tb.classList.toggle('stuck', window.scrollY > 4); };
    window.addEventListener('scroll', f, { passive: true });
    f();
  }

  var sb = $('sidebar'), ov = $('overlay'), mb = $('menuBtn');
  function toggle(open) { sb.classList.toggle('open', open); ov.classList.toggle('show', open); }
  if (mb && sb && ov) {
    mb.addEventListener('click', function () { toggle(true); });
    ov.addEventListener('click', function () { toggle(false); });
  }
})();
