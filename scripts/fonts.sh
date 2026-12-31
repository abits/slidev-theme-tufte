#!/usr/bin/env bash
# fonts.sh — install the fonts listed in ./fonts.txt as system fonts.
#
# Each download is checked against its SHA-256 before anything from it is
# installed, and kept in .cache/fonts/ so that later runs work offline.
# FONTS_DIR overrides the target folder. Runs on Linux and macOS (bash 3.2).

set -euo pipefail

CACHE=.cache/fonts

fail() { printf 'fonts: %s\n' "$*" >&2; exit 1; }

target="${FONTS_DIR:-}"
os=$(uname -s)
case "$os" in
  Linux)  : "${target:=${XDG_DATA_HOME:-$HOME/.local/share}/fonts/slidev-theme-tufte}" ;;
  Darwin) : "${target:=$HOME/Library/Fonts}" ;;
  *)      fail "only Linux and macOS are supported; install the fonts by hand, see Fonts in README.md" ;;
esac

sha256() {
  if command -v sha256sum >/dev/null; then sha256sum < "$1"; else shasum -a 256 < "$1"; fi | cut -d' ' -f1
}

fetch() {
  local sha="$1" url="$2" download
  if [[ -f "$CACHE/$sha" && "$(sha256 "$CACHE/$sha")" == "$sha" ]]; then return; fi
  download=$(mktemp)
  curl -fsSL -o "$download" "$url" || fail "download failed: $url"
  [[ "$(sha256 "$download")" == "$sha" ]] || fail "checksum mismatch, nothing installed from $url"
  mv "$download" "$CACHE/$sha"
}

install_file() {
  local file="$1" name
  # Chromium ignores installed .woff2 files, so the decompressed .ttf is installed instead.
  if [[ "$file" == *.woff2 ]]; then
    woff2_decompress "$file" >/dev/null || fail "cannot decompress ${file##*/}"
    file="${file%.woff2}.ttf"
  fi
  name="${file##*/}"
  case "$name" in
    *.otf|*.ttf) font="$file" ;;
    *)           name="${family// /}-$name"; has_licence=1 ;;
  esac
  cp "$file" "$target/$name"
}

install_download() {
  local archive="$CACHE/$1" url="$2" unpacked="$CACHE/$1.files" name member
  shift 2
  mkdir -p "$unpacked"
  if (( $# == 0 )); then
    name="${url##*/}"
    name=$(printf '%b' "${name//%/\\x}")
    cp "$archive" "$unpacked/$name"
    install_file "$unpacked/$name"
    return
  fi
  case "$url" in
    *.zip)    unzip -qo "$archive" "$@" -d "$unpacked" ;;
    *.tar.gz) tar -xzf "$archive" -C "$unpacked" "$@" ;;
    *)        fail "members listed for a file that is no .zip or .tar.gz: $url" ;;
  esac || fail "missing file in archive, nothing installed from $url"
  for member in "$@"; do install_file "$unpacked/$member"; done
}

# shortcut: finds only the OFL as plain text in the font, extend for other embedded licences
finish_family() {
  local licence
  [[ -n "$family" ]] || return 0
  if (( ! has_licence )); then
    [[ -n "$font" ]] || fail "no font listed for $family"
    licence=$(LC_ALL=C tr -d '\0' < "$font" | LC_ALL=C sed -n '/This Font Software is licensed/,/OTHER DEALINGS IN THE FONT SOFTWARE\./{
      s/\(OTHER DEALINGS IN THE FONT SOFTWARE\.\).*/\1/
      s/^.*\(This Font Software is licensed\)/\1/
      p
    }')
    [[ -n "$licence" ]] || fail "no licence text for $family: add its URL to fonts.txt"
    printf '%s\n' "$licence" > "$target/${family// /}-OFL.txt"
  fi
  echo "$family"
}

mkdir -p "$CACHE" "$target"
families=()
family="" font="" has_licence=0
while read -r sha url members || [[ -n "$sha" ]]; do
  case "$sha" in
    '##')
      finish_family
      family="$url $members"
      family="${family%% (*}"
      families+=("$family")
      font="" has_licence=0
      ;;
    '#'*|'') ;;
    *)
      [[ -n "$family" ]] || fail "download listed before the first '## Family (licence)' line: $url"
      fetch "$sha" "$url"
      # shellcheck disable=SC2086  # members are separated by spaces
      install_download "$sha" "$url" $members
      ;;
  esac
done < fonts.txt
finish_family

echo "Installed into $target"

# fontconfig does not search a custom folder, so there is nothing to refresh or check.
if [[ "$os" == Linux && -z "${FONTS_DIR:-}" ]]; then
  fc-cache "$target"
  for family in "${families[@]}"; do
    [[ -n "$(fc-list "$family")" ]] || echo "fonts: fontconfig does not find $family" >&2
  done
fi
