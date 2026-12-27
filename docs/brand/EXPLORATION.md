# Logo exploration (Phase 1)

Three directions were drawn as SVGs in this folder, all built from DESIGN.md's
pine (`#4f9c73`) + clay (`#d98a5f`) palette, and rendered at 16/32/64/128px
(`compare.html`, not committed) before picking one.

1. **`option-1-canopy-cluster.svg`** — Three overlapping circles read as a leaf
   canopy and as three siblings standing shoulder to shoulder, on one trunk.
2. **`option-2-shelter-arch.svg`** — A single sheltering arch (roof/embrace)
   over a trunk that opens into two roots like open arms, leading with
   "shelter" over "tree."
3. **`option-3-branch-trio.svg`** — One trunk forks into three branches, each
   ending in a leaf-node; reads as "interlocking branches" and literally as
   three siblings supported by one shared trunk.

## Picked: Option 3, Branch trio

At 16px, Option 1 reads clearly but as a generic "tree" clipart silhouette —
the three-sibling idea is lost, it's just a rounded blob on a stick. Option 2
was the weakest: at 16px it's an ambiguous squiggle, more bridge/eyebrow than
tree or shelter. Option 3 stayed legible and distinct at every size tested
*because* of the dot-terminated branches — three accent-colored nodes on
pine strokes read as a specific, ownable mark rather than a stock icon, and
it directly encodes the product's premise (several siblings, one shared
trunk) rather than a generic nature motif.

`final-mark.svg` is the production glyph (transparent background, for the
in-app `<Logo>` component). `favicon-tile-source.svg` is the tiled version
(rounded-square pine background, cream glyph, clay dots) used to generate
the favicon/app-icon set — the same two-tone-on-a-dark-tile contrast
strategy as the previous favicon, since a self-contained high-contrast tile
is what actually stays legible in a browser tab regardless of OS theme.
