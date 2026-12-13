#!/bin/sh
# Régénère fiche-technique.pdf à partir de la section « Fiche technique » de index.html.
# Une seule source : on modifie la fiche dans index.html, puis on relance ce script.
# Usage, depuis la racine du site : sh outils/fiche-pdf.sh
set -e
cd "$(dirname "$0")/.."
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
URL="$(python3 -c "import pathlib; print(pathlib.Path('index.html').resolve().as_uri())")?impression=fiche"
"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf-no-header \
  --virtual-time-budget=3000 --print-to-pdf="$PWD/fiche-technique.pdf" "$URL" 2>/dev/null
echo "fiche-technique.pdf régénérée"
