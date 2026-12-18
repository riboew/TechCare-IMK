'use strict';

/* =====================================================================
   utils/dokumen.js - Utilitas Cetak Dokumen & Ekspor Rekap Excel
   ===================================================================== */

let _judulSebelumCetak = null;
let _timerPulihJudul = null;

function bersihkanNamaFile(teks, maksPanjang) {
  const maks = maksPanjang || 40;
  return String(teks || '')
    .trim()
    .replace(/[\\/:*?"<>|]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, maks);
}

function namaFileDokumen(jenis, t) {
  const prefixPeta = {
    TANDA_TERIMA: 'Tanda-Terima',
    TAGIHAN: 'Tagihan',
    KWITANSI: 'Kuitansi',
    SURAT_PENGEMBALIAN: 'Surat-Pengembalian'
  };
  const prefix = prefixPeta[jenis] || 'Dokumen';
  if (!t) return prefix;
  const nama = bersihkanNamaFile(t.pelanggan, 35);
  return [prefix, bersihkanNamaFile(t.id, 30), nama].filter(Boolean).join('_');
}

function jenisDokumenDariTiket(t, dalamModal) {
  if (dalamModal) return 'TANDA_TERIMA';
  if (!t) return null;
  if (t.status === 4) return 'TAGIHAN';
  if (t.status === 5) return 'KWITANSI';
  if (t.status === 6) return 'SURAT_PENGEMBALIAN';
  return 'TANDA_TERIMA';
}

function pasangJudulCetak(jenis, t) {
  if (_timerPulihJudul) {
    clearTimeout(_timerPulihJudul);
    _timerPulihJudul = null;
  }
  if (_judulSebelumCetak === null) {
    _judulSebelumCetak = document.title;
  }
  document.title = namaFileDokumen(jenis, t);
}

function pulihkanJudulCetak() {
  if (_timerPulihJudul) {
    clearTimeout(_timerPulihJudul);
    _timerPulihJudul = null;
  }
  if (_judulSebelumCetak !== null) {
    document.title = _judulSebelumCetak;
    _judulSebelumCetak = null;
  }
}

function cetakDokumen(jenis, t) {
  let modalCetak = false;

  if (jenis === 'TANDA_TERIMA' && !(state.modal && state.modal.jenis === 'TANDA_TERIMA')) {
    if (!t) return;
    state.modalFokusAsal = document.activeElement;
    state.modal = { jenis: 'TANDA_TERIMA', tiketId: t.id };
    state.modalDraft = null;
    gambarModal();
    modalCetak = true;
  }

  let modalSudahDitutup = false;
  const selesai = () => {
    if (!modalCetak || modalSudahDitutup) return;
    modalSudahDitutup = true;
    state.modal = null;
    state.modalDraft = null;
    gambarModal();
    const asal = state.modalFokusAsal;
    state.modalFokusAsal = null;
    if (asal && document.contains(asal) && typeof asal.focus === 'function') {
      asal.focus({ preventScroll: true });
    }
  };

  pasangJudulCetak(jenis, t);
  window.addEventListener('afterprint', () => { selesai(); pulihkanJudulCetak(); }, { once: true });
  try {
    window.print();
  } finally {
    _timerPulihJudul = setTimeout(() => { selesai(); pulihkanJudulCetak(); }, 1500);
  }
}

/* ---------- Utilitas Ekspor Excel (.xlsx) Multi-Sheet ---------- */

function formatTanggalIsoMenit(d) {
  if (!d) return '';
  const t = d instanceof Date ? d : new Date(d);
  if (Number.isNaN(t.getTime())) return '';
  return `${t.getFullYear()}-${pad(t.getMonth() + 1, 2)}-${pad(t.getDate(), 2)} ${pad(t.getHours(), 2)}:${pad(t.getMinutes(), 2)}`;
}

function tanggalSelesaiAtauBatal(t) {
  if (!t) return '';
  const log = Array.isArray(t.log) ? t.log : [];
  if (t.status === 5) {
    const logLunas = log.filter(x => x.status === 5).pop();
    return (t.pembayaran && t.pembayaran.pada) || (logLunas && logLunas.pada) || t.selesaiPada || t.dibuatPada;
  }
  if (t.status === 6) {
    const logBatal = log.filter(x => x.status === 6).pop();
    return (logBatal && logBatal.pada) || t.dibatalkanPada || t.selesaiPada || t.dibuatPada;
  }
  return t.dibuatPada;
}

function keteranganFilterExcel(filter, cari) {
  const f = filter || {};
  const bagian = [];
  if (f.tahun) {
    const bulanNama = ['', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    if (f.bulan && f.tanggal) {
      bagian.push(`Periode: ${f.tanggal} ${bulanNama[Number(f.bulan)] || f.bulan} ${f.tahun}`);
    } else if (f.bulan) {
      bagian.push(`Periode: ${bulanNama[Number(f.bulan)] || f.bulan} ${f.tahun}`);
    } else {
      bagian.push(`Periode: Tahun ${f.tahun}`);
    }
  } else {
    bagian.push('Periode: Semua waktu');
  }
  bagian.push(`Status: ${f.status === '5' ? 'Selesai & Lunas' : f.status === '6' ? 'Dibatalkan' : 'Semua'}`);
  if (cari) bagian.push(`Pencarian: "${cari}"`);
  bagian.push(`Diekspor: ${formatTanggalIsoMenit(new Date())}`);
  return bagian.join(' | ');
}

function namaFileRekapExcel(filter, cari) {
  const f = filter || {};
  let periode = 'Semua';
  if (f.tahun) {
    periode = f.tahun;
    if (f.bulan) {
      periode += `-${pad(f.bulan, 2)}`;
      if (f.tanggal) periode += `-${pad(f.tanggal, 2)}`;
    }
  } else {
    const kini = new Date();
    periode = `Semua_${kini.getFullYear()}-${pad(kini.getMonth() + 1, 2)}-${pad(kini.getDate(), 2)}`;
  }

  const statusTag = f.status === '5' ? 'Lunas' : f.status === '6' ? 'Dibatalkan' : '';
  const cariSlug = cari ? bersihkanNamaFile(cari, 20) : '';
  return `${['Rekap-Riwayat-TechCare', periode, statusTag, cariSlug].filter(Boolean).join('_')}.xlsx`;
}

function unduhBlobFile(namaFile, bytes, mimeType) {
  const blob = new Blob([bytes], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = namaFile;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    URL.revokeObjectURL(url);
    if (link.parentNode) link.remove();
  }, 250);
}

function kepalaSheetExcel(judul, subjudul, header, lebarMin) {
  // Tambah ruang untuk font 12pt dan panah AutoFilter agar judul kolom tidak terpotong.
  const lebarKolom = header.map((h, i) => Math.max(lebarMin[i] || 18, h.length + 6));
  const kolAkhir = hurufKolomXlsx(header.length - 1);
  const baris = [
    { tinggi: 34, sel: [{ v: judul, s: 1 }] },
    { tinggi: 22, sel: [{ v: subjudul, s: 2 }] },
    { tinggi: 8, sel: [{ v: '', s: 0 }] },
    { tinggi: 30, sel: header.map(h => ({ v: h, s: 3 })) }
  ];
  return {
    lebarKolom,
    baris,
    merges: [`A1:${kolAkhir}1`, `A2:${kolAkhir}2`],
    kolAkhir
  };
}

function labelStatusTiket(status) {
  return (typeof STATUS !== 'undefined' && STATUS[status]) ? STATUS[status].label : String(status || '');
}

function bangunSheetRekapTransaksi(daftar, judulToko, infoFilter) {
  const header = [
    'No. Tiket', 'Tgl Masuk', 'Tgl Selesai', 'Status',
    'Metode Bayar', 'Pelanggan', 'Subtotal Sparepart', 'Subtotal Jasa', 'Total Lunas'
  ];
  const sheet = kepalaSheetExcel(
    `${judulToko}: Rekap Transaksi`,
    infoFilter,
    header,
    [21, 21, 21, 18, 18, 24, 24, 20, 20]
  );

  let sumSp = 0;
  let sumJasa = 0;
  let sumLunas = 0;
  let jmlLunas = 0;
  let jmlBatal = 0;

  daftar.forEach((t, idx) => {
    const biaya = hitungTotal(t.items);
    const isLunas = t.status === 5;
    const sp = isLunas ? biaya.sparepart : 0;
    const jasa = isLunas ? biaya.jasa : 0;
    const lunas = isLunas ? biaya.total : 0;

    sumSp += sp;
    sumJasa += jasa;
    sumLunas += lunas;
    if (isLunas) jmlLunas++;
    if (t.status === 6) jmlBatal++;

    const sTeks = idx % 2 === 1 ? 5 : 4;
    const sAngka = idx % 2 === 1 ? 7 : 6;
    sheet.baris.push({
      tinggi: 24,
      sel: [
        { v: t.id, s: sTeks },
        { v: formatTanggalIsoMenit(t.dibuatPada), s: sTeks },
        { v: formatTanggalIsoMenit(tanggalSelesaiAtauBatal(t)), s: sTeks },
        { v: labelStatusTiket(t.status), s: sTeks },
        { v: isLunas ? ((t.pembayaran && t.pembayaran.metode) || 'Tunai') : '-', s: sTeks },
        { v: t.pelanggan || '', s: sTeks },
        { v: sp, s: sAngka },
        { v: jasa, s: sAngka },
        { v: lunas, s: sAngka }
      ]
    });
  });

  const awal = 5;
  const akhir = awal + daftar.length - 1;
  sheet.baris.push({
    tinggi: 30,
    sel: [
      { v: 'TOTAL', s: 8 },
      { v: '', s: 8 },
      { v: '', s: 8 },
      { v: `${daftar.length} tiket`, s: 8 },
      { v: `${jmlLunas} lunas, ${jmlBatal} batal`, s: 8 },
      { v: '', s: 8 },
      { f: `SUM(G${awal}:G${akhir})`, v: sumSp, s: 9 },
      { f: `SUM(H${awal}:H${akhir})`, v: sumJasa, s: 9 },
      { f: `SUM(I${awal}:I${akhir})`, v: sumLunas, s: 9 }
    ]
  });

  return {
    namaSheet: 'Rekap Transaksi',
    lebarKolom: sheet.lebarKolom,
    baris: sheet.baris,
    freezeBaris: 4,
    filterRange: `A4:${sheet.kolAkhir}${akhir}`,
    merges: sheet.merges
  };
}

function bangunSheetDetailTiket(daftar, judulToko, infoFilter) {
  const header = [
    'No. Tiket', 'Pelanggan', 'Nomor WhatsApp', 'Kategori',
    'Unit', 'No. Seri', 'Keperluan', 'Estimasi Batal', 'Alasan Batal'
  ];
  const sheet = kepalaSheetExcel(
    `${judulToko}: Detail Tiket & Unit`,
    infoFilter,
    header,
    [21, 24, 19, 16, 28, 16, 26, 20, 40]
  );

  let sumBatal = 0;
  daftar.forEach((t, idx) => {
    const isBatal = t.status === 6;
    const estBatal = isBatal ? hitungTotal(t.items).total : 0;
    sumBatal += estBatal;

    const sTeks = idx % 2 === 1 ? 5 : 4;
    const sAngka = idx % 2 === 1 ? 7 : 6;
    const barisAlasan = isBatal && t.alasanBatal ? Math.ceil(t.alasanBatal.length / 32) : 1;

    sheet.baris.push({
      tinggi: Math.max(24, barisAlasan * 18 + 6),
      sel: [
        { v: t.id, s: sTeks },
        { v: t.pelanggan || '', s: sTeks },
        { v: t.wa || '', s: sTeks },
        { v: t.kategori || '', s: sTeks },
        { v: unitLengkap(t), s: sTeks },
        { v: t.seri || '-', s: sTeks },
        { v: t.keperluan || '', s: sTeks },
        { v: estBatal, s: sAngka },
        { v: isBatal ? (t.alasanBatal || '') : '', s: sTeks }
      ]
    });
  });

  const awal = 5;
  const akhir = awal + daftar.length - 1;
  sheet.baris.push({
    tinggi: 30,
    sel: [
      { v: 'TOTAL', s: 8 },
      { v: `${daftar.length} tiket`, s: 8 },
      { v: '', s: 8 },
      { v: '', s: 8 },
      { v: '', s: 8 },
      { v: '', s: 8 },
      { v: '', s: 8 },
      { f: `SUM(H${awal}:H${akhir})`, v: sumBatal, s: 9 },
      { v: '', s: 8 }
    ]
  });

  return {
    namaSheet: 'Detail Tiket',
    lebarKolom: sheet.lebarKolom,
    baris: sheet.baris,
    freezeBaris: 4,
    filterRange: `A4:${sheet.kolAkhir}${akhir}`,
    merges: sheet.merges
  };
}

function bangunSheetRincianItem(daftar, judulToko, infoFilter) {
  const header = ['No. Tiket', 'Pelanggan', 'Status Tiket', 'Jenis', 'Deskripsi Item', 'Biaya'];
  const sheet = kepalaSheetExcel(
    `${judulToko}: Rincian Item Biaya`,
    infoFilter,
    header,
    [21, 24, 19, 16, 40, 20]
  );

  let barisItem = 0;
  let sumBiaya = 0;

  daftar.forEach((t) => {
    const items = Array.isArray(t.items) ? t.items : [];
    const stLabel = labelStatusTiket(t.status);
    items.forEach((it) => {
      const harga = Math.trunc(Number(it.harga) || 0);
      sumBiaya += harga;
      const sTeks = barisItem % 2 === 1 ? 5 : 4;
      const sAngka = barisItem % 2 === 1 ? 7 : 6;
      barisItem++;

      sheet.baris.push({
        tinggi: 24,
        sel: [
          { v: t.id, s: sTeks },
          { v: t.pelanggan || '', s: sTeks },
          { v: stLabel, s: sTeks },
          { v: it.jenis || 'Sparepart', s: sTeks },
          { v: it.nama || '(tanpa nama)', s: sTeks },
          { v: harga, s: sAngka }
        ]
      });
    });
  });

  if (barisItem === 0) {
    sheet.baris.push({
      tinggi: 24,
      sel: [
        { v: '-', s: 4 },
        { v: '', s: 4 },
        { v: '', s: 4 },
        { v: '', s: 4 },
        { v: 'Belum ada rincian item pada filter ini.', s: 4 },
        { v: 0, s: 6 }
      ]
    });
    barisItem = 1;
  }

  const awal = 5;
  const akhir = awal + barisItem - 1;
  sheet.baris.push({
    tinggi: 30,
    sel: [
      { v: 'TOTAL', s: 8 },
      { v: `${barisItem} item`, s: 8 },
      { v: '', s: 8 },
      { v: '', s: 8 },
      { v: '', s: 8 },
      { f: `SUM(F${awal}:F${akhir})`, v: sumBiaya, s: 9 }
    ]
  });

  return {
    namaSheet: 'Rincian Item',
    lebarKolom: sheet.lebarKolom,
    baris: sheet.baris,
    freezeBaris: 4,
    filterRange: `A4:${sheet.kolAkhir}${akhir}`,
    merges: sheet.merges
  };
}

function eksporExcelRiwayat(daftar, filter, cari) {
  if (!Array.isArray(daftar) || daftar.length === 0) return false;

  const judulToko = (typeof STORE !== 'undefined' && STORE.namaLengkap) ? STORE.namaLengkap : 'TechCare Electronics';
  const infoFilter = keteranganFilterExcel(filter, cari);

  const bytes = bangunWorkbookXlsx([
    bangunSheetRekapTransaksi(daftar, judulToko, infoFilter),
    bangunSheetDetailTiket(daftar, judulToko, infoFilter),
    bangunSheetRincianItem(daftar, judulToko, infoFilter)
  ]);

  const namaFile = namaFileRekapExcel(filter, cari);
  unduhBlobFile(
    namaFile,
    bytes,
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
  return namaFile;
}
