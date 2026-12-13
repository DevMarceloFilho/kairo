# Instala o Kairo no PC (vale para todos os projetos do Claude Code):
#   powershell -ExecutionPolicy Bypass -File restaurar.ps1
# Na nuvem nao precisa: o Claude Code le o CLAUDE.md e a pasta .claude deste repositorio.
$ErrorActionPreference = 'Stop'
$dest  = Join-Path $env:USERPROFILE '.claude'
$vault = Join-Path $env:USERPROFILE 'Jarvis\vault'  # pasta do repositorio no PC (nome mantido)
if (Test-Path $dest) { Copy-Item $dest ("$dest.antes-" + (Get-Date -Format yyyyMMdd-HHmmss)) -Recurse }
New-Item -ItemType Directory -Force $dest, $vault | Out-Null
Copy-Item "$PSScriptRoot\.claude\*" $dest -Recurse -Force
Copy-Item "$PSScriptRoot\vault\*" $vault -Recurse -Force
# migracao: o assistente se chamava Jarvis; remove a skill, a persona e a importacao antigas
Remove-Item (Join-Path $dest 'skills\jarvis'), (Join-Path $dest 'JARVIS.md'), (Join-Path $dest 'jarvis.json') -Recurse -Force -ErrorAction SilentlyContinue
# CLAUDE.md global so importa a persona (sem sobrescrever o que ja existir)
$global = Join-Path $dest 'CLAUDE.md'
if (Test-Path $global) { Set-Content $global ((Get-Content $global) | Where-Object { $_.Trim() -ne '@JARVIS.md' }) -Encoding UTF8 }
if (-not (Test-Path $global) -or -not (Select-String -Path $global -Pattern '@KAIRO.md' -Quiet)) {
  Add-Content -Path $global -Value "`n@KAIRO.md" -Encoding UTF8
}
$json = @{ vault = $vault } | ConvertTo-Json
[IO.File]::WriteAllText((Join-Path $dest 'kairo.json'), $json, (New-Object Text.UTF8Encoding $false))
Write-Host "Kairo instalado em $dest e vault em $vault. Abra o Claude Code e faca login."
