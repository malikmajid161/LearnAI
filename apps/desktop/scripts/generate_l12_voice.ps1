# Generate_l12_voice implementation. Owner: Majid.
param([string]$LessonFolder)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$voice=New-Object System.Speech.Synthesis.SpeechSynthesizer
$voice.SelectVoice('Microsoft David Desktop')
$voice.Rate=0
$segments=Get-Content -LiteralPath (Join-Path $LessonFolder 'voice/en-segments.json') -Raw -Encoding UTF8 | ConvertFrom-Json
foreach($segment in $segments){
 $path=Join-Path $LessonFolder ('audio/en/'+$segment.id+'.wav')
 $voice.SetOutputToWaveFile($path)
 $voice.Speak($segment.text)
 $voice.SetOutputToNull()
}
$voice.Dispose()
Write-Output ('Generated '+$segments.Count+' English narration files.')
