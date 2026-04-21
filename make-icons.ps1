# Script pour générer icon-192.png et icon-512.png depuis icon.svg
# Nécessite : Inkscape ou ImageMagick installé
# OU utiliser https://realfavicongenerator.net avec icon.svg

# Option 1 — Inkscape (si installé)
$inkscape = "C:\Program Files\Inkscape\bin\inkscape.exe"
if (Test-Path $inkscape) {
    & $inkscape --export-type=png --export-width=192 --export-filename="icon-192.png" icon.svg
    & $inkscape --export-type=png --export-width=512 --export-filename="icon-512.png" icon.svg
    Write-Host "Icônes générées via Inkscape ✓"
    exit
}

# Option 2 — ImageMagick (si installé)
$magick = Get-Command magick -ErrorAction SilentlyContinue
if ($magick) {
    magick -background none -size 192x192 icon.svg icon-192.png
    magick -background none -size 512x512 icon.svg icon-512.png
    Write-Host "Icônes générées via ImageMagick ✓"
    exit
}

Write-Host @"
Aucun outil trouvé. Générez les icônes en ligne :
  → https://realfavicongenerator.net
  → Uploadez icons/icon.svg
  → Téléchargez icon-192.png et icon-512.png dans ce dossier icons/
"@
