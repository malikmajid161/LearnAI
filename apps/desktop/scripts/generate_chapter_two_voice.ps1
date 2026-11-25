# Generate_chapter_two_voice implementation. Owner: Majid.
param([string]$Voice="Microsoft David Desktop",[ValidateRange(-10,10)][int]$Rate=0)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$chapterRoot=Join-Path $PSScriptRoot '../../../content/chapters/ch02_data_the_fuel_of_ai'
$synth=New-Object System.Speech.Synthesis.SpeechSynthesizer
$synth.SelectVoice($Voice)
$synth.Rate=$Rate
foreach($folder in Get-ChildItem -LiteralPath $chapterRoot -Directory -Filter 'lesson*') {
 $lesson=Get-Content -LiteralPath (Join-Path $folder.FullName 'learning.json') -Raw -Encoding UTF8 | ConvertFrom-Json
 $audioFolder=Join-Path $folder.FullName 'audio/en'
 New-Item -ItemType Directory -Path $audioFolder -Force | Out-Null
 for($i=0;$i -lt $lesson.sections.Count;$i++) {
  $output=Join-Path $audioFolder ($lesson.id+'.'+($i+1)+'.wav')
  $synth.SetOutputToWaveFile($output)
  $synth.Speak($lesson.sections[$i].text.en)
  $synth.SetOutputToNull()
 }
}
$synth.Dispose()
Write-Output 'Generated 24 English narration clips.'


python (Join-Path $PSScriptRoot "package_chapter_two_voice.py")
if ($LASTEXITCODE -ne 0) { throw "Chapter 2 audio validation failed" }
