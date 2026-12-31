# slidev-theme-tufte

[![NPM version](https://img.shields.io/npm/v/slidev-theme-tufte?color=a00000&label=)](https://www.npmjs.com/package/slidev-theme-tufte)

This [Slidev](https://sli.dev) theme follows the ideas of Edward Tufte's *The Visual Display of Quantitative Information* and his later books.

Slides are set in one serif typeface on warm off-white paper. A margin column holds notes and sources, as in Tufte's own books. Decoration that does not help the reader is left out.

Use it if you present numbers, arguments and evidence rather than stock photos.

## Install

Add the theme to the headmatter of your `slides.md`:

```yaml
---
theme: tufte
---
```

Slidev offers to install the theme when you start it. You can also install it yourself:

```bash
npm install slidev-theme-tufte
```

The theme needs Slidev 52 or later. The Slidev documentation explains [how themes work](https://sli.dev/guide/theme-addon#use-theme).

## Slides from Obsidian notes

You can present a note from an [Obsidian](https://obsidian.md) vault directly. The theme translates the Obsidian syntax a note usually contains, so the same file works as a note and as a deck:

- `![[chart.png|480]]` embeds an image from anywhere in the vault.
- `![[Other note#Heading]]` embeds the text of another note.
- `[[Note|text]]` becomes plain text, since a slide cannot open a note.
- `> [!note] Title` callouts are set like quotations with a small-caps label, without boxes or icons.
- `==highlights==` use the theme's `<mark>`.
- `%%comments%%` are left out.

Put Slidev and the theme into a hidden `.slidev` folder in the vault. Then preview the note inside Obsidian with the community plugin [Slidev](https://community.obsidian.md/plugins/slidev). To present and export it, run `npx slidev "../Talks/My talk.md"` from that folder.

[`docs/obsidian.md`](docs/obsidian.md) walks through the setup and compares the two ways. It also explains how to write a note that works as a deck. [`examples/vault`](examples/vault) is a small vault to try it with.

## Screenshots

These are the slides of [`example.md`](example.md), which shows the theme's layouts and components.

![Cover](screenshots/1.png)
![Statement](screenshots/2.png)
![Text with a margin and a sparkline](screenshots/3.png)
![Bars, labelled directly](screenshots/4.png)
![Table with three rules](screenshots/5.png)
![Small multiples](screenshots/6.png)
![Section](screenshots/7.png)
![Code](screenshots/8.png)
![Mermaid diagram](screenshots/9.png)
![Speaker notes in the margin](screenshots/10.png)

## The ideas behind it

For Tufte, a slide, a chart or a page exists to show evidence, and everything else on it competes for the reader's attention.

Most presentation software adds frames, gradients, logos and animations by default. This theme starts without them, so a deck in plain Markdown needs no cleaning up.

### Show the data

The content gets the whole slide. There are no logos, progress bars or background images, and slide transitions are off. If something moves on screen, the data should have changed.

Headers, footers and page numbers are off by default too. The theme offers them as [an option](#header-and-footer), but Tufte would leave them out.

### Spend the ink on data

Tufte measures a graphic by its *data-ink ratio*, the share of the ink that represents data. The theme removes the rest wherever it can.

Tables have three horizontal rules, above the header, below it and at the bottom, but no vertical lines or striped rows. Code blocks get a thin line on the left instead of a coloured box. The bar chart component draws only bars and labels, without an axis, gridlines or a legend.

### No chartjunk

Shadows, gradients, 3-D effects and colour for its own sake make a chart harder to read. So Mermaid diagrams use Mermaid's `neutral` theme, in greys and in the same serif as the text. Code is highlighted with Shiki's `min-light` theme, which uses few colours.

### Colour means something

The palette is dark ink on warm paper, plus a single red. The red is for the one thing a slide is about, such as the latest value in a sparkline. It stands out because the theme has no other accent colour.

### Be honest about scale

The bars in `<Bars>` always start at zero, so a bar's length is proportional to its value. Tufte calls this keeping the *lie factor* at one. To compare several bar charts side by side, give them the same `max`: they then share one scale.

### Label things where they are

Names and values stand next to the marks they belong to, so the reader does not have to match colours against a legend.

### Put words and graphics together

Tufte invented the *sparkline*, a word-sized chart that sits inside a sentence. With `<Sparkline>` you can write "response times fell from 43.7 s to 11.2 s" and put the trend right after the numbers.

### Small multiples

To compare many cases, Tufte draws the same small chart once for each. The charts share one design and one scale, so any difference between them comes from the data. The `multiples` class arranges them in a grid.

### Write sentences, not bullet points

In *The Cognitive Style of PowerPoint*, Tufte argues that bullet outlines chop reasoning into fragments and hide how the points relate. The `statement` layout sets one complete sentence in large type instead.

Lists still work, with an en dash as the marker and little indentation.

### Use the margin

Tufte's books put sidenotes, sources and captions in a wide outer margin, not in footnotes at the end. That way a note sits beside the text it refers to. Add a `::margin::` section to a slide to get such a column.

### Set the type for reading

All text is set in [TeX Gyre Pagella](https://www.gust.org.pl/projects/e-foundry/tex-gyre/pagella), a free version of Palatino. It comes close to the typefaces in Tufte's books.

Numbers in running text use old-style figures, which blend into the text. Numbers in tables use lining, equal-width figures, so the columns line up. Headings are not bold, and a line of text holds about 65 characters.

## Usage

### Layouts

The theme comes with six layouts:

| Layout | What it is for |
|---|---|
| `default` | Normal slides with a text column. Add `::margin::` for notes, sources and captions in a margin column. |
| `cover` | The title slide, made of type only: title, italic subtitle and author line. The margin is optional. |
| `statement` | One complete sentence in large type, as an alternative to a bullet list. Use `<small>` for a source line. |
| `section` | A divider between parts of a talk, with a large italic title at the bottom left. |
| `fullwidth` | Wide figures, diagrams, tables and small multiples. The `::margin::` text becomes a caption below the content. |
| `notes` | Like `default`, but the margin shows the slide's speaker notes, so an exported or printed deck reads like a handout. A `::margin::` section takes precedence over the notes. A slide with neither looks like `default`. |

The `notes` layout puts the speaker notes on the slide itself, so the audience reads them too. Use it for decks you hand out, and keep private notes off those slides. Presenter view still shows the notes as usual.

Slidev's built-in layouts, such as `center`, `quote` or `two-cols`, keep working and take on the theme's typography.

#### Cover

```markdown
---
theme: tufte
layout: cover
---

# Response times in 2026

What changed, release by release

Christoph Martel · November 2026

::margin::

Data: production logs, January to October.
```

The first paragraph after the title becomes the italic subtitle. Everything after it is set in grey.

#### Text with a margin

```markdown
## Response times fell by three quarters

Median response time fell from 43.7 s to 11.2 s <Sparkline :values="[43.7, 40.1, 35.2, 28.9, 19.4, 14.0, 11.2]" />
over seven releases, mostly thanks to the new <span class="accent">render cache</span>.

::margin::

Medians of 1,200 requests per release. Source: production logs.
```

Without `::margin::`, the slide has a single text column.

#### Statement

```markdown
---
layout: statement
---

Most of the time went into rendering, not parsing.

<small>Profiler traces, release 0.3</small>
```

#### Full width with a caption

```markdown
---
layout: fullwidth
---

## Releases

| Release | Median (s) | p95 (s) |
|---|---:|---:|
| 0.1 | 43.7 | 61.2 |
| 0.3 | 11.2 | 15.8 |

::margin::

Right-aligned columns (`---:`) line up because tables use equal-width figures.
```

#### Section

```markdown
---
layout: section
---

# Results

You can add an optional line underneath, which is set in grey.
```

### Header and footer

Leave headers and footers out unless your audience needs them. Running heads repeat on every slide and carry no evidence, which is what Tufte discourages. They are off by default, and the example deck does without them.

Some decks need them anyway. A page number helps when people refer back to a slide in questions. An author line helps when slides get passed around as a PDF.

Like the running heads in a book, a small line of text can appear at the top and bottom of each slide. It can hold the title of the talk, your name or the page number. Both lines are optional, and so are the left and right part of each. Set them up once in the headmatter:

```yaml
---
theme: tufte
title: Response times in 2026
themeConfig:
  header:
    left: '{title}'
    right: Christoph Martel
  footer:
    right: '{page}'
---
```

`{title}` stands for the title of the deck, `{page}` for the current slide number and `{total}` for the number of slides. So `'{page} / {total}'` also works.

The lines are set in grey small caps without rules or boxes, so they do not compete with the content.

The first slide and slides with the `cover` layout never show them, just as a book's title page has no running head. `section` slides leave them out too, but `header: true` or `footer: true` in the slide's frontmatter turns them back on. On any other slide, `header: false` or `footer: false` hides them.

Each part is plain text, so you can write anything there, such as the name of a conference or a date. YAML needs quotes around a value that contains a colon or starts with `{`:

```yaml
themeConfig:
  header:
    left: '{title}'
    right: Christoph Martel
  footer:
    left: Running heads, like a book’s
    right: '{page} / {total}'
```

To show the footer on a section slide, add `footer: true` to its frontmatter:

```markdown
---
layout: section
footer: true
---

# Results
```

### Components

#### `<Sparkline>`

A small line chart for use inside a sentence. It scales to the range of its own values. The last value is marked in red, the minimum and maximum in grey.

```markdown
Sales rose <Sparkline :values="[3, 5, 4, 8, 7, 9]" /> all year.
```

| Prop | Default | Description |
|---|---|---|
| `values` | required | The data series, as an array of numbers. |
| `width` | `72` | Width in pixels. |
| `height` | `16` | Height in pixels, about one line of text. |
| `extremes` | `true` | Whether to mark the minimum and maximum. |

#### `<Bars>`

A horizontal bar chart. The bars start at zero and are labelled directly, without an axis, a grid or a legend.

```markdown
<Bars :data="[{ label: 'parse', value: 4.2 }, { label: 'render', value: 31.5 }]" unit=" s" />
```

| Prop | Default | Description |
|---|---|---|
| `data` | required | The bars, as an array of `{ label, value }` objects. |
| `max` | the largest value | The value that fills the full width. Give several charts the same `max` so they share one scale. |
| `unit` | `''` | Text appended to each value, for example `" s"` or `"%"`. |
| `decimals` | `1` | How many decimals to show. |

### Classes and elements

A few classes and HTML elements have their own styling:

| | What it does |
|---|---|
| `<div class="multiples">` | Arranges its children in a grid for small multiples, three columns by default. Use `style="--cols: 4"` for a different number. |
| `<span class="accent">` | Sets text in the theme's red, for the one thing a slide is about. |
| `<mark>` | Highlights text with a pale yellow background. |
| `<small>` | Sets secondary text, such as sources or labels, smaller and in grey. |
| `> quote` | Sets quotations in italics and indents them, without a box or a bar. |

#### Small multiples

```html
<div class="multiples" style="--cols: 4">
  <div><Sparkline :values="[3, 4, 6, 5, 8]" :width="140" :height="40" /><br><small>north</small></div>
  <div><Sparkline :values="[6, 5, 5, 4, 3]" :width="140" :height="40" /><br><small>east</small></div>
  <div><Sparkline :values="[2, 3, 2, 4, 4]" :width="140" :height="40" /><br><small>south</small></div>
  <div><Sparkline :values="[5, 7, 6, 8, 9]" :width="140" :height="40" /><br><small>west</small></div>
</div>
```

### Code and diagrams

Code and diagrams need no configuration. Fenced code blocks are highlighted with Shiki's `min-light` theme and set in DejaVu Sans Mono. ` ```mermaid ` blocks use Mermaid's `neutral` theme and the slide's serif.

### Defaults

The theme sets these Slidev options. You can override any of them in your own headmatter:

```yaml
colorSchema: light
aspectRatio: 16/9
canvasWidth: 980
transition: none
fonts:
  sans: TeX Gyre Pagella
  serif: TeX Gyre Pagella
  mono: DejaVu Sans Mono
  provider: none
```

There is no dark mode: the slides are meant to look like printed paper.

## Palette

| Token | Value | Used for |
|---|---|---|
| `--paper` | `#fffff8` | the warm off-white background |
| `--ink` | `#111` | text and data |
| `--muted` | `#5a5a55` | margin notes, captions and other secondary text |
| `--rule` | `#111` | the rules in tables |
| `--hairline` | `#d6d3c4` | the thin line next to code blocks |
| `--accent` | `#a00000` | the single red |
| `--mark` | `#fbefb0` | the `<mark>` highlight |

The colours are CSS variables on `:root` in [`styles/tufte.css`](styles/tufte.css). To change one, put a `style.css` next to your slides and redefine it there:

```css
:root { --accent: #1f5fa8; }
```

## Fonts

The theme does not load any web fonts, so your slides look the same whether you are online or offline and when you export them to PDF. This means the fonts have to be installed on the computer you present or export from. The npm package contains no fonts.

In a clone of this repository, `make fonts` installs them on Linux and macOS. It downloads each font from its own project, checks it against the SHA-256 in [`fonts.txt`](https://github.com/abits/slidev-theme-tufte/blob/main/fonts.txt) and copies it with its licence into your user font folder. `make fonts FONTS_DIR=folder` uses another folder. A second run works offline.

If you installed the theme from npm, or work on Windows, install these two yourself:

- [TeX Gyre Pagella](https://www.gust.org.pl/projects/e-foundry/tex-gyre/pagella) for text
- [DejaVu Sans Mono](https://dejavu-fonts.github.io/) for code

```bash
pacman -S tex-gyre-fonts ttf-dejavu      # Arch
apt install tex-gyre fonts-dejavu        # Debian, Ubuntu
brew install --cask font-tex-gyre-pagella font-dejavu   # macOS
```

`make fonts` also installs the fonts Excalidraw uses: Excalifont, Virgil, Nunito, Lilita One, Comic Shanns, Cascadia Code, Assistant and Liberation Sans. The theme itself does not need them.

Both text fonts also come with TeX Live. If they are missing, the theme falls back to ETBembo, Palatino or Georgia, whichever is available.

## Further reading

- Edward Tufte, *The Visual Display of Quantitative Information* (1983, 2nd edition 2001)
- Edward Tufte, *Envisioning Information* (1990)
- Edward Tufte, *Beautiful Evidence* (2006), which introduces sparklines and discusses how to combine words and images
- Edward Tufte, *The Cognitive Style of PowerPoint* (2003)
- [tufte-css](https://edwardtufte.github.io/tufte-css/), which applies the same ideas to web pages

## Contributing

Every workflow of this repository is a `make` target, and `make` on its own lists them. You need GNU make and a POSIX shell. Targets install the dependencies first when they are missing or older than `package-lock.json`.

To work on the theme, run `make dev`. It opens `example.md` in the browser and shows changes to that file or to `styles/tufte.css` immediately. `make dev DECK=other.md PORT=3031` serves another deck or port.

The Obsidian support lives in `setup/obsidian.ts`. `make test` runs its tests with Node's built-in test runner and needs Node 22.18 or later. `make vault` tries it in a real deck: it serves `examples/vault/Talks/Response times.md` with your working copy as the theme.

Larger changes are planned with [OpenSpec](https://github.com/Fission-AI/OpenSpec) in `openspec/`. A small team of Claude Code sub-agents works on them, and [`docs/team.md`](docs/team.md) describes the flow. `make spec-list` and `make spec-validate` show and check the changes in flight, and `make sync-issues` mirrors their tasks into GitHub Issues.

Run `make check` before a commit. It runs the tests, the prose lint and the build. `make lint-md` runs the prose lint alone.

`make export` creates a PDF of `example.md`, and `make screenshot` regenerates the PNG files in `screenshots/`. Both need Playwright's Chromium, which `make install-browser` installs. To use a browser already on your system, pass its path, for example `make screenshot CHROMIUM=/usr/bin/chromium`.

`make clean` removes the build output and PDFs.

## Releasing

1. Run `make release BUMP=patch` on an up-to-date `main` with a clean working tree. `BUMP` can also be `minor` or `major`. The target runs `make check`, bumps the version, creates the commit and tag, and pushes both. The push matters because npmjs.com loads this README's screenshots from the GitHub repository.
2. Run `make publish CONFIRM=yes`. You need to run `npm login` once beforehand. The target lists what goes into the package, checks that the commit carries a pushed version tag, and publishes. The package holds only `components`, `layouts`, `setup`, `styles`, `slide-bottom.vue`, the README and the license. `make pack` shows the list without publishing.

## Credits and legal

This theme is an independent project. It is not affiliated with, endorsed by or sponsored by Edward Tufte or Graphics Press. His name only describes the design ideas the theme follows.

The main inspiration was [tufte-css](https://github.com/edwardtufte/tufte-css) by Dave Liepmann and contributors, under the MIT license. The paper and ink colours, `#fffff8` and `#111`, and the Palatino fallback fonts are the same. No code from tufte-css is included.

The theme does not include any third-party code or fonts. It refers to the following by name only, and they are installed and licensed separately:

- [Obsidian](https://obsidian.md) and the community plugin [Slidev for Obsidian](https://github.com/nirtamir2/obsidian-slidev) by Nir Tamir, MIT license, which the Obsidian guide recommends but the theme does not depend on
- [Slidev](https://github.com/slidevjs/slidev), MIT license, which also provides [Shiki](https://github.com/shikijs/shiki) (MIT) with its `min-light` theme and [Mermaid](https://github.com/mermaid-js/mermaid) (MIT)
- [TeX Gyre Pagella](https://www.gust.org.pl/projects/e-foundry/tex-gyre/pagella), GUST Font License
- [DejaVu fonts](https://dejavu-fonts.github.io/License.html), Bitstream Vera license with public domain changes
- The Excalidraw fonts that `make fonts` downloads, listed with their sources and licenses in [`fonts.txt`](https://github.com/abits/slidev-theme-tufte/blob/main/fonts.txt)

## License

MIT © Christoph Martel. See [LICENSE](LICENSE).
