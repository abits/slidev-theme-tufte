# Slides from Obsidian notes

You can present an [Obsidian](https://obsidian.md) note as it is. The theme understands the Obsidian syntax a note usually contains, such as `[[wikilinks]]`, embedded images, callouts and `==highlights==`. So the note keeps reading well in Obsidian and turns into Tufte slides in Slidev.

This follows Tufte, who wrote that a presentation should grow out of the same material as a written report. In a vault, your notes, sources and figures are already in one place.

This page explains how to set up a vault and how to write a note that works as a deck. The folder [`examples/vault`](../examples/vault) is a small vault with one talk in it. To follow along, open it in Obsidian with *Open folder as vault*.

![The example talk from examples/vault](../screenshots/obsidian.png)

## How it works

The note *is* the deck: you do not need to copy it anywhere. Slidev reads a Markdown file and splits it into slides at each line that holds only `---`. An Obsidian note is a Markdown file too. Its properties are the same YAML block that Slidev reads as the deck's configuration.

What Slidev does not know is Obsidian's own syntax. So the theme adds a [Markdown transformer](https://sli.dev/custom/config-transformers) in `setup/transformers.ts`. It rewrites that syntax on each slide before Slidev parses it.

The transformer finds linked files the way Obsidian does. It tries a path relative to the note or to the vault. Failing that, it looks for the file's name anywhere in the vault. The vault is the nearest folder above the note that contains `.obsidian`.

## Setting up a vault

Slidev is a Node.js program, so it needs a small Node project with Slidev and the theme in it. Put that project in a folder called `.slidev` at the top of your vault.

The dot matters: Obsidian ignores folders whose name starts with one. Otherwise the thousands of Markdown files in `node_modules` would show up in search, in the graph and in the quick switcher.

```text
My vault/
├── .obsidian/
├── .slidev/              ← Slidev and the theme, invisible to Obsidian
│   ├── package.json
│   └── node_modules/
├── Attachments/
│   └── median by release.png
├── Notes/
│   └── Measurement.md
├── Talks/
│   └── Response times.md ← the deck
└── pnpm-workspace.yaml  ← only for the Obsidian plugin, see below
```

You need [Node.js](https://nodejs.org) 20.19, or 22.12 or later. You also need the two fonts listed under [Fonts](../README.md#fonts) in the README. Then there are two ways to work, and you can combine them.

### Option A: the Slidev plugin for Obsidian

The community plugin [Slidev](https://community.obsidian.md/plugins/slidev) shows the deck in a pane next to the note and follows your cursor from slide to slide. It is written by Nir Tamir and [published](https://github.com/nirtamir2/obsidian-slidev) under the MIT license. It runs Slidev from a project folder in the vault, and its *Quick setup* creates exactly the `.slidev` folder described above.

1. In Obsidian, open *Settings → Community plugins → Browse*. Search for **Slidev**, install it and enable it. The plugin works in Obsidian for desktop only.
2. Open *Settings → Slidev* and run **Quick setup**. It creates `<vault>/.slidev/` and installs a Slidev starter there with npm.
3. Install the theme into that folder from a terminal:

   ```bash
   cd "/path/to/My vault/.slidev"
   npm install slidev-theme-tufte
   ```

4. Mark the vault as Slidev's workspace by creating a file `pnpm-workspace.yaml` at the top of the vault. The [reason](#why-the-vault-needs-pnpm-workspaceyaml) is explained below.

   ```bash
   cd "/path/to/My vault"
   echo 'packages: []' > pnpm-workspace.yaml
   ```

5. Open a note whose properties contain `theme: tufte`. Run the command **Slidev: Open presentation view** or click the ribbon icon.

Buttons above the preview open the deck or its presenter view in your browser.

The plugin imports your note into a temporary entry file inside `.slidev`. It also allows Slidev's server to read files from the vault. That is how embedded images in other folders reach the slides.

#### Why the vault needs `pnpm-workspace.yaml`

With Slidev 52.17.1 or later, the preview stays empty without this file, whatever the theme. Since that version, Slidev imports a Markdown file with `src:` only if it lies inside the project or its workspace. Otherwise it drops the import with the error *Imported markdown escapes the project root*.

The plugin runs into this check because its entry file sits in `.slidev` and imports your note from outside that folder. Version 0.2.0 of the plugin pins Slidev 52.17.0, which predates the check. But any update of Slidev in `.slidev` brings it in.

The file makes the whole vault the workspace, so the import is allowed again. Slidev takes the nearest folder above the project that contains a `pnpm-workspace.yaml` as the workspace. A `package.json` with `workspaces` counts too. With the file in place, the example vault works with Slidev 52.17.0, 52.20.1 and 53.2.1, started the plugin's way.

The side effects are small:

- npm ignores the file.
- Obsidian does not list `.yaml` files unless *Detect all file extensions* is switched on.
- `src:` imports and code snippets in a deck may read any file in the vault. The plugin already lets Slidev's server read the vault, so little changes.
- If you install the packages in `.slidev` with pnpm instead of npm, pnpm treats the vault as a workspace too.

This is a workaround for a mismatch between the plugin and newer versions of Slidev. The fix belongs in the plugin, and a later version of it may make the file unnecessary.

### Option B: Slidev from a terminal

Without the plugin, you run Slidev yourself from the `.slidev` folder and hand it the note. This is also how you export a PDF or build a website from a note, since the plugin is made for previewing.

Set up the folder once. `npm init` refuses a folder whose name starts with a dot, so write the `package.json` by hand:

```bash
cd "/path/to/My vault"
mkdir .slidev && cd .slidev
echo '{ "name": "vault-slides", "private": true }' > package.json
npm install -D @slidev/cli slidev-theme-tufte playwright-chromium
```

You need `playwright-chromium` only for exporting. Then, from `.slidev`:

```bash
npx slidev "../Talks/Response times.md"                 # present, with live reload while you edit in Obsidian
npx slidev export "../Talks/Response times.md"          # a PDF
npx slidev build "../Talks/Response times.md" --out ../Exports/response-times  # a static website
```

If the plugin's Quick setup created the folder, add `playwright-chromium` the same way before exporting.

### Which one to use

| | Plugin (A) | Terminal (B) |
|---|---|---|
| Preview while writing | in Obsidian, next to the note, synchronised with the cursor | in the browser, reloads on save |
| PDF export and static build | not built in | yes |
| Setup | a community plugin, then one `npm install` | Node.js and a terminal |
| Runs on | Obsidian for desktop | any computer with Node.js |

Use the plugin while writing and the terminal for the PDF. Both work from the same `.slidev` folder.

Either way, Slidev runs code from the vault and from `node_modules` on your computer. So open only notes and install only packages you trust. The plugin's own documentation says the same.

## Writing a deck in a note

This is a short example. The full version is [`examples/vault/Talks/Response times.md`](../examples/vault/Talks/Response%20times.md).

````markdown
---
theme: tufte
title: Response times in 2026
layout: cover
tags: [talk]
---

# Response times in 2026

What changed, release by release

%% Obsidian comments never reach the slides. %%

---

```yaml
layout: statement
```

Most of the time went into ==rendering==, not parsing.

---

## The median fell by three quarters

![[median by release.png|480]]

::margin::

Medians per release; see [[Measurement|how we measured]].

---

## How we measured

![[Measurement#Sample]]

> [!warning] Mind the gap
> Cold starts are excluded, so the slowest requests are missing.
````

A few habits keep a note readable in both places:

- **Properties are the deck's configuration.** `theme: tufte`, `title`, the first slide's `layout` and any other [Slidev option](https://sli.dev/custom/) go into the note's properties. Obsidian's own properties such as `tags` or `aliases` can stay there, since Slidev ignores them.
- **`---` starts a new slide.** Obsidian draws it as a horizontal rule, so the note reads as sections divided by rules. Leave an empty line above it. Otherwise Markdown turns the line of text above it into a heading.
- **Write a slide's frontmatter as a `yaml` code block.** Slidev accepts `layout: statement` between two `---` lines or as a ` ```yaml ` block right after the slide break. Obsidian shows the first form as a stray heading and the second as a tidy code block. So use the second.
- **`::margin::` works as everywhere in this theme.** In Obsidian it is just a line of text between the slide's text and its margin note.
- **Speaker notes go into an HTML comment at the end of the slide**, `<!-- like this -->`. Obsidian hides those in reading view too. On a slide with `layout: notes`, the comment is printed in the margin instead, so the exported deck works as a handout.
- **Obsidian comments never reach the slides.** The theme removes `%% like this %%` altogether.
- **The theme's components work in notes.** `<Sparkline>` and `<Bars>` appear as text in Obsidian's editor and are drawn on the slides.

## What the theme translates

| In the note | On the slide |
|---|---|
| `![[chart.png]]`, `![[chart.png\|480]]`, `![[chart.png\|480x300]]` | The image, found anywhere in the vault. The number sets the width in pixels, two numbers set width and height. Any other text after `\|` becomes the alt text. |
| `![[clip.mp4]]` | A video with controls (`mp4`, `webm`, `ogv`, `mov`). |
| `![alt](Attachments/chart.png)`, `![alt\|480](chart.png)` | The image, with Obsidian's size syntax. Obsidian writes such paths relative to the vault when wikilinks are switched off. Web addresses and `./` paths are left to Slidev. |
| `![[Other note]]`, `![[Other note#Heading]]` | The text of the other note without its properties, or only the section under that heading. Embeds inside it are resolved as well, up to three levels deep. |
| `[[Note]]`, `[[Note\|text]]`, `[[Note#Heading]]` | The words of the link: `Note`, `text` or `Note › Heading`. A slide cannot open a note, so the link becomes plain text. |
| `> [!note] Title` and the following `>` lines | A callout, indented like a quotation, without a box, colour or icon. Its title is set in grey small caps. Without a title, the type stands there, such as *Warning*. Folding markers like `[!note]-` are ignored. |
| `==text==` | `<mark>`, the theme's pale yellow highlight. |
| `%% text %%` | Removed. |

Code blocks and inline code are left alone, so you can still show Obsidian syntax in a code example.

## Limits

- `#tags` in the text stay on the slides as text, because `#` also starts colours and anchors in HTML. Keep tags in the properties instead.
- Block references like `![[Note#^block-id]]`, PDF and audio embeds, nested callouts, Dataview queries and Canvas files are not translated. Embeds the theme cannot show are replaced by their name.
- Wikilinks become text, not links.
- When Slidev presents or exports, it runs as a server that may only read files from certain folders. The vault is allowed, both with the plugin and when you start Slidev from `.slidev` as in option B. If you keep notes outside the vault, add their folder to `server.fs.allow` in a [Vite configuration](https://sli.dev/custom/config-vite).
- Obsidian themes, CSS snippets and plugins have no effect on the slides. They change only how a note looks in Obsidian.
