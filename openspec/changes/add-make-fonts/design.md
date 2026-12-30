# Design

## Context

- The theme names its fonts and loads none: `package.json` sets Slidev's `fonts.provider: none`, and `styles/tufte.css` has a fallback stack (`"TeX Gyre Pagella", "ETBembo", Palatino, …`). The README lists install commands for Arch, Debian and macOS.
- Since `add-make-interface`, the Makefile is the one interface for every workflow; targets take options as make variables and list themselves in `make` help.
- Licences: TeX Gyre Pagella is under the GUST Font License, which is legally identical to the LPPL 1.3c ([TUG](https://tug.org/fonts/licenses/gfl.html)); DejaVu under the Bitstream Vera licence; the Excalidraw families under the SIL OFL 1.1, except Comic Shanns (MIT). The obligations of these licences attach to redistribution. A user who downloads a font from its licensor receives it under that licence directly; this project only publishes a URL and a checksum.
- Checked 2026-12-06 with fontTools on `@excalidraw/excalidraw` 0.18.1: the Latin files of the eight families total about 0.5 MB, the CJK family Xiaolai 13 MB. The package's files are not a clean source (see proposal.md), so each family is fetched from its own project.

## Goals / Non-Goals

**Goals:**

- One command makes a computer render the theme as intended, online and offline, in dev, build, PDF export and Obsidian.
- Every byte installed is the one the upstream project published, verified by checksum.
- This project distributes no font file.

**Non-Goals:**

- Installing fonts for users of the npm package automatically (`postinstall`, a CLI in the package). The README covers them.
- Windows. The target fails with a message there; the README's manual steps apply.
- Subsetting, converting or renaming fonts. Files are installed as published.
- CJK and other non-Latin Excalidraw subsets (Xiaolai).

## Decisions

- **A make target, not `postinstall`.** pnpm 10 skips dependency lifecycle scripts by default ([Socket](https://socket.dev/blog/pnpm-10-0-0-blocks-lifecycle-scripts-by-default)) and npm 12 announced the same default ([Semgrep](https://semgrep.dev/blog/2026/rip-npm-postinstall-scripts-npm-v12-default-change)); a script would also need the network on every install and would write into `node_modules`, which a reinstall deletes. Alternative: a `bin` in the package (`npx slidev-theme-tufte fonts`). Rejected for now: it puts the manifest into the package and adds a CLI to maintain for a step the README can describe.
- **Install as system fonts, not as `@font-face` files.** The files go to the user font folder: `$XDG_DATA_HOME/fonts/slidev-theme-tufte` (default `~/.local/share/fonts/slidev-theme-tufte`) on Linux, followed by `fc-cache`, and `~/Library/Fonts` on macOS. `FONTS_DIR=` overrides it. Chromium, which Slidev uses for export, and Obsidian's Electron both find system fonts, so `styles/` and `provider: none` stay as they are. Alternative: copy into the project and declare `@font-face` rules. Rejected: it works only in this clone and not for a deck in a vault.
- **One manifest, `fonts.txt`.** One line per download: `sha256 url [member …]`, where members are paths inside a `.zip` or `.tar.gz` (Liberation is published only as the latter); a line without members is a single file. `#` starts a comment; a `## Family (licence)` line names the family, as the font file spells it, for the lines below it. Pinned release URLs (GitHub release assets, GUST's versioned zip), never "latest" or a CTAN mirror path that changes with each version. Alternative: JSON. Rejected: a shell script can read the plain format without `jq`.
- **`scripts/fonts.sh` does the work**, the target only calls it, as `sync-issues` does. Steps per line: use `.cache/fonts/<sha256>` if it exists and matches, otherwise download with `curl -fL` to a temporary file and move it into the cache only after the checksum matches; then unpack into `.cache/fonts/<sha256>.files/` and copy the fonts into `FONTS_DIR`. `sha256sum`, or `shasum -a 256` on macOS.
- **Fail closed, per line.** A checksum mismatch or a missing member stops the run with a non-zero status, names the URL, and installs nothing from that line; lines already installed stay. Re-running is safe: installing overwrites files with the same bytes.
- **WOFF2 downloads are decompressed to TTF on the user's computer.** Excalifont's only upstream file is a WOFF2. Checked 2026-12-30 in the cloud container (fontconfig 2.15): `fc-list` lists an installed `.woff2`, but Chromium does not use it and falls back (DejaVu Sans Mono in the test); the same font decompressed to `.ttf` renders as Excalifont. So `scripts/fonts.sh` turns every verified `.woff2` into a `.ttf` with `woff2_decompress` (Google's `woff2` tools, `apt install woff2`, `brew install woff2`) and installs only the `.ttf`. Decompression changes the container, not the glyphs; it happens privately on the user's computer and is not redistributed, which the OFL allows (OFL FAQ Q2.2 restricts names only for distributed Modified Versions). The checksum is checked on the download, before decompression. Alternative: fontTools in Python. Rejected: it needs a Python package with brotli, where `woff2_decompress` is one system package.
- **Licence texts travel with the fonts.** Each archive's licence file is listed as a member and installed beside the fonts; where the archive has none, or the download is a single file, the manifest adds the licence file's URL as its own line. Licence files are installed as `<Family>-<file name>`, because several are called `LICENSE` or `OFL.txt`.
- **Check after install.** On Linux the target runs `fc-list` for each family name in the manifest comments and reports any that fontconfig does not see. With `FONTS_DIR` set it skips `fc-cache` and the check, since fontconfig does not search that folder. On macOS it prints the folder instead.
- **Cascadia Code 2111.01, not the newest release.** 2404.23 and 2407.24 are 150 MB downloads, 2111.01 is 25 MB. Only the static Regular is installed, the one style Excalidraw uses.

## Risks / Trade-offs

- [An upstream URL disappears or a release is replaced] → The checksum fails loudly; the fix is a new line in `fonts.txt`. The cache keeps working computers working.
- [Upstream builds differ slightly from the ones Excalidraw bundles, for example Liberation Sans 2.x instead of 1.x] → Metric-compatible by design; a drawing may differ by a few pixels from excalidraw.com. Accepted.
- [Two fonts carry another family name than Excalidraw uses] → Checked 2026-12-31 in Chromium: the installed Virgil answers to `Virgil 3 YOFF`, not `Virgil`, and Cascadia Code to `Cascadia Code`, not `Cascadia`. A drawing that names `Virgil` or `Cascadia` without embedding the font falls back. `add-excalidraw-drawings` has to map these names (its task 2.1); renaming the installed files is a non-goal here.
- [Excalifont's upstream licence is stated inconsistently (OFL on the page body, MIT in the page's meta, no licence in the file's name table)] → We do not redistribute it, so either licence allows the user's download. Checked 2026-12-30: the font file's licence field (name ID 13) holds the OFL 1.1 text, while its copyright field still says "All rights reserved". The OFL text in the file is what the user receives; `fonts.sh` writes it next to the font as `Excalifont-OFL.txt`.
- [Users of the npm package do not run make] → The README's Fonts section lists the same sources; a missing font still falls back as today.
- [`fc-cache` or `unzip` missing] → `make fonts` checks with the Makefile's `need` helper and names the package to install.

## Open Questions

- Liberation Sans 2.1.5: its GitHub URL could not be reached from the cloud container on 2026-12-31. The SHA-256 comes from the copy on a MacPorts mirror; Homebrew's cask and the MacPorts Portfile list the same upstream URL with the same checksum. The first run on another computer checks the URL itself.
- None for Excalifont. Christoph named [plus.excalidraw.com/excalifont](https://plus.excalidraw.com/excalifont) as its source on 2026-12-30. Its download is `https://excalidraw.nyc3.cdn.digitaloceanspaces.com/fonts/Excalifont-Regular.woff2`: 52296 bytes, SHA-256 `ee41ec4c06bfa0728665499de6f4b4019e7953119ab20b5aeb5917f1609c3b2a`, font revision 1.0, 561 characters including German umlauts and the euro sign, `Last-Modified` 16 Sep 2024. The URL carries no version, so a new upstream file fails the checksum, as the first risk above describes, and needs a new line in `fonts.txt`.
- Whether macOS installs a font from `~/Library/Fonts` that came from a decompressed WOFF2 as reliably as Linux. Not tested; task 2.4 checks it on a Mac.
