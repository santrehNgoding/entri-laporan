// laporan-ui.js — dialog bersama: pratinjau, kirim (validasi + konfirmasi), hapus. Dipakai dasbor dan form guru tugas.
var LaporanUI = (function () {
  'use strict';
  var S = LaporanStore, dlg, hooks = {}, cur = null;
  var esc = function (v) { return String(v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ic = function (n) { return '<svg class="ic"><use href="#i-' + n + '"/></svg>'; };
  var head = function (t) { return '<div class="dlg-head"><h3 id="dlgTitle">' + t + '</h3><button type="button" class="icon-btn" id="dlgX" aria-label="Tutup">' + ic('close') + '</button></div>'; };
  var label = function (r) { return 'Laporan ke-' + r.laporanKe; };

  function open(cls, html) { dlg.className = cls || ''; dlg.innerHTML = html; dlg.showModal(); }

  function preview(r) {
    cur = r;
    var st = S.STATUS[r.status];
    var note = r.catatan && (r.status === 'revisi' || r.status === 'disetujui')
      ? '<div class="notice" style="margin:0 0 12px"><strong>Catatan pendamping:</strong> ' + esc(r.catatan) + '</div>' : '';
    open('wide', head('Pratinjau ' + label(r) + ' <span class="badge ' + st.cls + '">' + st.label + '</span>') +
      '<div class="dlg-body doc-body">' + note + '<div class="doc-wrap">' + LaporanDoc.html(r) + '</div></div>' +
      '<div class="dlg-foot"><button type="button" class="btn-ghost" id="dlgClose">Tutup</button>' +
      '<button type="button" class="btn btn-fit" id="doPrint">' + ic('download') + 'Cetak / simpan PDF</button></div>');
  }

  function submit(r) {
    cur = r;
    var errs = S.validate(r);
    if (errs.length) {
      open('', head('Laporan belum lengkap') + '<div class="dlg-body"><p>Lengkapi bagian berikut sebelum mengirim ' + esc(label(r).toLowerCase()) + ':</p>' +
        '<ul class="errs" style="max-height:260px">' + errs.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul></div>' +
        '<div class="dlg-foot"><button type="button" class="btn-ghost" id="dlgClose">Tutup</button><button type="button" class="btn btn-fit" id="goFix">Lengkapi laporan</button></div>');
      return false;
    }
    open('', head('Kirim ' + esc(label(r).toLowerCase()) + ' ke pendamping?') +
      '<div class="dlg-body"><p>Laporan akan dikirim ke <strong>' + esc(S.PROFIL.pendamping) + '</strong> untuk diperiksa. Setelah dikirim, laporan tidak dapat diubah kecuali dikembalikan pendamping untuk direvisi. Tanda tangan QR dibuat otomatis.</p>' +
      '<label class="check-pill" style="margin-top:4px"><input type="checkbox" id="agree"> Saya menyatakan isi laporan ini benar.</label></div>' +
      '<div class="dlg-foot"><button type="button" class="btn-ghost" id="dlgClose">Batal</button><button type="button" class="btn btn-fit" id="doSubmit" disabled>' + ic('send') + 'Kirim laporan</button></div>');
    return true;
  }

  function confirmDelete(r) {
    cur = r;
    open('', head('Hapus ' + esc(label(r).toLowerCase()) + '?') +
      '<div class="dlg-body"><p>Draft berikut akan dihapus permanen dan tidak dapat dikembalikan:</p><p class="del-name"><strong>' + esc(label(r)) + '</strong><span class="cell-sub">Tahun pelajaran ' + esc(r.tahun) + '</span></p></div>' +
      '<div class="dlg-foot"><button type="button" class="btn-ghost" id="dlgClose">Batal</button><button type="button" class="btn btn-fit btn-danger" id="doDelete">Hapus draft</button></div>');
  }

  function init(d, h) {
    dlg = d; hooks = h || {};
    dlg.addEventListener('change', function (e) { if (e.target.id === 'agree') { var b = dlg.querySelector('#doSubmit'); if (b) b.disabled = !e.target.checked; } });
    dlg.addEventListener('click', function (e) {
      var t = e.target;
      if (t === dlg || t.closest('#dlgX') || t.closest('#dlgClose')) { dlg.close(); return; }
      if (t.closest('#doPrint')) { LaporanDoc.print(cur); return; }
      if (t.closest('#goFix')) { dlg.close(); if (hooks.onFix) hooks.onFix(cur); return; }
      if (t.closest('#doSubmit')) {
        var b = dlg.querySelector('#agree'); if (!b || !b.checked || !cur) return;
        if (S.submit(cur.id)) { dlg.close(); if (hooks.onSubmitted) hooks.onSubmitted(cur); }
        return;
      }
      if (t.closest('#doDelete')) { if (cur && S.remove(cur.id)) { dlg.close(); if (hooks.onDeleted) hooks.onDeleted(cur); } }
    });
  }
  return { init: init, preview: preview, submit: submit, confirmDelete: confirmDelete };
})();
