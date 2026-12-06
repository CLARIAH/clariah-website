#!/usr/bin/env bash
# Build the PDF and Word versions of the Dutch documents in docs/nl/ into public/docs/, so they are published with
# the site (…/docs/handleiding.pdf, …/docs/handleiding.docx). Runs in .github/workflows/deploy.yml before the site
# build; the Markdown in docs/nl/ is the only source. Needs pandoc and XeLaTeX (TeX Live with TeX Gyre fonts).
#
# Usage: scripts/build_docs.sh
set -euo pipefail
cd "$(dirname "$0")/.."
out=public/docs
mkdir -p "$out"

# TeX Gyre Heros: from the TeX Live tree by file name (e.g. MacTeX), or as a system font by name (e.g. Ubuntu's
# fonts-texgyre). Falls back to the LaTeX default font if neither is there.
font=()
if kpsewhich texgyreheros-regular.otf > /dev/null 2>&1; then
  font=(-V mainfont=texgyreheros -V mainfontoptions=Extension=.otf -V mainfontoptions=UprightFont=*-regular
        -V mainfontoptions=BoldFont=*-bold -V mainfontoptions=ItalicFont=*-italic
        -V mainfontoptions=BoldItalicFont=*-bolditalic)
elif fc-list 2>/dev/null | grep -qi "TeX Gyre Heros"; then
  font=(-V "mainfont=TeX Gyre Heros")
fi
for f in docs/nl/*.md; do
  name=$(basename "$f" .md)
  [ "$name" = "README" ] && continue
  pandoc "$f" -o "$out/$name.docx"
  pandoc "$f" -o "$out/$name.pdf" --defaults docs/nl/pdf.yaml ${font[@]+"${font[@]}"}
  echo "built $out/$name.pdf and $out/$name.docx"
done
