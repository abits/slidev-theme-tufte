// Runs scripts/fonts.sh in a temporary folder, with stubs for the network and the WOFF2 tool on PATH.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { test } from 'node:test'

const script = resolve(import.meta.dirname, '../scripts/fonts.sh')
// Holds pkg/Zipped.ttf ("zipped font") and pkg/LICENSE ("zip licence").
const zip = Buffer.from('UEsDBBQAAAAAAAAAIQCgEPF8CwAAAAsAAAAOAAAAcGtnL1ppcHBlZC50dGZ6aXBwZWQgZm9udFBLAwQUAAAAAAAAACEAlAzr0wsAAAALAAAACwAAAHBrZy9MSUNFTlNFemlwIGxpY2VuY2VQSwECFAMUAAAAAAAAACEAoBDxfAsAAAALAAAADgAAAAAAAAAAAAAAgAEAAAAAcGtnL1ppcHBlZC50dGZQSwECFAMUAAAAAAAAACEAlAzr0wsAAAALAAAACwAAAAAAAAAAAAAAgAE3AAAAcGtnL0xJQ0VOU0VQSwUGAAAAAAIAAgB1AAAAawAAAAAA', 'base64')
const ofl = 'This Font Software is licensed under the OFL.\nOTHER DEALINGS IN THE FONT SOFTWARE.'
const sha256 = (data: string | Buffer) => createHash('sha256').update(data).digest('hex')

function setup(web: Record<string, string | Buffer>, manifest: string) {
  const dir = mkdtempSync(join(tmpdir(), 'fonts-'))
  for (const d of ['bin', 'web']) mkdirSync(join(dir, d))
  for (const [name, data] of Object.entries(web)) writeFileSync(join(dir, 'web', name), data)
  writeFileSync(join(dir, 'fonts.txt'), manifest)
  // Called as: curl -fsSL -o <file> <url>
  writeFileSync(join(dir, 'bin/curl'), '#!/bin/sh\ncp "$FAKE_WEB/${4##*/}" "$3"\n', { mode: 0o755 })
  writeFileSync(join(dir, 'bin/woff2_decompress'), '#!/bin/sh\ncp "$1" "${1%.woff2}.ttf"\n', { mode: 0o755 })
  const out = join(dir, 'out')
  const run = (fakeWeb = join(dir, 'web')) => spawnSync('bash', [script], {
    cwd: dir,
    encoding: 'utf8',
    env: { ...process.env, PATH: `${join(dir, 'bin')}:${process.env.PATH}`, FAKE_WEB: fakeWeb, FONTS_DIR: out },
  })
  return { cache: join(dir, '.cache/fonts'), out, run, installed: () => readdirSync(out).sort() }
}

test('installs single files under their decoded name, with the licence named after the family', () => {
  const { out, run, installed } = setup(
    { 'My%20Font%5Bwght%5D.ttf': 'font', 'OFL.txt': 'licence' },
    `# A comment\n\n## My Font (OFL)\n${sha256('font')} https://x.test/My%20Font%5Bwght%5D.ttf\n${sha256('licence')} https://x.test/OFL.txt`,
  )

  const { status, stderr } = run()

  assert.equal(status, 0, stderr)
  assert.deepEqual(installed(), ['My Font[wght].ttf', 'MyFont-OFL.txt'])
  assert.equal(readFileSync(join(out, 'My Font[wght].ttf'), 'utf8'), 'font')
})

test('installs the listed members of a zip', () => {
  const { out, run, installed } = setup({ 'a.zip': zip }, `## Zipped (MIT)\n${sha256(zip)} https://x.test/a.zip pkg/Zipped.ttf pkg/LICENSE\n`)

  const { status, stderr } = run()

  assert.equal(status, 0, stderr)
  assert.deepEqual(installed(), ['Zipped-LICENSE', 'Zipped.ttf'])
  assert.equal(readFileSync(join(out, 'Zipped.ttf'), 'utf8'), 'zipped font')
})

test('a member missing from the archive installs nothing from it', () => {
  const { run, installed } = setup({ 'a.zip': zip }, `## Zipped (MIT)\n${sha256(zip)} https://x.test/a.zip pkg/Zipped.ttf pkg/Gone.ttf\n`)

  const { status, stderr } = run()

  assert.notEqual(status, 0)
  assert.match(stderr, /https:\/\/x\.test\/a\.zip/)
  assert.deepEqual(installed(), [])
})

test('a WOFF2 is installed as TTF, with the licence text embedded in it', () => {
  const font = `binary\0${ofl}\0binary`
  const { out, run, installed } = setup({ 'W.woff2': font }, `## Web Font (OFL)\n${sha256(font)} https://x.test/W.woff2\n`)

  const { status, stderr } = run()

  assert.equal(status, 0, stderr)
  assert.deepEqual(installed(), ['W.ttf', 'WebFont-OFL.txt'])
  assert.equal(readFileSync(join(out, 'WebFont-OFL.txt'), 'utf8'), `${ofl}\n`)
})

test('a font without any licence text fails', () => {
  const { run } = setup({ 'a.ttf': 'font' }, `## Bare (unknown)\n${sha256('font')} https://x.test/a.ttf\n`)

  const { status, stderr } = run()

  assert.notEqual(status, 0)
  assert.match(stderr, /no licence text for Bare/)
})

test('a checksum mismatch installs and caches nothing and names the URL', () => {
  const { cache, run, installed } = setup({ 'a.ttf': 'changed' }, `## A (OFL)\n${sha256('font')} https://x.test/a.ttf\n`)

  const { status, stderr } = run()

  assert.notEqual(status, 0)
  assert.match(stderr, /checksum mismatch.*https:\/\/x\.test\/a\.ttf/)
  assert.deepEqual(installed(), [])
  assert.deepEqual(readdirSync(cache), [])
})

test('a second run works offline, unless the cached file is damaged', () => {
  const { cache, run } = setup({ 'a.zip': zip }, `## Zipped (MIT)\n${sha256(zip)} https://x.test/a.zip pkg/Zipped.ttf pkg/LICENSE\n`)
  assert.equal(run().status, 0)

  assert.equal(run('/nonexistent').status, 0)

  assert.ok(existsSync(join(cache, sha256(zip))))
  writeFileSync(join(cache, sha256(zip)), 'damaged')
  assert.notEqual(run('/nonexistent').status, 0)
})
