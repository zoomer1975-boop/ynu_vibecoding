# Export every slide of a .pptx to PNG with the installed PowerPoint (COM). TD-006 visual check.
# Usage: powershell -File slides/render.ps1 -Deck slides/out/sample.pptx [-Width 1920]
# Output: slides/out/render/<deck>/slide-01.png ...
# Run ONE render at a time. If PowerPoint was already running, only the deck opened here is closed.
# (ASCII only: Windows PowerShell 5.1 reads BOM-less UTF-8 scripts as ANSI.)
param(
  [Parameter(Mandatory = $true)][string]$Deck,
  [int]$Width = 1920
)
$ErrorActionPreference = 'Stop'

$deckPath = (Resolve-Path $Deck).Path
$name = [IO.Path]::GetFileNameWithoutExtension($deckPath)
$outDir = Join-Path (Split-Path $deckPath -Parent) (Join-Path 'render' $name)
New-Item -ItemType Directory -Force $outDir | Out-Null
Get-ChildItem $outDir -Filter '*.png' | Remove-Item -Force

$wasRunning = [bool](Get-Process POWERPNT -ErrorAction SilentlyContinue)
$app = New-Object -ComObject PowerPoint.Application
$pres = $null
try {
  # Open(FileName, ReadOnly, Untitled, WithWindow) - msoTrue=-1, msoFalse=0
  $pres = $app.Presentations.Open($deckPath, -1, 0, 0)
  $height = [int]($Width * $pres.PageSetup.SlideHeight / $pres.PageSetup.SlideWidth)
  $count = $pres.Slides.Count
  for ($i = 1; $i -le $count; $i++) {
    $file = Join-Path $outDir ('slide-{0:D2}.png' -f $i)
    $pres.Slides.Item($i).Export($file, 'PNG', $Width, $height)
  }
  Write-Output "[render] $count slides -> $outDir"
}
finally {
  if ($pres) { $pres.Close() }
  if (-not $wasRunning) { $app.Quit() }
  [void][Runtime.InteropServices.Marshal]::ReleaseComObject($app)
}
