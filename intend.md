# Intend: slidev-theme-tufte

## Problem

Default slide themes add decoration that competes with the content: gradients, logos, big title bars, animated transitions. People who present numbers, arguments and evidence need slides that read like Tufte's handouts instead, and many of them already keep their material as notes in an Obsidian vault rather than in a separate slide file.

## Goals

- A Slidev theme that applies Tufte's principles: warm off-white paper, one serif typeface, a margin column for notes and sources, no chartjunk.
- Layouts and components for evidence: sidenotes, small multiples, sparklines, tables and figures with captions.
- An Obsidian note presents directly as a deck and still reads well in Obsidian.
- Installable from npm as `slidev-theme-tufte`, working with current Slidev releases.

## Constraints

- Slidev 52 or later (`engines.slidev`); light colour scheme only.
- Fonts are local (TeX Gyre Pagella, DejaVu Sans Mono), no web font provider. The npm package ships no font; `make fonts` fetches each from its own project.
- Maintained by one person with Claude Code: conventions are enforced by tests, lint, and hooks rather than review alone.
