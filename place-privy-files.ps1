# place-privy-files.ps1 (versi 2)
# Menempatkan file hasil unduhan Privy ke folder project yang benar.
#
# Aturan nama file unduhan (folder dipisah dengan dua garis bawah "__"):
#   src__components__example.tsx    -> src\components\example.tsx
#   scripts__copy-pdfjs-assets.mjs  -> scripts\copy-pdfjs-assets.mjs
#   public__pdfjs__readme.txt       -> public\pdfjs\readme.txt
#   root__package.json              -> package.json   (file di root project)
#
# Cara pakai (PowerShell, dari folder root personal-file-compressor):
#   .\place-privy-files.ps1                 # PREVIEW saja (dry-run), tidak ada yang diubah
#   .\place-privy-files.ps1 -Apply          # pasang file sungguhan (file lama di-backup)
#   .\place-privy-files.ps1 -Source "D:\Unduhan"   # jika file tidak ada di Downloads
#   .\place-privy-files.ps1 -Apply -Force   # tetap timpa walau file project lebih baru
#
# Yang dijamin script ini:
#   - Default hanya preview.
#   - File lama di project dicadangkan ke .privy-backup\<tanggal-jam>\ sebelum ditimpa.
#   - Unduhan ganda seperti "file (1).tsx": hanya versi TERBARU yang dipakai.
#   - File project yang lebih baru dari unduhan tidak ditimpa (kecuali -Force).
#   - Tidak ada file yang dihapus. File unduhan juga tidak dihapus.
#   - Hanya menyentuh src, scripts, public, dan file root yang diberi awalan root__.

param(
    [string]$Source = (Join-Path $HOME "Downloads"),
    [switch]$Apply,
    [switch]$Force
)

$ErrorActionPreference = "Stop"
$projectRoot = (Get-Location).Path

# 1. Pastikan dijalankan di root project Privy.
$packageJsonOk = $false
if (Test-Path "package.json") {
    $packageJsonOk = Select-String -Path "package.json" -Pattern '"name":\s*"personal-file-compressor"' -Quiet
}
if (-not $packageJsonOk) {
    Write-Host "Berhenti: jalankan script ini dari root project personal-file-compressor." -ForegroundColor Red
    exit 1
}
if (-not (Test-Path $Source)) {
    Write-Host "Berhenti: folder sumber tidak ditemukan: $Source" -ForegroundColor Red
    exit 1
}

# 2. Cari file unduhan yang cocok dengan pola nama.
$downloads = @(Get-ChildItem -Path $Source -File | Where-Object { $_.Name -match '^(src|scripts|public|root)__' })
if ($downloads.Count -eq 0) {
    Write-Host "Tidak ada file src__*, scripts__*, public__*, atau root__* di $Source" -ForegroundColor Red
    exit 1
}

# 3. Kelompokkan unduhan ganda: "a.tsx" dan "a (1).tsx" dianggap file yang sama.
$groups = @{}
foreach ($file in $downloads) {
    $cleanName = $file.Name -replace ' \(\d+\)(?=\.[^.]+$)', ''
    if (-not $groups.ContainsKey($cleanName)) {
        $groups[$cleanName] = New-Object System.Collections.ArrayList
    }
    [void]$groups[$cleanName].Add($file)
}

$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$backupRoot = Join-Path $projectRoot ".privy-backup\$stamp"

$placed = New-Object System.Collections.ArrayList
$same = New-Object System.Collections.ArrayList
$skipped = New-Object System.Collections.ArrayList
$failed = New-Object System.Collections.ArrayList
$ignoredDuplicates = New-Object System.Collections.ArrayList

if ($Apply) {
    Write-Host "MODE: PASANG (file lama akan dicadangkan ke $backupRoot)" -ForegroundColor Cyan
} else {
    Write-Host "MODE: PREVIEW (dry-run). Tidak ada file yang diubah." -ForegroundColor Cyan
}
Write-Host ""

foreach ($cleanName in ($groups.Keys | Sort-Object)) {
    # Pilih unduhan paling baru. Jika waktunya sama, pakai nama terakhir secara alfabet.
    $sorted = @($groups[$cleanName] | Sort-Object @{Expression = "LastWriteTime"; Descending = $true}, @{Expression = "Name"; Descending = $true})
    $chosen = $sorted[0]
    for ($i = 1; $i -lt $sorted.Count; $i++) {
        [void]$ignoredDuplicates.Add($sorted[$i].Name)
    }

    # Ubah nama menjadi path relatif.
    $relative = $cleanName -replace '^root__', ''
    $relative = $relative -replace '__', '\'

    # Keamanan: tolak path yang keluar dari folder project.
    if ($relative -match '(^|\\)\.\.(\\|$)' -or [System.IO.Path]::IsPathRooted($relative)) {
        [void]$failed.Add("$cleanName (path tidak aman)")
        Write-Host "GAGAL   $cleanName  (path tidak aman)" -ForegroundColor Red
        continue
    }
    $target = Join-Path $projectRoot $relative
    $fullTarget = [System.IO.Path]::GetFullPath($target)
    if (-not $fullTarget.StartsWith($projectRoot, [System.StringComparison]::OrdinalIgnoreCase)) {
        [void]$failed.Add("$cleanName (di luar project)")
        Write-Host "GAGAL   $relative  (di luar folder project)" -ForegroundColor Red
        continue
    }

    try {
        $exists = Test-Path $target
        if ($exists) {
            $sameContent = (Get-FileHash $target -Algorithm SHA256).Hash -eq (Get-FileHash $chosen.FullName -Algorithm SHA256).Hash
            if ($sameContent) {
                [void]$same.Add($relative)
                Write-Host "SAMA    $relative  (isi identik, dilewati)" -ForegroundColor DarkGray
                continue
            }
            $targetIsNewer = (Get-Item $target).LastWriteTime -gt $chosen.LastWriteTime
            if ($targetIsNewer -and -not $Force) {
                [void]$skipped.Add($relative)
                Write-Host "LEWATI  $relative  (file project lebih baru dari unduhan; pakai -Force jika tetap ingin menimpa)" -ForegroundColor Yellow
                continue
            }
        }

        $label = if ($exists) { "UBAH   " } else { "BARU   " }

        if (-not $Apply) {
            Write-Host "$label $relative  <-  $($chosen.Name)" -ForegroundColor Green
            [void]$placed.Add($relative)
            continue
        }

        # Backup file lama sebelum ditimpa.
        if ($exists) {
            $backupTarget = Join-Path $backupRoot $relative
            New-Item -ItemType Directory -Force -Path (Split-Path $backupTarget) | Out-Null
            Copy-Item -Path $target -Destination $backupTarget -Force
        }

        New-Item -ItemType Directory -Force -Path (Split-Path $target) | Out-Null
        Copy-Item -Path $chosen.FullName -Destination $target -Force
        [void]$placed.Add($relative)
        Write-Host "$label $relative" -ForegroundColor Green
    }
    catch {
        [void]$failed.Add("$relative ($($_.Exception.Message))")
        Write-Host "GAGAL   $relative  ($($_.Exception.Message))" -ForegroundColor Red
    }
}

# 4. Ringkasan.
Write-Host ""
Write-Host "================ RINGKASAN ================"
if ($Apply) {
    Write-Host "Berhasil dipasang : $($placed.Count)" -ForegroundColor Green
} else {
    Write-Host "Akan dipasang     : $($placed.Count)" -ForegroundColor Green
}
Write-Host "Isi sama (dilewati): $($same.Count)"
Write-Host "Dilewati (project lebih baru): $($skipped.Count)" -ForegroundColor Yellow
Write-Host "Unduhan ganda yang lebih lama diabaikan: $($ignoredDuplicates.Count)"
Write-Host "Gagal             : $($failed.Count)" -ForegroundColor Red

if ($ignoredDuplicates.Count -gt 0) {
    Write-Host ""
    Write-Host "Unduhan lama yang diabaikan:"
    $ignoredDuplicates | ForEach-Object { Write-Host "  - $_" }
}
if ($failed.Count -gt 0) {
    Write-Host ""
    Write-Host "Daftar gagal:" -ForegroundColor Red
    $failed | ForEach-Object { Write-Host "  - $_" -ForegroundColor Red }
}

if (-not $Apply) {
    Write-Host ""
    Write-Host "Ini hanya preview. Jika daftar sudah benar, jalankan:  .\place-privy-files.ps1 -Apply" -ForegroundColor Cyan
} elseif (Test-Path $backupRoot) {
    Write-Host ""
    Write-Host "Backup file lama ada di: $backupRoot"
}

if ($failed.Count -gt 0) { exit 2 }
