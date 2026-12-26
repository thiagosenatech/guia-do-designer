# Roda um job .jsx no Photoshop (Windows).
# Uso: powershell -ExecutionPolicy Bypass -File rodar.ps1 "C:\...\pasta do carrossel\job.jsx"
param([Parameter(Mandatory = $true)][string]$Job)
$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
if (-not (Test-Path -LiteralPath $Job)) { Write-Output "job não encontrado: $Job"; exit 1 }
$Job = (Resolve-Path -LiteralPath $Job).Path
$Dir = Split-Path -Parent $Job; $Here = Split-Path -Parent $MyInvocation.MyCommand.Path
$Prev = Join-Path $Dir "previa.jpg"
$Antes = if (Test-Path -LiteralPath $Prev) { (Get-Item -LiteralPath $Prev).LastWriteTime } else { $null }
try { $ps = New-Object -ComObject Photoshop.Application } catch { Write-Output "Photoshop não encontrado (abra o Photoshop e tente de novo)"; exit 1 }
try { $null = $ps.DoJavaScriptFile($Job) } catch { Write-Output "ERRO no script: $($_.Exception.Message)"; exit 1 }
$Log = Join-Path $Dir "log.txt"; if (Test-Path -LiteralPath $Log) { Get-Content -LiteralPath $Log -Encoding UTF8 -Tail 5 }
$Depois = if (Test-Path -LiteralPath $Prev) { (Get-Item -LiteralPath $Prev).LastWriteTime } else { $null }
if ($Depois -and $Depois -ne $Antes) {
  $py = if (Get-Command py -ErrorAction SilentlyContinue) { "py" } elseif (Get-Command python -ErrorAction SilentlyContinue) { "python" } else { $null }
  if ($py) { & $py (Join-Path $Here "previas.py") $Prev } else { Write-Output "BLOQUEADO: Python não encontrado, a arte não foi medida" }
} else { Write-Output "BLOQUEADO: sem prévia nova, a arte não foi medida" }
$Chk = Join-Path $Dir "checagem.txt"; if (Test-Path -LiteralPath $Chk) { Write-Output "--- checagem"; Get-Content -LiteralPath $Chk -Encoding UTF8 }
