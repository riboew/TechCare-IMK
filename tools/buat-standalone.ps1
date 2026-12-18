# =====================================================================
#  buat-standalone.ps1
#  Menggabungkan frontend/ menjadi satu file HTML siap kirim.
#
#  Cara kerja:
#   1. Baca frontend/index.html (daftar file yang dipakai).
#   2. Setiap <link rel="stylesheet" href="..."> diganti isi file CSS-nya.
#   3. Setiap <script src="..."></script> diganti isi file JS-nya.
#   4. Simpan hasilnya ke dist/TechCare-Demo.html.
#
#  Skrip ini TIDAK punya daftar file sendiri. Daftarnya selalu dibaca
#  dari index.html, jadi tidak mungkin basi saat file ditambah/dihapus.
# =====================================================================

$ErrorActionPreference = 'Stop'

$akar     = Split-Path -Parent $PSScriptRoot          # .../proto-modular
$frontend = Join-Path $akar 'frontend'
$sumber   = Join-Path $frontend 'index.html'
$folderOut = Join-Path $akar 'dist'
$tujuan   = Join-Path $folderOut 'TechCare-Demo.html'

Write-Host ''
Write-Host '  TechCare - pembuat file demo standalone' -ForegroundColor Cyan
Write-Host '  ----------------------------------------' -ForegroundColor DarkGray
Write-Host ''

if (-not (Test-Path $sumber)) {
    Write-Host "  GAGAL: index.html tidak ditemukan di $frontend" -ForegroundColor Red
    exit 1
}

$html = Get-Content -Path $sumber -Raw -Encoding UTF8

# Buang komentar HTML lebih dulu. Tujuannya: baris contoh yang dikomentari
# (misalnya CDN Supabase yang belum dipakai) tidak ikut dianggap file asli.
# Komentar di dalam file CSS/JS tidak tersentuh karena file itu dibaca terpisah.
$html = [regex]::Replace($html, '<!--[\s\S]*?-->', '')

$jumlahCss = 0
$jumlahJs  = 0
$hilang    = New-Object System.Collections.ArrayList

# ---------------------------------------------------------------------
#  1. CSS: <link rel="stylesheet" href="css/...">  ->  <style> ... </style>
# ---------------------------------------------------------------------
$polaCss = [regex]'<link\s+rel="stylesheet"\s+href="([^"]+)"\s*/?>'

$html = $polaCss.Replace($html, {
    param($m)
    $relatif = $m.Groups[1].Value
    # Alamat internet (CDN) tidak digabung. Biarkan tag-nya apa adanya,
    # supaya file demo tetap memuatnya kalau ada internet, dan tetap
    # jalan (mode contoh) kalau tidak ada.
    if ($relatif -match '^(https?:)?//') { return $m.Value }
    # Buang penanda versi (?v=3) sebelum mencari berkasnya di disk.
    $relatif = ($relatif -split '\?')[0]
    $path    = Join-Path $frontend $relatif
    if (-not (Test-Path $path)) {
        [void]$hilang.Add($relatif)
        return "/* FILE TIDAK DITEMUKAN: $relatif */"
    }
    $script:jumlahCss++
    $isi = Get-Content -Path $path -Raw -Encoding UTF8
    return "<style>`n/* ==== $relatif ==== */`n$isi`n</style>"
})

# ---------------------------------------------------------------------
#  2. JS: <script src="js/..."></script>  ->  <script> ... </script>
# ---------------------------------------------------------------------
$polaJs = [regex]'<script\s+src="([^"]+)"></script>'

$html = $polaJs.Replace($html, {
    param($m)
    $relatif = $m.Groups[1].Value
    # Alamat internet (CDN) tidak digabung. Lihat catatan di bagian CSS.
    if ($relatif -match '^(https?:)?//') { return $m.Value }
    # Buang penanda versi (?v=3) sebelum mencari berkasnya di disk.
    $relatif = ($relatif -split '\?')[0]
    $path    = Join-Path $frontend $relatif
    if (-not (Test-Path $path)) {
        [void]$hilang.Add($relatif)
        return "/* FILE TIDAK DITEMUKAN: $relatif */"
    }
    $script:jumlahJs++
    $isi = Get-Content -Path $path -Raw -Encoding UTF8
    return "<script>`n/* ==== $relatif ==== */`n$isi`n</script>"
})

# ---------------------------------------------------------------------
#  3. Pengaman: kalau ada file yang disebut tapi tidak ada di disk
# ---------------------------------------------------------------------
if ($hilang.Count -gt 0) {
    Write-Host '  GAGAL: ada file yang disebut index.html tapi tidak ada di disk:' -ForegroundColor Red
    foreach ($h in $hilang) { Write-Host "    - $h" -ForegroundColor Red }
    Write-Host ''
    Write-Host '  Perbaiki index.html dulu, lalu jalankan lagi.' -ForegroundColor Yellow
    exit 1
}

# ---------------------------------------------------------------------
#  4. Pengaman: pastikan tidak ada sisa rujukan ke file luar
# ---------------------------------------------------------------------
$sisaCss = ([regex]'<link\s+rel="stylesheet"\s+href="(?!https?://)').Matches($html).Count
$sisaJs  = ([regex]'<script\s+src="(?!https?://)').Matches($html).Count
if ($sisaCss -gt 0 -or $sisaJs -gt 0) {
    Write-Host "  PERINGATAN: masih ada $sisaCss link CSS dan $sisaJs script src yang belum tergabung." -ForegroundColor Yellow
    Write-Host '  Cek format penulisannya di index.html (harus persis seperti contoh di README).' -ForegroundColor Yellow
    Write-Host ''
}

# ---------------------------------------------------------------------
#  5. Tulis hasil
# ---------------------------------------------------------------------
if (-not (Test-Path $folderOut)) {
    New-Item -ItemType Directory -Path $folderOut | Out-Null
}

$utf8TanpaBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($tujuan, $html, $utf8TanpaBom)

$ukuran = [math]::Round((Get-Item $tujuan).Length / 1KB, 1)
$total  = $jumlahCss + $jumlahJs

Write-Host "  Berhasil." -ForegroundColor Green
Write-Host "    CSS digabung : $jumlahCss file"
Write-Host "    JS  digabung : $jumlahJs file"
Write-Host "    Total        : $total file"
Write-Host "    Ukuran hasil : $ukuran KB"
Write-Host "    Lokasi       : dist\TechCare-Demo.html"
Write-Host ''
Write-Host '  File itu sudah bisa dikirim sendiri, tanpa folder lain.' -ForegroundColor DarkGray
Write-Host ''
