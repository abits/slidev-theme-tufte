import { dirname } from 'node:path'
import { defineMarkdownTransformer, defineTransformersSetup } from '@slidev/types'
import { findVault, obsidianToSlidev } from './obsidian.ts'

// Obsidian notes as slides: wikilinks, embeds, callouts, ==highlights== and %%comments%%
const obsidian = defineMarkdownTransformer((ctx) => {
  const fromDir = dirname(ctx.slide.source.filepath)
  const before = ctx.s.toString()
  const after = obsidianToSlidev(before, {
    fromDir,
    vault: findVault(fromDir),
    dev: ctx.options.mode !== 'build',
  })
  if (after !== before && ctx.s.original.length)
    ctx.s.overwrite(0, ctx.s.original.length, after)
})

export default defineTransformersSetup(() => ({ pre: [obsidian] }))
