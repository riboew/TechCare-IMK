'use strict';

/* =====================================================================
   utils/xlsx.js - Pembangun file Excel (.xlsx) multi-sheet offline (tanpa CDN)
   ===================================================================== */

const _CRC32_TABEL = (() => {
  const tabel = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    tabel[i] = c >>> 0;
  }
  return tabel;
})();

function hitungCrc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = _CRC32_TABEL[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function tulisU16(arr, off, val) {
  arr[off] = val & 0xff;
  arr[off + 1] = (val >>> 8) & 0xff;
}

function tulisU32(arr, off, val) {
  arr[off] = val & 0xff;
  arr[off + 1] = (val >>> 8) & 0xff;
  arr[off + 2] = (val >>> 16) & 0xff;
  arr[off + 3] = (val >>> 24) & 0xff;
}

function buatZipStore(berkas) {
  const enc = new TextEncoder();
  const bagianLokal = [];
  const bagianSentral = [];
  let offset = 0;

  const kini = new Date();
  const dosTime = ((kini.getHours() & 0x1f) << 11) | ((kini.getMinutes() & 0x3f) << 5) | ((kini.getSeconds() >> 1) & 0x1f);
  const dosDate = (((Math.max(1980, kini.getFullYear()) - 1980) & 0x7f) << 9) | (((kini.getMonth() + 1) & 0x0f) << 5) | (kini.getDate() & 0x1f);

  for (const b of berkas) {
    const namaBytes = enc.encode(b.nama);
    const isiBytes = typeof b.isi === 'string' ? enc.encode(b.isi) : b.isi;
    const crc = hitungCrc32(isiBytes);
    const ukuran = isiBytes.length;

    const lokal = new Uint8Array(30 + namaBytes.length);
    tulisU32(lokal, 0, 0x04034b50);
    tulisU16(lokal, 4, 20);
    tulisU16(lokal, 6, 0x0800);
    tulisU16(lokal, 8, 0);
    tulisU16(lokal, 10, dosTime);
    tulisU16(lokal, 12, dosDate);
    tulisU32(lokal, 14, crc);
    tulisU32(lokal, 18, ukuran);
    tulisU32(lokal, 22, ukuran);
    tulisU16(lokal, 26, namaBytes.length);
    tulisU16(lokal, 28, 0);
    lokal.set(namaBytes, 30);

    const sentral = new Uint8Array(46 + namaBytes.length);
    tulisU32(sentral, 0, 0x02014b50);
    tulisU16(sentral, 4, 20);
    tulisU16(sentral, 6, 20);
    tulisU16(sentral, 8, 0x0800);
    tulisU16(sentral, 10, 0);
    tulisU16(sentral, 12, dosTime);
    tulisU16(sentral, 14, dosDate);
    tulisU32(sentral, 16, crc);
    tulisU32(sentral, 20, ukuran);
    tulisU32(sentral, 24, ukuran);
    tulisU16(sentral, 28, namaBytes.length);
    tulisU16(sentral, 30, 0);
    tulisU16(sentral, 32, 0);
    tulisU16(sentral, 34, 0);
    tulisU16(sentral, 36, 0);
    tulisU32(sentral, 38, 0);
    tulisU32(sentral, 42, offset);
    sentral.set(namaBytes, 46);

    bagianLokal.push(lokal, isiBytes);
    bagianSentral.push(sentral);
    offset += lokal.length + isiBytes.length;
  }

  let ukuranSentral = 0;
  for (const s of bagianSentral) ukuranSentral += s.length;

  const eocd = new Uint8Array(22);
  tulisU32(eocd, 0, 0x06054b50);
  tulisU16(eocd, 4, 0);
  tulisU16(eocd, 6, 0);
  tulisU16(eocd, 8, berkas.length);
  tulisU16(eocd, 10, berkas.length);
  tulisU32(eocd, 12, ukuranSentral);
  tulisU32(eocd, 16, offset);
  tulisU16(eocd, 20, 0);

  const hasil = new Uint8Array(offset + ukuranSentral + eocd.length);
  let pos = 0;
  for (const part of bagianLokal) {
    hasil.set(part, pos);
    pos += part.length;
  }
  for (const s of bagianSentral) {
    hasil.set(s, pos);
    pos += s.length;
  }
  hasil.set(eocd, pos);
  return hasil;
}

function escXml(teks) {
  return String(teks === null || teks === undefined ? '' : teks)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function hurufKolomXlsx(indeks) {
  let n = indeks + 1;
  let hasil = '';
  while (n > 0) {
    const sisa = (n - 1) % 26;
    hasil = String.fromCharCode(65 + sisa) + hasil;
    n = Math.floor((n - 1) / 26);
  }
  return hasil;
}

function selXml(ref, sel) {
  const gaya = sel && sel.s !== undefined ? ` s="${sel.s}"` : '';
  if (!sel || sel.v === null || sel.v === undefined || sel.v === '') {
    return `<c r="${ref}"${gaya}/>`;
  }
  if (sel.f) {
    const nilai = Number.isFinite(Number(sel.v)) ? `<v>${Math.trunc(Number(sel.v))}</v>` : '';
    return `<c r="${ref}"${gaya}><f>${escXml(sel.f)}</f>${nilai}</c>`;
  }
  if (typeof sel.v === 'number' && Number.isFinite(sel.v)) {
    return `<c r="${ref}"${gaya}><v>${sel.v}</v></c>`;
  }
  return `<c r="${ref}" t="inlineStr"${gaya}><is><t xml:space="preserve">${escXml(sel.v)}</t></is></c>`;
}

function xmlStylesXlsx() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <numFmts count="1">
    <numFmt numFmtId="164" formatCode="&quot;Rp &quot;#,##0"/>
  </numFmts>
  <fonts count="4">
    <font><sz val="10"/><color rgb="FF231916"/><name val="Calibri"/></font>
    <font><b/><sz val="13"/><color rgb="FF790D16"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF231916"/><name val="Calibri"/></font>
  </fonts>
  <fills count="5">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF790D16"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFAF7F2"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFEFE6D5"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="3">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFD8CEC0"/></left>
      <right style="thin"><color rgb="FFD8CEC0"/></right>
      <top style="thin"><color rgb="FFD8CEC0"/></top>
      <bottom style="thin"><color rgb="FFD8CEC0"/></bottom>
      <diagonal/>
    </border>
    <border>
      <left style="thin"><color rgb="FFD8CEC0"/></left>
      <right style="thin"><color rgb="FFD8CEC0"/></right>
      <top style="medium"><color rgb="FF790D16"/></top>
      <bottom style="medium"><color rgb="FF790D16"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="10">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="center"/></xf>
    <xf numFmtId="0" fontId="2" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
    <xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="164" fontId="0" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="0" fontId="3" fillId="4" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
    <xf numFmtId="164" fontId="3" fillId="4" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
  </cellXfs>
  <cellStyles count="1">
    <cellStyle name="Normal" xfId="0" builtinId="0"/>
  </cellStyles>
</styleSheet>`;
}

function xmlSatuSheetXlsx(s, sheetIdx) {
  const { lebarKolom, baris, freezeBaris, filterRange, merges } = s;
  const colsXml = lebarKolom.map((w, idx) =>
    `<col min="${idx + 1}" max="${idx + 1}" width="${w}" customWidth="1"/>`
  ).join('');

  const rowsXml = baris.map((r, rIdx) => {
    const nomorBaris = rIdx + 1;
    const tinggiAttr = r.tinggi ? ` ht="${r.tinggi}" customHeight="1"` : '';
    const selXmlList = r.sel.map((sel, cIdx) => selXml(`${hurufKolomXlsx(cIdx)}${nomorBaris}`, sel)).join('');
    return `<row r="${nomorBaris}"${tinggiAttr}>${selXmlList}</row>`;
  }).join('');

  const tabSelAttr = sheetIdx === 0 ? ' tabSelected="1"' : '';
  const freezeXml = freezeBaris
    ? `<sheetViews><sheetView${tabSelAttr} workbookViewId="0"><pane ySplit="${freezeBaris}" topLeftCell="A${freezeBaris + 1}" activePane="bottomLeft" state="frozen"/><selection activePane="bottomLeft" activeCell="A${freezeBaris + 1}" sqref="A${freezeBaris + 1}"/></sheetView></sheetViews>`
    : `<sheetViews><sheetView${tabSelAttr} workbookViewId="0"/></sheetViews>`;

  const mergeXml = Array.isArray(merges) && merges.length
    ? `<mergeCells count="${merges.length}">${merges.map(m => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>`
    : '';

  const autoFilterXml = filterRange ? `<autoFilter ref="${filterRange}"/>` : '';
  const dimKolAkhir = hurufKolomXlsx(Math.max(0, lebarKolom.length - 1));
  const dimRef = `A1:${dimKolAkhir}${Math.max(1, baris.length)}`;

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <dimension ref="${dimRef}"/>
  ${freezeXml}
  <sheetFormatPr defaultRowHeight="18"/>
  <cols>${colsXml}</cols>
  <sheetData>${rowsXml}</sheetData>
  ${autoFilterXml}
  ${mergeXml}
  <pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/>
  <pageSetup orientation="landscape" paperSize="9"/>
</worksheet>`;
}

function bangunWorkbookXlsx(daftarSheet) {
  const sheets = Array.isArray(daftarSheet) ? daftarSheet : [daftarSheet];
  const berkas = [];

  const overridesSheet = sheets.map((_, i) =>
    `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
  ).join('\n  ');

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  ${overridesSheet}
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const sheetTagList = sheets.map((s, i) =>
    `<sheet name="${escXml(String(s.namaSheet || `Sheet${i + 1}`).slice(0, 31))}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`
  ).join('\n    ');

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <bookViews>
    <workbookView xWindow="0" yWindow="0" windowWidth="20730" windowHeight="11760" activeTab="0"/>
  </bookViews>
  <sheets>
    ${sheetTagList}
  </sheets>
  <calcPr calcId="191029"/>
</workbook>`;

  const relSheetList = sheets.map((_, i) =>
    `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`
  ).join('\n  ');

  const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${relSheetList}
  <Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  berkas.push(
    { nama: '[Content_Types].xml', isi: contentTypesXml },
    { nama: '_rels/.rels', isi: rootRelsXml },
    { nama: 'xl/workbook.xml', isi: workbookXml },
    { nama: 'xl/_rels/workbook.xml.rels', isi: workbookRelsXml },
    { nama: 'xl/styles.xml', isi: xmlStylesXlsx() }
  );

  sheets.forEach((s, i) => {
    berkas.push({
      nama: `xl/worksheets/sheet${i + 1}.xml`,
      isi: xmlSatuSheetXlsx(s, i)
    });
  });

  return buatZipStore(berkas);
}
