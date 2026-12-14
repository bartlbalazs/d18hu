#!/usr/bin/env bash
# Regenerates src/fonts/ (run: pnpm fonts:subset). The output is committed; builds don't run this.
# Each face = Fontsource's "latin" file cut down to the characters Hungarian text uses
# + a tiny "hu" supplement with Ő ő Ű ű cut from "latin-ext". Keep TEXT_UNICODES in sync with
# the unicode-range values in src/styles/tokens.css.
set -euo pipefail

FONTTOOLS="fonttools==4.65.0"
BROTLI="brotli==1.2.0"
TEXT_UNICODES="U+0020-007E,U+00A0-00FF,U+2010-2027,U+2030-203A,U+20AC"
HU_UNICODES="U+0150,U+0151,U+0170,U+0171"
FEATURES="kern,liga,lnum,pnum,tnum"
OUT=src/fonts
rm -f "$OUT"/*.woff2
mkdir -p "$OUT"

# Carlito drops its hinting: it is most of the file size, and current browsers render unhinted outlines well.
faces=(
  "cormorant-garamond:400-normal:"
  "cormorant-garamond:400-italic:"
  "carlito:400-normal:--no-hinting"
  "carlito:700-normal:--no-hinting"
)

for face in "${faces[@]}"; do
  IFS=: read -r family style hinting <<<"$face"
  src="node_modules/@fontsource/${family}/files"
  uvx --from "$FONTTOOLS" --with "$BROTLI" pyftsubset "${src}/${family}-latin-${style}.woff2" \
    --unicodes="$TEXT_UNICODES" --flavor=woff2 --layout-features="$FEATURES" ${hinting} \
    --output-file="${OUT}/${family}-latin-${style}.woff2"
  uvx --from "$FONTTOOLS" --with "$BROTLI" pyftsubset "${src}/${family}-latin-ext-${style}.woff2" \
    --unicodes="$HU_UNICODES" --flavor=woff2 --layout-features="$FEATURES" ${hinting} \
    --output-file="${OUT}/${family}-hu-${style}.woff2"
done

rm -f "$OUT"/LICENSE-*.txt
cp node_modules/@fontsource/cormorant-garamond/LICENSE "${OUT}/LICENSE-cormorant-garamond.txt"
cp node_modules/@fontsource/carlito/LICENSE "${OUT}/LICENSE-carlito.txt"
ls -l "$OUT"
