# Restaura o Jarvis num PC novo: powershell -ExecutionPolicy Bypass -File restaurar.ps1
$ErrorActionPreference = 'Stop'
$dest  = Join-Path $env:USERPROFILE '.claude'
$vault = Join-Path $env:USERPROFILE 'Jarvis\vault'
if (Test-Path $dest) { Copy-Item $dest ("$dest.antes-" + (Get-Date -Format yyyyMMdd-HHmmss)) -Recurse }
New-Item -ItemType Directory -Force $dest, $vault | Out-Null
Copy-Item "$PSScriptRoot\claude\*" $dest -Recurse -Force
Copy-Item "$PSScriptRoot\vault\*" $vault -Recurse -Force
$json = @{ vault = $vault } | ConvertTo-Json
[IO.File]::WriteAllText((Join-Path $dest 'jarvis.json'), $json, (New-Object Text.UTF8Encoding $false))
Write-Host "Jarvis restaurado em $dest e vault em $vault. Abra o Claude Code e faca login."
