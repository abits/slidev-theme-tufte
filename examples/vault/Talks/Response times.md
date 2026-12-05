---
theme: tufte
title: Response times in 2026
layout: cover
tags: [talk]
---

# Response times in 2026

What changed, release by release

Christoph Martel · November 2026

%% Obsidian comments like this one never reach the slides. %%

---

```yaml
layout: statement
```

Most of the time went into ==rendering==, not parsing.

<small>Profiler traces, release 0.3</small>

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

::margin::

Source: [[Measurement]].

<!--
Speaker notes: the last HTML comment on a slide. Obsidian hides it in reading view too.
-->
