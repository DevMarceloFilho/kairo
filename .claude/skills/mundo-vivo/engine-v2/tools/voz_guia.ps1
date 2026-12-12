# Voz guia (temporária) com a voz neural do Windows: uma WAV por fala do roteiro.
# Uso: powershell -File voz_guia.ps1 <roteiro.md> <pasta_saida> [voz] [velocidade]
param([string]$Roteiro, [string]$Saida, [string]$Voz = 'Daniel', [double]$Velocidade = 0.96)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Wait-Op($op, [type]$tipo) { $t = $asTaskGeneric.MakeGenericMethod($tipo).Invoke($null, @($op)); $t.Wait(-1) | Out-Null; $t.Result }
[Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType = WindowsRuntime] | Out-Null
[Windows.Storage.Streams.DataReader, Windows.Storage.Streams, ContentType = WindowsRuntime] | Out-Null
$synth = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$v = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | Where-Object { $_.DisplayName -like "*$Voz*" } | Select-Object -First 1
if (-not $v) { throw "voz $Voz nao encontrada" }
$synth.Voice = $v
$synth.Options.SpeakingRate = $Velocidade
New-Item -ItemType Directory -Force $Saida | Out-Null
$linhas = Get-Content -Encoding UTF8 $Roteiro | Where-Object { $_ -match '^- \[(\d+\.\d+)\] (.+)$' }
foreach ($l in $linhas) {
  $null = $l -match '^- \[(\d+\.\d+)\] (.+)$'; $id = $Matches[1]; $txt = $Matches[2]
  $stream = Wait-Op ($synth.SynthesizeTextToStreamAsync($txt)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
  $size = [uint32]$stream.Size
  $reader = New-Object Windows.Storage.Streams.DataReader($stream.GetInputStreamAt(0))
  $null = Wait-Op ($reader.LoadAsync($size)) ([uint32])
  $bytes = New-Object byte[] $size; $reader.ReadBytes($bytes)
  [IO.File]::WriteAllBytes((Join-Path $Saida "$id.wav"), $bytes)
  Write-Output "$id $size"
}
