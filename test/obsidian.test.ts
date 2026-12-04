// Run with `npm test` (node --test, Node 22.18 or later strips the types).
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { findVault, obsidianToSlidev } from '../setup/obsidian.ts'

const vault = mkdtempSync(join(tmpdir(), 'vault-'))
for (const d of ['.obsidian', 'Talks', 'Attachments/2026', 'Notes']) mkdirSync(join(vault, d), { recursive: true })
writeFileSync(join(vault, 'Attachments/2026/latency chart.png'), '')
writeFileSync(join(vault, 'Attachments/clip.mp4'), '')
writeFileSync(join(vault, 'Notes/Method.md'), '---\ntags: [x]\n---\nIntro.\n\n## Sample\nWe took ==1,200== requests.\n\n## Other\nNo.\n')
writeFileSync(join(vault, 'Notes/Figure.md'), '![[latency chart.png]]\n')
const fromDir = join(vault, 'Talks')
const run = (md: string) => obsidianToSlidev(md, { fromDir, vault: findVault(fromDir) })

test('finds the vault by its .obsidian folder', () => assert.equal(findVault(fromDir), vault))

test('image embeds resolve anywhere in the vault, with size', () => {
  assert.equal(run('![[latency chart.png|300]]'), '<img src="../Attachments/2026/latency%20chart.png" alt="latency chart" width="300">')
  assert.equal(run('![[latency chart.png|Median, by release]]'), '<img src="../Attachments/2026/latency%20chart.png" alt="Median, by release">')
  assert.equal(run('![[clip.mp4]]'), '<video src="../Attachments/clip.mp4" controls></video>')
})

test('the dev server gets /@fs/ URLs; transcluded images stay relative to the slide', () => {
  assert.equal(obsidianToSlidev('![[clip.mp4]]', { fromDir, vault, dev: true }), `<video src="/@fs${encodeURI(vault)}/Attachments/clip.mp4" controls></video>`)
  assert.equal(run('![[Figure]]'), '<img src="../Attachments/2026/latency%20chart.png" alt="latency chart">')
})

test('Markdown images with vault paths resolve, web and relative ones stay', () => {
  assert.equal(run('![Chart|200x100](Attachments/2026/latency%20chart.png)'), '<img src="../Attachments/2026/latency%20chart.png" alt="Chart" width="200" height="100">')
  assert.equal(run('![x](https://example.org/a.png)'), '![x](https://example.org/a.png)')
  assert.equal(run('![x](./a.png)'), '![x](./a.png)')
  assert.equal(run('![x](missing.png)'), '![x](missing.png)')
})

test('note embeds transclude the body or one section', () => {
  assert.equal(run('![[Method]]'), 'Intro.\n\n## Sample\nWe took <mark>1,200</mark> requests.\n\n## Other\nNo.')
  assert.equal(run('![[Method#Sample]]'), 'We took <mark>1,200</mark> requests.')
  assert.equal(run('![[Nowhere]]'), 'Nowhere')
})

test('wikilinks keep their words', () => {
  assert.equal(run('See [[Notes/Method]], [[Method|our method]] and [[Method#Sample]].'), 'See Method, our method and Method › Sample.')
  assert.equal(run('| [[Method\\|m]] |'), '| m |')
})

test('callouts', () => {
  assert.equal(run('> [!warning]- Mind the scale\n> Bars start at **zero**.\n\nAfter'),
    '<div class="callout" data-callout="warning">\n<p class="callout-title">Mind the scale</p>\n\nBars start at **zero**.\n\n</div>\n\nAfter')
  assert.match(run('> [!tip]\n> Short.'), /<p class="callout-title">Tip<\/p>/)
  assert.equal(run('> A plain quote.'), '> A plain quote.')
})

test('highlights and comments; code is left alone', () => {
  assert.equal(run('a ==key== b %%private\nnote%% c'), 'a <mark>key</mark> b  c')
  assert.equal(run('<div v-if="a==b && c==d">'), '<div v-if="a==b && c==d">')
  assert.equal(run('`[[x]] ==y==`'), '`[[x]] ==y==`')
  const fence = '```md\n![[latency chart.png]] [[a]] %%c%%\n```'
  assert.equal(run(`${fence}\n[[a]]`), `${fence}\na`)
})
