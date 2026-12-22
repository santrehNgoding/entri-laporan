// pengaturan-admin.js — profil admin (foto, identitas) dan penambahan admin baru.
// Prototipe: disimpan di localStorage (kata sandi TIDAK disimpan). Di Laravel: kata sandi di-hash (Hash::make),
// foto disimpan di storage dan divalidasi ulang di server, serta username/email dicek unik di database.
(function () {
  'use strict';
  var S = AdminState, $ = function (id) { return document.getElementById(id); };
  var ic = function (n) { return '<svg class="ic"><use href="#i-' + n + '"/></svg>'; };
  var esc = function (v) { return String(v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, HP = /^\+?[0-9][0-9\-\s]{6,18}$/, USER = /^[a-z0-9._]{4,30}$/;

  var profil = Object.assign({ nama: 'Admin Utama', jabatan: 'Administrator', username: 'admin', email: 'admin@example.com', hp: '', foto: '' }, S.get('adminProfil', {}) || {});
  var admins = S.get('adminList', [{ nama: 'Siti Rahmawati', username: 'siti.rahmawati', email: 'siti@example.com', hp: '081234567890' }]);
  if (!Array.isArray(admins)) admins = [];
  var dlg = $('dlg');

  function saveProfil() { S.set('adminProfil', profil); S.applyProfile(); }
  function taken(field, val, exceptSelf) {
    val = val.toLowerCase();
    var all = (exceptSelf ? [] : [profil]).concat(admins);
    return all.some(function (a) { return String(a[field] || '').toLowerCase() === val; });
  }
  function showErr(id, msgs) { var b = $(id); if (msgs.length) { b.innerHTML = msgs.map(esc).join('<br>'); b.classList.add('show'); } else { b.textContent = ''; b.classList.remove('show'); } }

  // ---------- tampilan ----------
  function renderProfile() {
    var av = $('pAvatar');
    if (S.fotoOk(profil.foto)) { av.style.backgroundImage = 'url("' + profil.foto + '")'; av.textContent = ''; }
    else { av.style.backgroundImage = ''; av.textContent = S.initials(profil.nama); }
    $('pName').textContent = profil.nama; $('pRole').textContent = profil.jabatan || 'Administrator';
    $('photoDel').disabled = !S.fotoOk(profil.foto);
    ['nama', 'jabatan', 'username', 'email', 'hp'].forEach(function (k) { $('p_' + k).value = profil[k] || ''; });
  }
  function renderAdmins() {
    var all = [{ nama: profil.nama, username: profil.username, email: profil.email, hp: profil.hp, self: true }].concat(admins);
    $('rows').innerHTML = all.map(function (a, i) {
      return '<tr><td>' + (i + 1) + '</td><td><strong>' + esc(a.nama) + '</strong>' + (a.self ? ' <span class="badge badge-disetujui">Anda</span>' : '') + '</td>' +
        '<td>' + esc(a.username) + '</td><td>' + esc(a.email) + '</td><td>' + (a.hp ? esc(a.hp) : '—') + '</td></tr>';
    }).join('');
    $('total').textContent = 'Total ' + all.length + ' admin';
  }

  // ---------- foto profil ----------
  function processPhoto(file, cb) {
    if (['image/jpeg', 'image/png', 'image/webp'].indexOf(file.type) < 0) return cb('Format foto harus JPG, PNG, atau WebP.');
    if (file.size > 2 * 1024 * 1024) return cb('Ukuran foto maksimal 2 MB.');
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      var s = Math.min(img.width, img.height), c = document.createElement('canvas');
      c.width = c.height = 256;
      c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 256, 256);   // potong persegi, kecilkan
      URL.revokeObjectURL(url); cb(null, c.toDataURL('image/jpeg', 0.85));                                  // olah ulang → buang metadata & isi aneh
    };
    img.onerror = function () { URL.revokeObjectURL(url); cb('File foto tidak dapat dibaca.'); };
    img.src = url;
  }
  $('photo').addEventListener('change', function () {
    var f = this.files[0], input = this; if (!f) return;
    processPhoto(f, function (err, data) {
      input.value = '';
      if (err) { showErr('photoErr', [err]); return; }
      showErr('photoErr', []); profil.foto = data; saveProfil(); renderProfile(); S.toast('Foto profil diperbarui.');
    });
  });
  $('photoDel').addEventListener('click', function () { profil.foto = ''; saveProfil(); renderProfile(); showErr('photoErr', []); S.toast('Foto profil dihapus.'); });

  // ---------- identitas ----------
  $('idForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = {}, msgs = [];
    ['nama', 'jabatan', 'username', 'email', 'hp'].forEach(function (k) { v[k] = $('p_' + k).value.trim(); });
    v.username = v.username.toLowerCase();
    if (v.nama.length < 3 || v.nama.length > 100) msgs.push('Nama lengkap 3–100 karakter.');
    if (v.jabatan.length > 60) msgs.push('Jabatan maksimal 60 karakter.');
    if (!USER.test(v.username)) msgs.push('Username 4–30 karakter: huruf kecil, angka, titik, atau garis bawah.');
    else if (admins.some(function (a) { return a.username.toLowerCase() === v.username; })) msgs.push('Username "' + v.username + '" sudah dipakai admin lain.');
    if (!EMAIL.test(v.email) || v.email.length > 100) msgs.push('Email tidak valid.');
    else if (admins.some(function (a) { return a.email.toLowerCase() === v.email.toLowerCase(); })) msgs.push('Email ' + v.email + ' sudah dipakai admin lain.');
    if (v.hp && !HP.test(v.hp)) msgs.push('Nomor HP hanya angka (7–20 karakter).');
    showErr('idErr', msgs);
    if (msgs.length) return;
    Object.assign(profil, v); saveProfil(); renderProfile(); renderAdmins(); S.toast('Profil berhasil disimpan.');
  });

  // ---------- tambah admin ----------
  function field(id, label, type, extra) {
    return '<div class="field"><label for="' + id + '">' + label + '</label><input type="' + type + '" id="' + id + '" name="' + id + '" ' + (extra || '') + ' autocomplete="off"></div>';
  }
  $('btnAdd').addEventListener('click', function () {
    dlg.innerHTML =
      '<form id="entryForm" novalidate>' +
      '<div class="dlg-head"><h3 id="dlgTitle">Tambah admin baru</h3><button type="button" class="icon-btn" id="dlgX" aria-label="Tutup">' + ic('close') + '</button></div>' +
      '<div class="dlg-body"><div class="form-grid">' +
        field('a_nama', 'Nama lengkap', 'text', 'maxlength="100"') + field('a_username', 'Username', 'text', 'maxlength="30"') +
        field('a_email', 'Email', 'text', 'maxlength="100" inputmode="email"') +
        field('a_hp', 'Nomor HP / WhatsApp <span class="opt">(opsional)</span>', 'text', 'maxlength="20" inputmode="numeric"') +
        field('a_pass', 'Kata sandi', 'password', 'maxlength="72"') + field('a_pass2', 'Ulangi kata sandi', 'password', 'maxlength="72"') +
      '</div><p class="hint">Kata sandi minimal 8 karakter dan memuat huruf serta angka. Admin baru dapat mengganti kata sandinya setelah masuk.</p>' +
      '<div class="alert" id="formErr" role="alert"></div></div>' +
      '<div class="dlg-foot"><button type="button" class="btn-ghost" id="dlgClose">Batal</button><button type="submit" class="btn btn-fit">Simpan admin</button></div></form>';
    dlg.showModal(); $('a_nama').focus();
  });
  dlg.addEventListener('submit', function (e) {
    if (e.target.id !== 'entryForm') return;
    e.preventDefault();
    var g = function (id) { return $(id).value; }, msgs = [];
    var v = { nama: g('a_nama').trim(), username: g('a_username').trim().toLowerCase(), email: g('a_email').trim(), hp: g('a_hp').trim() };
    var pw = g('a_pass'), pw2 = g('a_pass2');
    if (v.nama.length < 3 || v.nama.length > 100) msgs.push('Nama lengkap 3–100 karakter.');
    if (!USER.test(v.username)) msgs.push('Username 4–30 karakter: huruf kecil, angka, titik, atau garis bawah.');
    else if (taken('username', v.username)) msgs.push('Username "' + v.username + '" sudah dipakai.');
    if (!EMAIL.test(v.email) || v.email.length > 100) msgs.push('Email tidak valid.');
    else if (taken('email', v.email)) msgs.push('Email ' + v.email + ' sudah dipakai.');
    if (v.hp && !HP.test(v.hp)) msgs.push('Nomor HP hanya angka (7–20 karakter).');
    if (pw.length < 8 || pw.length > 72 || !/[A-Za-z]/.test(pw) || !/\d/.test(pw)) msgs.push('Kata sandi 8–72 karakter dan memuat huruf serta angka.');
    else if (pw !== pw2) msgs.push('Pengulangan kata sandi tidak sama.');
    showErr('formErr', msgs);
    if (msgs.length) return;
    admins.push(v); S.set('adminList', admins);   // kata sandi sengaja tidak disimpan di prototipe
    renderAdmins(); dlg.close(); S.toast('Admin ' + v.nama + ' ditambahkan.');
  });
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('#dlgX') || e.target.closest('#dlgClose')) dlg.close(); });

  renderProfile(); renderAdmins();
})();
