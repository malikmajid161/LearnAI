param([Parameter(Mandatory=$true)][string]$ConfigPath)
$ErrorActionPreference = 'Stop'
$config = Get-Content -LiteralPath $ConfigPath -Raw -Encoding UTF8 | ConvertFrom-Json
$target = [IO.Path]::GetFullPath($config.target)
$directory = [IO.Path]::GetDirectoryName($target)
$incoming = [IO.Path]::GetFullPath($config.incoming)
$cache = [IO.Path]::GetFullPath($config.cache)
$backup = $target + '.previous'
$moved = $false
try {
  if ([IO.Path]::GetExtension($target) -ne '.exe' -or -not [IO.Path]::IsPathRooted($config.target)) { throw 'Invalid application path' }
  if ([IO.Path]::GetDirectoryName($incoming) -ne $directory -or [IO.Path]::GetFileName($incoming) -notlike '.learnai-update-*.exe') { throw 'Invalid staged application path' }
  if ((Get-FileHash -LiteralPath $incoming -Algorithm SHA256).Hash.ToLowerInvariant() -ne $config.sha256) { throw 'Update checksum mismatch' }
  if ((Get-Item -LiteralPath $incoming).VersionInfo.ProductVersion -ne $config.version) { throw 'Update version mismatch' }
  foreach ($processId in @($config.appPid, $config.launcherPid)) {
    if ($processId -gt 0 -and (Get-Process -Id $processId -ErrorAction SilentlyContinue)) {
      try { Wait-Process -Id $processId -Timeout 60 -ErrorAction Stop }
      catch { if (Get-Process -Id $processId -ErrorAction SilentlyContinue) { throw } }
    }
  }
  if (Test-Path -LiteralPath $backup) { Remove-Item -LiteralPath $backup -Force }
  Move-Item -LiteralPath $target -Destination $backup
  $moved = $true
  Move-Item -LiteralPath $incoming -Destination $target
  $moved = $false
  $profile = [IO.Path]::GetFullPath($config.userData)
  Start-Process -FilePath $target -ArgumentList ('--user-data-dir="' + $profile + '"') | Out-Null
  $staged = [IO.Path]::GetFullPath($config.staged)
  if ($staged.StartsWith($cache + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) { Remove-Item -LiteralPath $staged -Force -ErrorAction SilentlyContinue }
  Remove-Item -LiteralPath $ConfigPath -Force -ErrorAction SilentlyContinue
} catch {
  if ($moved -and (Test-Path -LiteralPath $backup) -and -not (Test-Path -LiteralPath $target)) { Move-Item -LiteralPath $backup -Destination $target }
  [IO.File]::WriteAllText((Join-Path $cache 'last-update-error.txt'), 'The application update did not finish. The previous executable was retained.')
  if (Test-Path -LiteralPath $target) { Start-Process -FilePath $target -ArgumentList ('--user-data-dir="' + [IO.Path]::GetFullPath($config.userData) + '"') | Out-Null }
  exit 1
}
