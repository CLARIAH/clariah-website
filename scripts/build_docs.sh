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
for f in docs/nl/*.md; do
  name=$(basename "$f" .md)
  [ "$name" = "README" ] && continue
  pandoc "$f" -o "$out/$name.docx"
  pandoc "$f" -o "$out/$name.pdf" --defaults docs/nl/pdf.yaml
  echo "built $out/$name.pdf and $out/$name.docx"
done
