# Proposal

## Why

The theme sets its text in TeX Gyre Pagella and its code in DejaVu Sans Mono, and from `add-excalidraw-drawings` on, drawings use Excalidraw's fonts. None of them may come from a web font provider (intend.md), so today each user installs the fonts by hand from the README. Where one is missing, for example in a fresh clone, in CI or on a borrowed computer, the browser silently falls back to Palatino or Georgia, and the PDF export and the screenshots change without a warning.

Shipping the font files in the npm package would fix that, but it makes this project a distributor of third-party fonts. The Excalidraw fonts in `@excalidraw/excalidraw` 0.18.1 show why this is risky: the package carries no licence texts, the Cascadia Code file has Microsoft EULA metadata, Liberation Sans is the old Ascender build, Excalifont's metadata says "All rights reserved", and Lilita One is a Google Fonts subset under its Reserved Font Name (OFL FAQ Q2.2, Q2.6). A `postinstall` download is no alternative: pnpm 10 blocks dependency lifecycle scripts by default, and npm 12 has announced the same.

## What Changes

- Add `make fonts`, which downloads each font from its own upstream source (the font's own project, never a repackaging), checks every download against a pinned SHA-256, and installs the files into the user's font folder, so the browser, Slidev's PDF export and Obsidian find them as system fonts.
- The list of sources is one manifest in the repository, `fonts.txt`: checksum, URL, and the files to take from an archive. It names TeX Gyre Pagella, DejaVu Sans Mono and the Excalidraw families (Excalifont, Virgil, Nunito, Lilita One, Comic Shanns, Cascadia Code, Liberation Sans, Assistant).
- Downloads are cached in `.cache/fonts/` (git-ignored), so a second run works offline and verifies the cache instead of downloading again.
- The npm package keeps shipping no font file. `fonts.txt`, the script and the Makefile are not in `files`.
- README and intend.md say how fonts reach a computer: `make fonts` in a clone, or the listed sources and package-manager commands for users who install the theme from npm.
- `add-excalidraw-drawings` drops its "Excalidraw fonts ship with the theme" requirement and its vendoring tasks; drawings use the installed fonts like the rest of the theme.

## Capabilities

### New Capabilities

- `font-install`: fetching the theme's fonts from their upstream sources, verifying and installing them on the computer, without the package distributing them.

### Modified Capabilities

None in `openspec/specs/`. The `make-workflows` help lists the new target by its description comment, so that spec needs no change. The open change `add-excalidraw-drawings` is revised in the same pull request.

## Impact

- New `fonts.txt` (manifest) and `scripts/fonts.sh` (download, verify, install), a `fonts` target in the `Makefile`, `.cache/` in `.gitignore`.
- Tests in `test/` for the manifest parsing and the checksum failure, with downloads mocked.
- `README.md` (Fonts section, Licences section), `intend.md` (Constraints), `docs/obsidian.md` (link to the Fonts section stays valid).
- Needs `curl`, `unzip`, `woff2_decompress` and `sha256sum` or `shasum` on the computer; `fc-cache` on Linux. No new npm dependency.
- No change to the npm package's contents or to `styles/`.
