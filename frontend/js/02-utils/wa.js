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


/* Daftar biaya versi WhatsApp: bernomor supaya tiap item mudah disebut
   pelanggan saat balasan. Item kosong tetap dapat kalimat yang jelas. */
function daftarRincianWA(items) {
  const baris = (items || [])
    .filter(it => (it.nama || '').trim() !== '' || (Number(it.harga) || 0) > 0)
    .map((it, i) => `${i + 1}. ${(it.nama || '(tanpa nama)').trim()}: ${formatRupiah(it.harga)}`);
  return baris.length ? baris.join('\n') : 'Belum ada rincian biaya.';
}


function templateTandaTerima(t) {
  const pesan =
`Halo Kak ${namaDepan(t.pelanggan)}, unit ${unitLengkap(t)} sudah kami terima yaa.

Nomor tiket: ${t.id}
Keperluan: ${t.keperluan}
Keluhan: ${t.masalah}

Kami kabari lagi setelah diagnosa selesai, ya.

Salam hangat,
${STORE.namaLengkap} :)`;
  return { nomor: waUntukLink(t.wa), pesan };
}


function templateEstimasi(t) {
  const pesan =
`Halo Kak ${namaDepan(t.pelanggan)}, unit ${unitLengkap(t)} kamu sudah kami periksa yaa.

Nomor tiket: ${t.id}

*Rincian biaya*
${daftarRincianWA(t.items)}
*Total estimasi: ${formatRupiah(hitungTotal(t.items).total)}*

Bagaimana, disetujui untuk dikerjakan? Kalau ada yang mau ditanyakan, tanya saja ya, Kak.
Kalau sudah oke, cukup balas pesan ini ya. Unitnya langsung kami kerjakan.

Salam hangat,
${STORE.namaLengkap} :)`;
  return { nomor: waUntukLink(t.wa), pesan };
}


function templateSiapDiambil(t) {
  const pesan =
`Halo Kak ${namaDepan(t.pelanggan)}, unit ${unitLengkap(t)} sudah selesai dan siap diambil di counter kami yaa.

Nomor tiket: ${t.id}

*Total biaya: ${formatRupiah(hitungTotal(t.items).total)}*

Mohon tunjukkan pesan ini saat pengambilan ya, Kak.

Salam hangat,
${STORE.namaLengkap} :)`;
  return { nomor: waUntukLink(t.wa), pesan };
}


function templateKwitansi(t) {
  const pesan =
`Halo Kak ${namaDepan(t.pelanggan)}, berikut kuitansi servis unit ${unitLengkap(t)} yaa.

Nomor tiket: ${t.id}

*Rincian biaya*
${daftarRincianWA(t.items)}
*Total: ${formatRupiah(hitungTotal(t.items).total)}*

Terima kasih sudah mempercayakan unitnya ke kami, Kak.

Salam hangat,
${STORE.namaLengkap} :)`;
  return { nomor: waUntukLink(t.wa), pesan };
}


function templateWA(jenis, tiket) {
  if (jenis === 'tanda-terima') return templateTandaTerima(tiket);
  if (jenis === 'estimasi') return templateEstimasi(tiket);
  if (jenis === 'siap-diambil') return templateSiapDiambil(tiket);
  if (jenis === 'kwitansi') return templateKwitansi(tiket);
  return null;
}
