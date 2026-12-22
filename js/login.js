// login.js — perilaku halaman login.

// tampilkan / sembunyikan kata sandi
var pw = document.getElementById('password');
var tg = document.getElementById('toggle');
tg.addEventListener('click', function () {
  var show = pw.type === 'password';
  pw.type = show ? 'text' : 'password';
  tg.setAttribute('aria-label', show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
});

// validasi sederhana (prototipe); di Laravel diganti validasi server
document.getElementById('loginForm').addEventListener('submit', function (e) {
  e.preventDefault();
  var ok = this.username.value.trim() && this.password.value;
  document.getElementById('alert').classList.toggle('show', !ok);
});
