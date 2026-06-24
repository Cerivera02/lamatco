Add-Type -AssemblyName System.Drawing

function Save-PwaIcon {
  param(
    [int]$Size,
    [string]$Path
  )

  $bmp = New-Object System.Drawing.Bitmap $Size, $Size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.Clear([System.Drawing.Color]::FromArgb(255, 29, 78, 216))

  $fontSize = [int]($Size * 0.45)
  $font = New-Object System.Drawing.Font('Arial', $fontSize, [System.Drawing.FontStyle]::Bold)
  $text = 'L'
  $textSize = $g.MeasureString($text, $font)
  $x = ($Size - $textSize.Width) / 2
  $y = ($Size - $textSize.Height) / 2 + ($textSize.Height * 0.08)
  $g.DrawString($text, $font, [System.Drawing.Brushes]::White, $x, $y)
  $bmp.Save($Path, [System.Drawing.Imaging.ImageFormat]::Png)

  $g.Dispose()
  $bmp.Dispose()
  $font.Dispose()
}

$base = Join-Path $PSScriptRoot '..\public'
Save-PwaIcon -Size 192 -Path (Join-Path $base 'pwa-192x192.png')
Save-PwaIcon -Size 512 -Path (Join-Path $base 'pwa-512x512.png')
Save-PwaIcon -Size 180 -Path (Join-Path $base 'apple-touch-icon.png')

Write-Output 'PWA icons generated'
