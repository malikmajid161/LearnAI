# Installs a verified local portable build with normal branded Windows shortcuts. Owner: Majid.
param([Parameter(Mandatory=$true)][string]$Executable)
$ErrorActionPreference='Stop'
$source=Get-Item -LiteralPath $Executable
if($source.Extension -ne '.exe') {throw 'Expected the native LearnAI executable.'}
$destination=Join-Path $env:LOCALAPPDATA 'LearnAI'
New-Item -ItemType Directory -Path $destination -Force | Out-Null
$target=Join-Path $destination 'learnai-desktop.exe'
if($source.FullName -ne $target) {Copy-Item -LiteralPath $source.FullName -Destination $target -Force}
$shell=New-Object -ComObject WScript.Shell
foreach($folder in @([Environment]::GetFolderPath('Desktop'),[Environment]::GetFolderPath('Programs'))) {
 $shortcut=$shell.CreateShortcut((Join-Path $folder 'LearnAI.lnk'))
 $shortcut.TargetPath=$target
 $shortcut.WorkingDirectory=$destination
 $shortcut.IconLocation="$target,0"
 $shortcut.Description='LearnAI'
 $shortcut.Save()
}
Write-Output 'LearnAI installed for the current user with Desktop and Start Menu icons.'
