# Vytvori zastupce "Maturita Quest 2027" na plose. Soubor je zamerne bez diakritiky (Windows PowerShell 5.1).
param(
    [string]$TargetDir = $(if ($env:MQ_SHORTCUT_DIR) { $env:MQ_SHORTCUT_DIR } else { [Environment]::GetFolderPath('Desktop') })
)
$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$electron = Join-Path $root 'node_modules\electron\dist\electron.exe'
if (-not (Test-Path $electron)) { throw "Chybi Electron: $electron" }

$path = Join-Path $TargetDir 'Maturita Quest 2027.lnk'
$shell = New-Object -ComObject WScript.Shell
$link = $shell.CreateShortcut($path)
# Miri primo na electron.exe, takze se neotevira zadne okno terminalu.
$link.TargetPath = $electron
$link.Arguments = '"' + $root + '"'
$link.WorkingDirectory = $root
$link.IconLocation = (Join-Path $root 'assets\icon.ico') + ',0'
$link.Description = 'Maturita Quest 2027'
$link.Save()

Write-Host "Zastupce vytvoren: $path"
