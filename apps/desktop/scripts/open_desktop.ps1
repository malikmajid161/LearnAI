# Opens a built or installed native app; never silently downloads software. Owner: Majid.
param([switch]$Development)
$ErrorActionPreference='Stop'
$repoRoot=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../../..'))
if(!$Development) {
 $candidates=@(
  (Join-Path $repoRoot 'apps/desktop/src-tauri/target/release/learnai-desktop.exe'),
  (Join-Path $repoRoot 'apps/desktop/portable/learnai-desktop.exe'),
  (Join-Path $env:LOCALAPPDATA 'LearnAI/learnai-desktop.exe'),
  (Join-Path $env:LOCALAPPDATA 'Programs/LearnAI/learnai-desktop.exe')
 )
 foreach($candidate in $candidates) {
  if(Test-Path -LiteralPath $candidate -PathType Leaf) {
   Start-Process -FilePath $candidate -WorkingDirectory (Split-Path -Parent $candidate)
   Write-Output 'Opened the native LearnAI application.'
   exit 0
  }
 }
}
if(!(Get-Command cargo -ErrorAction SilentlyContinue)) {
 Write-Output 'A native build is not installed here yet.'
 Write-Output 'Download the LearnAI Portable Windows artifact from PR #18 Actions and extract learnai-desktop.exe into apps/desktop/portable/.'
 Write-Output 'For live development, install the Rust toolchain and Visual Studio C++ build tools, then run run-desktop.bat --dev.'
 exit 1
}
Push-Location $repoRoot
try {
 & python tools/dev.py run-desktop
 exit $LASTEXITCODE
} finally {Pop-Location}
