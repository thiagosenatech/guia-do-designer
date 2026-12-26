# Renderiza uma peça de UI em HTML para PNG transparente 2x e recorta pelo alfa (Windows).
# Uso: powershell -ExecutionPolicy Bypass -File render_ui.ps1 peca.html saida.png LARGURA ALTURA
param([string]$Html, [string]$Out, [int]$W = 940, [int]$H = 700)
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$Here = Split-Path -Parent $MyInvocation.MyCommand.Path
$Html = (Resolve-Path -LiteralPath $Html).Path
$Out = [System.IO.Path]::GetFullPath((Join-Path (Get-Location) $Out))
$cands = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
           "$env:LocalAppData\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
           "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe")
$chrome = $cands | Where-Object { $_ -and (Test-Path -LiteralPath $_) } | Select-Object -First 1
if (-not $chrome) { Write-Output "Google Chrome (ou Edge) não encontrado"; exit 1 }
$py = if (Get-Command py -ErrorAction SilentlyContinue) { "py" } elseif (Get-Command python -ErrorAction SilentlyContinue) { "python" } else { $null }
if (-not $py) { Write-Output "Python não encontrado: instale em python.org e rode  py -m pip install pillow"; exit 1 }
& $py -c "import PIL" 2>$null; if ($LASTEXITCODE -ne 0) { Write-Output "Falta o Pillow: rode  $py -m pip install pillow"; exit 1 }
$url = "file:///" + ($Html -replace "\\", "/")
& $chrome --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=2 --default-background-color=00000000 "--window-size=$W,$H" "--screenshot=$Out" $url 2>$null | Out-Null
Start-Sleep -Milliseconds 300
& $py (Join-Path $Here "recortar.py") $Out; if ($LASTEXITCODE -eq 0) { Write-Output "ok: $Out" }
