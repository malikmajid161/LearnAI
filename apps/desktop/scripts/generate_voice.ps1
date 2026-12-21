# Generate_voice implementation. Owner: Majid.
# Generate speech and mouth events together using installed Windows voices.
param([string]$OutputFolder = "")
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
Add-Type -ReferencedAssemblies @('System.Speech', 'System.Runtime', 'System.Collections') -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Speech.Synthesis;
public class LessonMouthCue {
    public double at_ms { get; set; }
    public double duration_ms { get; set; }
    public int viseme { get; set; }
}
public static class LessonVoiceBuilder {
    public static List<LessonMouthCue> Generate(string text, string voice, string output) {
        var cues = new List<LessonMouthCue>();
        using (var speech = new SpeechSynthesizer()) {
            speech.SelectVoice(voice);
            speech.Rate = 0;
            speech.VisemeReached += (sender, e) => cues.Add(new LessonMouthCue {
                at_ms = e.AudioPosition.TotalMilliseconds,
                duration_ms = e.Duration.TotalMilliseconds,
                viseme = e.Viseme
            });
            speech.SetOutputToWaveFile(output);
            speech.Speak(text);
            speech.SetOutputToNull();
        }
        return cues;
    }
}
'@
$lessonRoot = Join-Path $PSScriptRoot '../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai'
if (-not $OutputFolder) { $OutputFolder = Join-Path $env:TEMP 'learnai-l11-speech-with-mouth' }
New-Item -ItemType Directory -Force -Path $OutputFolder | Out-Null
$segments = Get-Content -Raw -Encoding UTF8 (Join-Path $lessonRoot 'voice/en-segments.json') | ConvertFrom-Json
$records = @()
foreach ($segment in $segments) {
    $voice = switch ($segment.speaker) {
        'teacher' { 'Microsoft David Desktop' }
        'student' { 'Microsoft Mark' }
        'robot' { 'Microsoft David Desktop' }
        default { 'Microsoft Zira Desktop' }
    }
    $wave = Join-Path $OutputFolder ($segment.id + '.wav')
    $cues = [LessonVoiceBuilder]::Generate($segment.text, $voice, $wave)
    if ($cues.Count -eq 0) { throw ('No actual mouth events returned for ' + $segment.id) }
    $records += @{ id = $segment.id; voice = $voice; cues = @($cues) }
}
$records | ConvertTo-Json -Depth 8 | Set-Content -Encoding UTF8 (Join-Path $OutputFolder 'mouth-events.json')
Write-Output ('Generated matching speech and mouth events for ' + $records.Count + ' clips.')
