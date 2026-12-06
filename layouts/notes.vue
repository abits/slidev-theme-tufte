<!-- The default layout with the slide's own speaker notes in the margin; a `::margin::` section wins. The audience sees the notes. -->
<script setup lang="ts">
import { computed } from 'vue'
import { useNav, useSlideContext } from '@slidev/client'

const { $page } = useSlideContext()
const { slides } = useNav()
// Looked up by page number, not the current route, so overview and export show each slide's own note.
const slideInfo = computed(() => slides.value[$page.value - 1]?.meta?.slide)
const noteHTML = computed(() => slideInfo.value?.noteHTML?.trim())
const noteText = computed(() => slideInfo.value?.note?.trim())
</script>

<template>
  <div class="slidev-layout default notes" :class="{ 'with-margin': $slots.margin || noteHTML || noteText }">
    <div class="main"><slot /></div>
    <aside v-if="$slots.margin" class="margin"><slot name="margin" /></aside>
    <aside v-else-if="noteHTML" class="margin" v-html="noteHTML" />
    <aside v-else-if="noteText" class="margin"><p>{{ noteText }}</p></aside>
  </div>
</template>
