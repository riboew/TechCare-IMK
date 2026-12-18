'use strict';

/* =====================================================================
   wa.js - Nomor WhatsApp dan template pesan
   ===================================================================== */

function digitSaja(teks) {
  return String(teks || '').replace(/\D/g, '');
}


function waValid(teks) {
  return digitSaja(teks).length >= 10;
}


function waUntukLink(teks) {
  const d = digitSaja(teks);
  if (!d) return '';
  if (d.startsWith('62')) return d;
  if (d.startsWith('0')) return '62' + d.slice(1);
  return d;
}


function templateTandaTerima(t) {
  const pesan =
`Halo Kak ${namaDepan(t.pelanggan)}, unit ${unitLengkap(t)} dengan nomor tiket ${t.id}
sudah kami terima untuk keperluan ${t.keperluan}.

Keluhan: ${t.masalah}

Kami kabari lagi setelah diagnosa selesai. Terima kasih!
- ${STORE.namaLengkap}`;
  return { nomor: waUntukLink(t.wa), pesan };
}


function templateEstimasi(t) {
  const daftar = (t.items || [])
    .filter(it => (it.nama || '').trim() !== '' || (Number(it.harga) || 0) > 0)
    .map(it => `- ${(it.nama || '(tanpa nama)').trim()}: ${formatRupiah(it.harga)}`)
    .join('\n');
  const pesan =
`Halo Kak ${namaDepan(t.pelanggan)}, unit ${unitLengkap(t)} (${t.id}) sudah kami periksa.

Rincian perbaikan:
${daftar || '- (belum ada rincian)'}

Total estimasi: ${formatRupiah(hitungTotal(t.items).total)}

Apakah disetujui untuk dikerjakan?
- ${STORE.namaLengkap}`;
  return { nomor: waUntukLink(t.wa), pesan };
}


function templateSiapDiambil(t) {
  const pesan =
`Halo Kak ${namaDepan(t.pelanggan)}, kabar baik! Unit ${unitLengkap(t)} (${t.id}) sudah
SELESAI dan siap diambil di counter kami.

Total biaya: ${formatRupiah(hitungTotal(t.items).total)}

Mohon tunjukkan pesan ini saat pengambilan. Terima kasih!
- ${STORE.namaLengkap}`;
  return { nomor: waUntukLink(t.wa), pesan };
}


function templateKwitansi(t) {
  const daftar = (t.items || [])
    .filter(it => (it.nama || '').trim() !== '' || (Number(it.harga) || 0) > 0)
    .map(it => `- ${(it.nama || '(tanpa nama)').trim()}: ${formatRupiah(it.harga)}`)
    .join('\n');
  const pesan =
`Halo Kak ${namaDepan(t.pelanggan)}, berikut kuitansi servis unit ${unitLengkap(t)}
dengan nomor tiket ${t.id}.

Rincian perbaikan:
${daftar || '- (belum ada rincian)'}

Total: ${formatRupiah(hitungTotal(t.items).total)}

Terima kasih sudah mempercayakan unitnya ke kami.
- ${STORE.namaLengkap}`;
  return { nomor: waUntukLink(t.wa), pesan };
}


function templateWA(jenis, tiket) {
  if (jenis === 'tanda-terima') return templateTandaTerima(tiket);
  if (jenis === 'estimasi') return templateEstimasi(tiket);
  if (jenis === 'siap-diambil') return templateSiapDiambil(tiket);
  if (jenis === 'kwitansi') return templateKwitansi(tiket);
  return null;
}
