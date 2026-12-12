# Instala o Jarvis no PC (vale para todos os projetos do Claude Code):
#   powershell -ExecutionPolicy Bypass -File restaurar.ps1
# Na nuvem nao precisa: o Claude Code le o CLAUDE.md e a pasta .claude deste repositorio.
$ErrorActionPreference = 'Stop'
$dest  = Join-Path $env:USERPROFILE '.claude'
$vault = Join-Path $env:USERPROFILE 'Jarvis\vault'
if (Test-Path $dest) { Copy-Item $dest ("$dest.antes-" + (Get-Date -Format yyyyMMdd-HHmmss)) -Recurse }
New-Item -ItemType Directory -Force $dest, $vault | Out-Null
Copy-Item "$PSScriptRoot\.claude\*" $dest -Recurse -Force
Copy-Item "$PSScriptRoot\vault\*" $vault -Recurse -Force
# CLAUDE.md global so importa a persona (sem sobrescrever o que ja existir)
$global = Join-Path $dest 'CLAUDE.md'
if (-not (Test-Path $global) -or -not (Select-String -Path $global -Pattern '@JARVIS.md' -Quiet)) {
  Add-Content -Path $global -Value "`n@JARVIS.md" -Encoding UTF8
}
$json = @{ vault = $vault } | ConvertTo-Json
[IO.File]::WriteAllText((Join-Path $dest 'jarvis.json'), $json, (New-Object Text.UTF8Encoding $false))
Write-Host "Jarvis instalado em $dest e vault em $vault. Abra o Claude Code e faca login."
