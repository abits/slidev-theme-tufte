# Spec Delta

## Purpose

Installs the fonts the theme names on the computer, from their own upstream sources, so the package never distributes a font.

## ADDED Requirements

### Requirement: Fonts come from their own upstream sources
`make fonts` SHALL download every font the theme names (TeX Gyre Pagella, DejaVu Sans Mono and the Excalidraw families) from the URLs listed in the repository's `fonts.txt`, and each URL SHALL point at a pinned release of the font's own project, never at a repackaging such as an npm package or a web font provider.

#### Scenario: Fresh computer
- **WHEN** a user runs `make fonts` on Linux or macOS with network access and none of the fonts installed
- **THEN** every family listed in `fonts.txt` is installed into the user font folder and the command exits 0

#### Scenario: Source list
- **WHEN** a reviewer reads `fonts.txt`
- **THEN** each line names one download with its SHA-256, and a comment names the family and its licence

### Requirement: Downloads are verified before install
Every download SHALL be checked against the SHA-256 in `fonts.txt` before any file from it is installed. A mismatch SHALL stop the command with a non-zero status, name the URL, and install nothing from that download.

#### Scenario: Changed upstream file
- **WHEN** a download's SHA-256 differs from the manifest
- **THEN** no file from it is installed, the cache keeps no copy of it, and `make fonts` exits non-zero with the URL in its message

### Requirement: Fonts install as system fonts
The fonts SHALL be installed into the user font folder (`~/.local/share/fonts/slidev-theme-tufte` on Linux, `~/Library/Fonts` on macOS, or `FONTS_DIR` when set), together with each font's licence text, so that browsers, Slidev's PDF export and Obsidian use them without any `@font-face` rule from the theme.

#### Scenario: PDF export
- **WHEN** `make fonts` has run and the user runs `make export`
- **THEN** the PDF's text is set in TeX Gyre Pagella and its code in DejaVu Sans Mono

#### Scenario: Font published only as WOFF2
- **WHEN** a download in `fonts.txt` is a `.woff2` file, such as Excalifont
- **THEN** it is verified against its checksum, decompressed to `.ttf` on the computer, and only the `.ttf` is installed, so that browsers use it as a system font

#### Scenario: Custom folder
- **WHEN** a user runs `make fonts FONTS_DIR=/tmp/f`
- **THEN** the files are installed into `/tmp/f` and nowhere else

#### Scenario: Licence texts
- **WHEN** `make fonts` has run
- **THEN** the install folder contains the licence text of every installed family

### Requirement: Repeat runs work offline
Verified downloads SHALL be kept in a git-ignored cache in the repository, and a later run SHALL install from the cache without network access when every cached file still matches its checksum.

#### Scenario: Second run offline
- **WHEN** `make fonts` has succeeded once and is run again without network access
- **THEN** it reinstalls from the cache and exits 0

### Requirement: The package distributes no fonts
The npm package SHALL contain no font file, no font licence text and no font manifest; fonts reach a computer only through `make fonts` or the user's own install.

#### Scenario: Pack
- **WHEN** a maintainer runs `make pack`
- **THEN** the listed files include no `.otf`, `.ttf`, `.woff` or `.woff2` file and no `fonts.txt`
