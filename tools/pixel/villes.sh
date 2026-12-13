#!/bin/bash
# Refait fond et tuiles des villes données, ex. : ./villes.sh verdun marseille bordeaux
set -e
cd "$(dirname "$0")"
M="${MAQUETTES:-$HOME/Library/CloudStorage/GoogleDrive-davisthe8th@gmail.com/My Drive/DAVISTHE8TH/02-ILLUSTRATIONS/SUZE/Colette}"
T="${TMPDIR:-/tmp}"
for v in "$@"; do
  case $v in
    verdun) f="Verdun Valley Pixel Landscape-3.png" ;;
    marseille) f="Marseille Pixel-Art Harbor Adventure-4.png" ;;
    bordeaux) f="Bordeaux Pixel-Art Riverside Adventure-5.png" ;;
    *) echo "ville inconnue : $v"; exit 1 ;;
  esac
  mkdir -p ../../assets/$v
  uv run --with pillow python nettoie.py "$M/$f" "$T/$v-propre.png" "$(node -e "console.log(JSON.stringify(require('./spec_$v.json').nettoie))")"
  uv run --with pillow python fond_ville.py "$T/$v-propre.png" ../../assets/$v/fond.webp spec_$v.json
  uv run --with pillow python tuiles.py ../../assets/$v/tuiles.png "$(cat palette_$v.json)"
  echo "$v : fond et tuiles faits"
done
