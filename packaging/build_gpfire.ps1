# GPFIRE v3.0 — Windows 64-bit Build & Direct Installer Script (PowerShell)
# Run from the extracted package root (or double-click packaging\BUILD_WINDOWS_EXE.bat).

$ErrorActionPreference = "Stop"

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RepoRoot  = Resolve-Path (Join-Path $ScriptDir "..")
Set-Location -Path $RepoRoot

Write-Host "=== 1. Checking Python (64-bit Windows) ===" -ForegroundColor Cyan
$PythonCmd = $null
if (Get-Command py -ErrorAction SilentlyContinue) {
    $PythonCmd = "py"
    $PyArgs = @("-3")
} elseif (Get-Command python -ErrorAction SilentlyContinue) {
    $PythonCmd = "python"
    $PyArgs = @()
} else {
    throw "Python 3.10+ (64-bit) is required. Download from https://www.python.org/downloads/windows/"
}

$ArchCheck = & $PythonCmd @PyArgs -c "import struct; print(struct.calcsize('P') * 8)"
if ($ArchCheck.Trim() -ne "64") {
    throw "Detected $ArchCheck-bit Python. Please install 64-bit Python to build a Windows x64 installer."
}
Write-Host "Python architecture: 64-bit OK" -ForegroundColor Green

Write-Host "=== 2. Setting up Python virtual environment ===" -ForegroundColor Cyan
$BackendDir = Join-Path $RepoRoot "backend"
Set-Location -Path $BackendDir
if (-not (Test-Path ".\.venv\Scripts\python.exe")) {
    & $PythonCmd @PyArgs -m venv .venv
}
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\pip.exe install -r requirements.txt

Write-Host "=== 3. Building standalone 64-bit GPFIRE.exe via PyInstaller ===" -ForegroundColor Cyan
$IconPath = Join-Path $RepoRoot "packaging\GPFIRE.ico"
$PyInstallerArgs = @(
    "--noconfirm",
    "--clean",
    "--onefile",
    "--name", "GPFIRE",
    "--add-data", "..\web;web",
    "--hidden-import", "openpyxl",
    "--hidden-import", "uvicorn",
    "--hidden-import", "uvicorn.logging",
    "--hidden-import", "uvicorn.loops.auto",
    "--hidden-import", "uvicorn.protocols.http.auto",
    "--hidden-import", "uvicorn.protocols.websockets.auto",
    "--hidden-import", "uvicorn.lifespan.on",
    "app\main.py"
)
if (Test-Path $IconPath) {
    $PyInstallerArgs += @("--icon", $IconPath)
}

.\.venv\Scripts\pyinstaller.exe @PyInstallerArgs

$ExePath = Join-Path $BackendDir "dist\GPFIRE.exe"
if (-not (Test-Path $ExePath)) {
    throw "PyInstaller build failed: backend\dist\GPFIRE.exe not found."
}
$ExeSizeMB = [Math]::Round((Get-Item $ExePath).Length / 1MB, 1)
Write-Host "Built standalone executable: $ExePath ($ExeSizeMB MB)" -ForegroundColor Green

Write-Host "=== 4. Building direct Windows x64 Setup installer via Inno Setup 6 ===" -ForegroundColor Cyan
Set-Location -Path $RepoRoot
$IsccCandidates = @(
    (Get-Command ISCC.exe -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source -ErrorAction SilentlyContinue),
    "C:\Program Files (x86)\Inno Setup 6\ISCC.exe",
    "C:\Program Files\Inno Setup 6\ISCC.exe"
) | Where-Object { $_ -and (Test-Path $_) }

$Iscc = $IsccCandidates | Select-Object -First 1
if ($Iscc) {
    & $Iscc (Join-Path $RepoRoot "packaging\GPFIRE_Setup.iss")
    $SetupExe = Join-Path $RepoRoot "dist_installer\GPFIRE_v3.0_Setup.exe"
    if (Test-Path $SetupExe) {
        $SetupSizeMB = [Math]::Round((Get-Item $SetupExe).Length / 1MB, 1)
        Write-Host ""
        Write-Host "SUCCESS! Direct Windows 64-bit installer ready:" -ForegroundColor Green
        Write-Host "  $SetupExe ($SetupSizeMB MB)" -ForegroundColor Green
    } else {
        throw "Inno Setup finished but dist_installer\GPFIRE_v3.0_Setup.exe was not found."
    }
} else {
    Write-Warning "Inno Setup 6 (ISCC.exe) not found."
    Write-Warning "Install from https://jrsoftware.org/isinfo.php (or run: winget install JRSoftware.InnoSetup)"
    Write-Warning "Then re-run this script to generate dist_installer\GPFIRE_v3.0_Setup.exe."
    Write-Host "Standalone portable EXE is already ready at: $ExePath" -ForegroundColor Yellow
}
