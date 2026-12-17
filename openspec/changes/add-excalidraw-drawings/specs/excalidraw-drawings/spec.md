# Spec Delta

## Purpose

Lets a slide show an Excalidraw drawing as a clean, local, inline SVG figure in the theme's style, from plain Markdown and from Obsidian embeds.

## ADDED Requirements

### Requirement: Drawing component
The theme SHALL provide an `<Excalidraw>` component that shows an SVG drawing as a figure scaled to the width of its slide column, with an optional caption below it.

#### Scenario: Drawing from a file
- **WHEN** a slide contains `<Excalidraw src="flow.svg" caption="The request path" />` and `flow.svg` exists next to the slide's file
- **THEN** the slide shows the drawing inline with the caption below it

#### Scenario: Wide drawing
- **WHEN** the drawing is wider than the text column
- **THEN** it is scaled down to the column and keeps its proportions

### Requirement: Obsidian embeds find the export
In a note, `![[name.excalidraw]]`, `![[name.excalidraw.md]]` and `![[name.svg]]` SHALL resolve through the vault lookup to the drawing's SVG export and show it as an `<Excalidraw>` figure. The text after `|` SHALL set the width when it is a number and the accessible name otherwise.

#### Scenario: Plugin auto-export
- **WHEN** a note embeds `![[Latency path.excalidraw]]` and the vault holds `Latency path.excalidraw.md` and `Latency path.excalidraw.svg`
- **THEN** the slide shows the SVG, not the text of the `.md` file

#### Scenario: Width
- **WHEN** the embed is `![[Latency path.excalidraw|480]]`
- **THEN** the drawing is 480 px wide at most

### Requirement: Missing or stale export
When no SVG export is found for a drawing, the slide SHALL show the drawing's name as a visible placeholder and the build SHALL print a warning that says how to export the SVG, without failing. When the export is older than its scene file, the slide SHALL show the export and the build SHALL print a stale warning.

#### Scenario: Scene without export
- **WHEN** a note embeds a drawing that has a scene file and no SVG
- **THEN** the slide shows the name, a warning is printed, and the build succeeds

#### Scenario: Stale export
- **WHEN** the scene file is newer than its SVG export
- **THEN** the slide shows the SVG and a warning names the drawing

### Requirement: Paper, not a white box
The drawing SHALL be drawn on the slide's background: a full-canvas background rectangle in the SVG is removed unless the author sets `background`.

#### Scenario: Default
- **WHEN** an exported SVG starts with a white background rectangle
- **THEN** the slide shows the drawing on the theme's paper colour

#### Scenario: Opt in
- **WHEN** the component has the attribute `background`
- **THEN** the drawing keeps its own background

### Requirement: Local and inert
The inlined SVG SHALL NOT contain scripts, event-handler attributes, references to remote URLs or remote `@font-face` rules, and its text SHALL keep the font family the drawing was made with.

#### Scenario: Remote font in the export
- **WHEN** the SVG contains an `@font-face` rule with an `https://` source
- **THEN** the rule is removed and the text renders in the installed font of the same family, or in the drawing's fallback font if it is not installed

#### Scenario: Script in the SVG
- **WHEN** the SVG contains a `<script>` element or an `onload` attribute
- **THEN** both are removed

### Requirement: Excalidraw fonts come from the computer
The theme SHALL NOT ship or declare Excalidraw font files. The drawing's text SHALL use the font families installed on the computer, and an `@font-face` rule with a `data:` source in the export SHALL be kept.

#### Scenario: Offline
- **WHEN** the Excalidraw fonts are installed and a deck with a drawing is shown with no network access
- **THEN** the drawing's text renders in its Excalidraw font

#### Scenario: Font embedded in the export
- **WHEN** the SVG contains an `@font-face` rule with a `data:` source
- **THEN** the rule is kept and the text renders in that font

#### Scenario: PDF export
- **WHEN** the Excalidraw fonts are installed and the deck is exported to PDF
- **THEN** the drawing's text is set in the same fonts as on screen

#### Scenario: No fonts in the package
- **WHEN** the package is packed
- **THEN** it contains no Excalidraw font file

### Requirement: Accessible figure
The figure SHALL expose the drawing as an image with an accessible name taken from the alt text, or else from the caption, or else from the file name.

#### Scenario: Alt text
- **WHEN** the author gives alt text
- **THEN** the figure's image role carries that text as its name

### Requirement: Same result in dev, build and export
A slide SHALL show the same drawing in the dev server, in `build` and in `export`, with no network request for the drawing.

#### Scenario: Static build
- **WHEN** the deck is built and served from a folder with no access to the vault
- **THEN** the drawings still show
