# Tasks

## 1. Sources

- [ ] 1.1 Find the pinned upstream release for each family (TeX Gyre Pagella from GUST, DejaVu from dejavu-fonts, Excalifont and Virgil from Excalidraw, Cascadia Code from microsoft/cascadia-code, Liberation Sans 2.x from liberationfonts, Nunito, Lilita One and Assistant from google/fonts, Comic Shanns from its own repository) and its licence file. Excalifont's source is settled in design.md (URL and SHA-256 from plus.excalidraw.com/excalifont); recheck its checksum. Write `fonts.txt` with one line per download, SHA-256 computed from the downloaded file, and a comment naming family and licence. Verify by downloading every URL once in a scratch folder and checking each with `sha256sum -c`.

## 2. Script and target

- [ ] 2.1 Write `scripts/fonts.sh`: parse `fonts.txt`, use or fill `.cache/fonts/`, verify SHA-256 before install, copy files or unzip members into `FONTS_DIR` (defaults per design.md), decompress each `.woff2` to `.ttf` with `woff2_decompress` and install only the `.ttf`, write the licence text embedded in a font that has no separate licence file (Excalifont), install licence files, run `fc-cache` and the `fc-list` check on Linux. Add `.cache/` to `.gitignore`. Verify with `make fonts FONTS_DIR=` set to a temporary folder: all files and licence texts are there and the exit status is 0.
- [ ] 2.2 Add the `fonts` target to the `Makefile` with a help comment that names `FONTS_DIR=`, and `need` checks for `curl`, `unzip`, `woff2_decompress` and a SHA-256 tool. Verify that `make` lists it and that a run with `PATH` lacking `unzip` stops with the install hint.
- [ ] 2.3 Add `node --test` tests for the manifest parsing (comments, single file, zip members) and for a checksum mismatch (no install, no cache entry, non-zero exit), with `curl` replaced by a stub on `PATH` and a temporary folder from the test framework. Verify with `make test`.
- [ ] 2.4 Verify on Linux and on a Mac that Chromium renders text in Excalifont after `make fonts` (for example with Playwright and the DevTools `CSS.getPlatformFontsForNode` call, which names the font actually used).
- [ ] 2.5 Verify offline reuse: run `make fonts` twice into a temporary folder, the second time with the network blocked (for example `HTTPS_PROXY` pointing at a closed port), and check it exits 0.

## 3. Docs and check

- [ ] 3.1 Rewrite the README Fonts section: `make fonts` in a clone; for npm users the same upstream sources and the package-manager commands; the package ships no fonts. Update the Licences section and the constraint in `intend.md`. Verify `make lint-md` passes.
- [ ] 3.2 Run `make fonts`, then `make export` and `make screenshot` in the cloud container (which has none of the fonts installed today), and verify with `pdffonts` that the PDF embeds TeX Gyre Pagella and DejaVu Sans Mono.
- [ ] 3.3 Run `make check` and `make pack`, and verify the pack lists no font file and no `fonts.txt`.

## Workflow follow-up

- Run `openspec validate add-make-fonts --strict` before review.
- Archive the change after merge, which creates `openspec/specs/font-install/`.
