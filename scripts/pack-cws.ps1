<#
.SYNOPSIS
  一鍵驗證測試並打包 BetterJiraWT 的 Chrome Web Store 上架用 ZIP 套件。

.EXAMPLE
  # 直接依目前 manifest.json 的版本號打包
  powershell -ExecutionPolicy Bypass -File scripts\pack-cws.ps1

.EXAMPLE
  # 自動升版號並打包（會同步更新 manifest.json 與 content.js）
  powershell -ExecutionPolicy Bypass -File scripts\pack-cws.ps1 -BumpVersion 1.1.3
#>
param(
  [string]$BumpVersion = "",
  [switch]$SkipTests
)

$ErrorActionPreference = "Stop"

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$manifestPath = Join-Path $repoRoot "manifest.json"
$contentJsPath = Join-Path $repoRoot "content.js"

# 1. 若有指定 -BumpVersion，先同步更新版本號
if ($BumpVersion) {
  if ($BumpVersion -notmatch '^\d+\.\d+\.\d+(\.\d+)?$') {
    throw "無效的版本號格式: $BumpVersion（範例：1.1.3）"
  }

  $utf8NoBom = New-Object System.Text.UTF8Encoding($false)

  $manifestRaw = [System.IO.File]::ReadAllText($manifestPath, $utf8NoBom)
  $manifestUpdated = [regex]::Replace($manifestRaw, '("version"\s*:\s*")[^"]+(")', "`${1}$BumpVersion`${2}", 1)
  [System.IO.File]::WriteAllText($manifestPath, $manifestUpdated, $utf8NoBom)

  if (Test-Path $contentJsPath) {
    $contentRaw = [System.IO.File]::ReadAllText($contentJsPath, $utf8NoBom)
    $contentUpdated = [regex]::Replace($contentRaw, '(\[BetterJiraWT\] v)\d+\.\d+\.\d+(\.\d+)?', "`${1}$BumpVersion")
    [System.IO.File]::WriteAllText($contentJsPath, $contentUpdated, $utf8NoBom)
  }

  Write-Host "✓ 已將版本號更新為 v$BumpVersion" -ForegroundColor Green
}

# 2. 讀取 manifest.json (強制 UTF-8)
$manifest = Get-Content $manifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
$ver = $manifest.version
if (-not $ver) {
  throw "無法從 manifest.json 讀取 version 欄位"
}

# 3. 執行單元與整合測試
if (-not $SkipTests) {
  Write-Host "`n[1/3] 執行單元與整合測試..." -ForegroundColor Cyan
  Push-Location $repoRoot
  try {
    node tests/test-refactor.js | Select-Object -Last 6
    if ($LASTEXITCODE -ne 0) {
      throw "測試未通過，中止打包！"
    }
  } finally {
    Pop-Location
  }
}

# 4. 組裝乾淨暫存目錄
Write-Host "`n[2/3] 組裝上架套件 v$ver..." -ForegroundColor Cyan
$stageDir = Join-Path ([System.IO.Path]::GetTempPath()) ("BetterJiraWT-stage-" + [System.Guid]::NewGuid().ToString("N"))
$outDir = Join-Path $repoRoot "store-assets"
New-Item -ItemType Directory -Path $outDir -Force | Out-Null
$zipPath = Join-Path $outDir "BetterJiraWT-v$ver-cws.zip"

try {
  New-Item -ItemType Directory -Path (Join-Path $stageDir "icons") -Force | Out-Null

  $rootFiles = @(
    "manifest.json",
    "background.js",
    "content.js",
    "db.js",
    "popup.html",
    "popup.css",
    "popup.js",
    "styles.css",
    "LICENSE"
  )
  foreach ($f in $rootFiles) {
    $srcFile = Join-Path $repoRoot $f
    if (Test-Path $srcFile) {
      Copy-Item $srcFile (Join-Path $stageDir $f) -Force
    }
  }

  $iconFiles = @(
    "icon_default_16.png",
    "icon_default_48.png",
    "icon_default_128.png",
    "icon_gray_16.png",
    "icon_gray_48.png",
    "icon_gray_128.png"
  )
  foreach ($f in $iconFiles) {
    $srcIcon = Join-Path $repoRoot (Join-Path "icons" $f)
    if (Test-Path $srcIcon) {
      Copy-Item $srcIcon (Join-Path $stageDir (Join-Path "icons" $f)) -Force
    }
  }

  Copy-Item (Join-Path $repoRoot "src") (Join-Path $stageDir "src") -Recurse -Force

  # 使用 .NET ZipFile 以正斜線路徑建立 ZIP（符合 Chrome Web Store 規範）
  if (Test-Path $zipPath) { Remove-Item $zipPath -Force }
  Add-Type -AssemblyName System.IO.Compression
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  $zip = [System.IO.Compression.ZipFile]::Open($zipPath, [System.IO.Compression.ZipArchiveMode]::Create)
  try {
    Get-ChildItem -Path $stageDir -Recurse -File | ForEach-Object {
      $relPath = $_.FullName.Substring($stageDir.Length + 1).Replace('\', '/')
      [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
        $zip,
        $_.FullName,
        $relPath,
        [System.IO.Compression.CompressionLevel]::Optimal
      ) | Out-Null
    }
  } finally {
    $zip.Dispose()
  }

  # 5. 驗證 manifest.json 所有參照檔皆存在於 ZIP 中
  Write-Host "`n[3/3] 驗證 ZIP 結構與 manifest.json 參照..." -ForegroundColor Cyan
  $verifyZip = [System.IO.Compression.ZipFile]::OpenRead($zipPath)
  try {
    $entries = @($verifyZip.Entries | ForEach-Object { $_.FullName })
  } finally {
    $verifyZip.Dispose()
  }

  $required = @(
    $manifest.background.service_worker,
    $manifest.action.default_popup,
    $manifest.action.default_icon.'16',
    $manifest.action.default_icon.'48',
    $manifest.action.default_icon.'128',
    $manifest.icons.'16',
    $manifest.icons.'48',
    $manifest.icons.'128'
  ) + @($manifest.content_scripts[0].js) + @($manifest.content_scripts[0].css)

  $missing = @($required | Where-Object { $entries -notcontains $_ })
  if ($missing.Count -gt 0) {
    throw "ZIP 缺少 manifest.json 參照檔案: $($missing -join ', ')"
  }

  $sizeKB = [math]::Round((Get-Item $zipPath).Length / 1KB, 1)
  Write-Host "`n🎉 打包成功！" -ForegroundColor Green
  Write-Host "   檔案路徑: $zipPath"
  Write-Host "   版本號:   v$ver"
  Write-Host "   檔案數量: $($entries.Count) 個（已驗證 $($required.Count) 項 manifest 參照全數存在）"
  Write-Host "   壓縮大小: $sizeKB KB"
} finally {
  if (Test-Path $stageDir) {
    Remove-Item $stageDir -Recurse -Force -ErrorAction SilentlyContinue
  }
}
