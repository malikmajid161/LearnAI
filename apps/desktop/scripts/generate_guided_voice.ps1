# Generate measured English narration for Chapter 3–4. Owner: Majid.
param([string]$Voice='Microsoft David Desktop')
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$synth=New-Object System.Speech.Synthesis.SpeechSynthesizer
$synth.SelectVoice($Voice)
$synth.Rate=0
$root=Join-Path $PSScriptRoot '../../../content/chapters'
try {
 foreach($chapter in Get-ChildItem -LiteralPath $root -Directory | Where-Object {$_.Name -match '^ch0[34]_'}) {
  foreach($folder in Get-ChildItem -LiteralPath $chapter.FullName -Directory -Filter 'lesson*') {
   $lesson=Get-Content -LiteralPath (Join-Path $folder.FullName 'learning.json') -Raw -Encoding UTF8 | ConvertFrom-Json
   $strings=(Get-Content -LiteralPath (Join-Path $folder.FullName 'strings.json') -Raw -Encoding UTF8 | ConvertFrom-Json).strings
   $output=Join-Path $folder.FullName 'audio/en'
   New-Item -ItemType Directory -Path $output -Force | Out-Null
   foreach($section in $lesson.sections) {
    $clip=Join-Path $output ($section.id+'.wav')
    if(!(Test-Path -LiteralPath $clip)) {
     $synth.SetOutputToWaveFile($clip)
     $synth.Speak($strings.($section.narration).en)
     $synth.SetOutputToNull()
    }
    Write-Output $section.id
   }
  }
 }
} finally { $synth.Dispose() }
python (Join-Path $PSScriptRoot 'package_guided_voice.py')
if($LASTEXITCODE -ne 0) {throw 'Narration packaging failed'}
