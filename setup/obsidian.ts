// Obsidian syntax for Slidev: lets a note from an Obsidian vault be presented as it is.
// Runs in Node on each slide's Markdown before it is parsed (see setup/transformers.ts).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path'

const IMAGE = /\.(?:png|jpe?g|gif|svg|webp|avif|bmp)$/i
const VIDEO = /\.(?:mp4|webm|ogv|mov)$/i

/** The vault is the nearest folder up from the note that holds `.obsidian`; without one, the note's folder. */
export function findVault(dir: string): string {
  for (let d = resolve(dir); ; d = dirname(d)) {
    if (existsSync(join(d, '.obsidian'))) return d
    if (dirname(d) === d) return resolve(dir)
  }
}

const indexes = new Map<string, string[]>()
function scan(root: string, dir = root, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.') || name === 'node_modules') continue
    const p = join(dir, name)
    if (statSync(p).isDirectory()) scan(root, p, out)
    else out.push(relative(root, p).split(sep).join('/'))
  }
  return out
}

/**
 * Finds a linked file the way Obsidian does: a path relative to the note or the vault,
 * or else the file of that name anywhere in the vault, preferring the shortest path.
 * Returns an absolute path, or undefined.
 */
export function resolveInVault(link: string, fromDir: string, vault: string): string | undefined {
  link = safeDecode(link).replace(/^\/+/, '')
  const names = extname(link) ? [link] : [link, `${link}.md`]
  for (const n of names) {
    for (const base of [fromDir, vault]) {
      const p = resolve(base, n)
      if (p.startsWith(vault) && existsSync(p) && statSync(p).isFile()) return p
    }
  }
  const find = (files: string[]) => files
    .filter(f => names.some(n => f === n || f.endsWith(`/${n}`)))
    .sort((a, b) => a.length - b.length)[0]
  let hit = find(indexes.get(vault) ?? [])
  if (!hit) { // the vault may have changed since the last scan
    indexes.set(vault, scan(vault))
    hit = find(indexes.get(vault)!)
  }
  return hit && join(vault, hit)
}

function safeDecode(s: string) {
  try { return decodeURIComponent(s) }
  catch { return s }
}

/**
 * The URL of a vault file on a slide. A build imports it by a path relative to the slide's file, which
 * bundles it. The dev server (also used for export) serves only files below the slide's folder by
 * relative path, so there it gets Vite's `/@fs/` URL, which reaches the rest of `server.fs.allow`.
 */
function src(file: string, ctx: Context) {
  const posix = file.split(sep).join('/')
  if (ctx.dev) return encodeURI(`/@fs${posix.startsWith('/') ? '' : '/'}${posix}`)
  const rel = relative(ctx.slideDir ?? ctx.fromDir, file).split(sep).join('/')
  return encodeURI(rel.startsWith('.') ? rel : `./${rel}`)
}

const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** `|300` or `|300x200` sets the size; any other text after `|` is the alt text. */
function media(file: string, ctx: Context, opts: string | undefined, alt: string) {
  const size = opts?.match(/^\s*(\d+)(?:\s*x\s*(\d+))?\s*$/)
  const a = size ? alt : (opts?.trim() || alt)
  const dims = size ? ` width="${size[1]}"${size[2] ? ` height="${size[2]}"` : ''}` : ''
  return VIDEO.test(file)
    ? `<video src="${src(file, ctx)}"${dims} controls></video>`
    : `<img src="${src(file, ctx)}" alt="${attr(a)}"${dims}>`
}

/** The part of a note an embed asks for: the whole body without frontmatter, or one heading's section. */
function section(note: string, heading?: string) {
  const body = note.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '')
  if (!heading) return body.trim()
  const lines = body.split('\n')
  const start = lines.findIndex(l => /^#{1,6}\s/.test(l) && l.replace(/^#+\s+/, '').trim() === heading.trim())
  if (start < 0) return ''
  const level = lines[start].match(/^#+/)![0].length
  const end = lines.findIndex((l, i) => i > start && new RegExp(`^#{1,${level}}\\s`).test(l))
  return lines.slice(start + 1, end < 0 ? undefined : end).join('\n').trim()
}

const label = (target: string) => basename(target.replace(/\.md$/i, ''))

/** Obsidian callouts become `<div class="callout">` with a title paragraph; the body stays Markdown. */
function callouts(md: string) {
  return md.replace(
    /^> ?\[!(\w[\w-]*)\][+-]? *(.*)\n((?:>.*(?:\n|$))*)/gm,
    (_, type: string, title: string, body: string) => {
      const text = body.split('\n').map(l => l.replace(/^> ?/, '')).join('\n').trim()
      const head = title.trim() || type[0].toUpperCase() + type.slice(1).toLowerCase()
      return `<div class="callout" data-callout="${type.toLowerCase()}">\n<p class="callout-title">${head}</p>\n\n${text}\n\n</div>\n`
    },
  )
}

export interface Context {
  /** where links are resolved from: the folder of the note they are written in */
  fromDir: string
  vault: string
  /** the folder of the slide's own file, when a transcluded note is being rewritten */
  slideDir?: string
  /** Slidev's dev server or export, rather than a build */
  dev?: boolean
  depth?: number
}

/** Rewrites Obsidian syntax in text that is not code. */
function prose(md: string, ctx: Context): string {
  const { fromDir, vault, depth = 0 } = ctx
  md = md.replace(/%%[\s\S]*?%%/g, '') // Obsidian comments are private
  md = callouts(md)

  // ![[file]], ![[file|300]], ![[note]], ![[note#Heading]]
  md = md.replace(/!\[\[([^\]|#^]+)(#\^?[^\]|]*)?(?:\\?\|([^\]]*))?\]\]/g, (whole, target: string, anchor = '', opts?: string) => {
    const file = resolveInVault(target.trim(), fromDir, vault)
    if (file && (IMAGE.test(file) || VIDEO.test(file))) return media(file, ctx, opts, basename(target, extname(target)))
    if (file && /\.md$/i.test(file) && depth < 3 && !anchor.startsWith('#^')) {
      const text = section(readFileSync(file, 'utf8'), anchor.slice(1) || undefined)
      return obsidianToSlidev(text, { ...ctx, fromDir: dirname(file), slideDir: ctx.slideDir ?? fromDir, depth: depth + 1 })
    }
    return opts?.trim() || label(target) // shortcut: PDFs, audio and block references (#^id) are shown as their name
  })

  // ![alt](attachments/x.png) and ![alt|300](x.png): Obsidian paths, relative to the note or the vault
  md = md.replace(/!\[([^\]|]*)(?:\|([^\]]*))?\]\(<?([^)>\s]+(?: [^)>]+)?)>?\)/g, (whole, alt: string, opts: string | undefined, path: string) => {
    if (/^(?:[a-z][\w+.-]*:|\/|#)/i.test(path) || (path.startsWith('.') && !opts)) return whole
    const file = resolveInVault(path, fromDir, vault)
    return file ? media(file, ctx, opts, alt) : whole
  })

  // [[note]], [[note|alias]], [[note#heading]]: a slide cannot open a note, so keep the words
  md = md.replace(/\[\[([^\]|#]*)(#[^\]|]*)?(?:\\?\|([^\]]*))?\]\]/g, (_, target: string, anchor = '', alias?: string) =>
    alias?.trim() || [target && label(target), anchor.replace(/^#\^?/, '')].filter(Boolean).join(' › '))

  return md.replace(/(^|[^=\w])==(?=\S)([^=\n]*?\S)==(?!=)/g, '$1<mark>$2</mark>') // ==highlight==
}

/** Applies `prose` outside fenced code blocks and inline code. */
export function obsidianToSlidev(md: string, ctx: Context): string {
  const code = /^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1[ \t]*$|`[^`\n]+`/gm
  let out = ''
  let last = 0
  for (const m of md.matchAll(code)) {
    out += prose(md.slice(last, m.index), ctx) + m[0]
    last = m.index! + m[0].length
  }
  return out + prose(md.slice(last), ctx)
}
