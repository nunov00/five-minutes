---
title: What does a JPEG throw away when you save a photo?
description: Follow eight pixels across a sharp edge. Why does saving a smaller photo change pixels on both sides?
takeaway: JPEG rounds the strengths of patterns that make up a patch of pixels. Rebuilding the patch from those rounded numbers changes its shades.
question: A friend opens a heavily compressed JPEG and saves it at the highest quality. Will that restore the lost detail?
answer: No. The new file starts with the shades the first JPEG reconstructed. Several original pattern strengths could have rounded to the same number.
searchTerms: [JPEG compression, quantisation, photo quality, pixel brightness]
figures:
- id: feather
  role: lead
  figure:
    type: image
    src: /lesson-media/how-jpeg-makes-photos-smaller-vfeather.webp
    width: 1200
    height: 800
    afterParagraph: 1
    alt: Copper feather against deep teal, with part of its outline breaking into squares.
    caption: A feather has one outline and hundreds of fine barbs. Which details survive a smaller file? Conceptual illustration.
- id: edge
  role: explanation
  figure:
    type: image
    src: /lesson-media/how-jpeg-makes-photos-smaller-vedge.webp
    width: 1120
    height: 560
    afterParagraph: 4
    alt: Three rows cross the same edge. The original jumps from brightness 32 to 200. The coarsest JPEG instead goes from 69 to 159 at that boundary and reaches 212 one pixel later.
    caption: One row from an eight-by-eight grey patch, before saving and after decoding at two quality settings. Each number is the brightness of the square above it, from 0 (black) to 255 (white). Original JPEG encoding experiment.[^3]
---
Look where the bright feather meets the dark background. In the illustration its tip breaks into squares. In a photo saved as a small JPEG, a sharp outline can pick up a pale rim. Where does that extra shade come from? JPEG rounds numbers that describe the picture. When it rebuilds the edge, the shades no longer match the original.[^3]

Imagine a patch just eight pixels across and eight down. JPEG describes it with patterns: an even wash of brightness, broad bands of light and dark, and finer stripes. At each pixel, add the light and dark contributions from all the patterns. The amount of each pattern is its *strength*. With the right strengths, you get back the original shade. A sharp edge needs several patterns working together.[^3]

To save space, JPEG stores each strength in steps. With a step of ten, a strength of 23 is stored as two steps and comes back as 20. A strength of three becomes zero. Those zeros are cheap to store. Each pattern stretches across the whole patch. Change its strength and the shades on both sides of the edge can shift, leaving a light or dark band.[^3]

Try it on the edge below. In the original, the last dark square has brightness 32 and its bright neighbour has brightness 200. Look at the coarse JPEG: the dark square rose to **69**, the bright one fell to **159**, and the next square overshot to **212**. The edge lost contrast and gained a pale rim. The decoder faithfully rebuilt the patterns it received. The missing precision was lost when the file was saved.[^3]

## For the curious

Why can a photograph shrink so much? In a smooth sky there is little fine detail, so many stripe strengths are already small. Rounding leaves a long run of zeros that JPEG can describe compactly. On a sharp feather outline those same fine patterns matter, which makes their loss easier to see.[^1][^3]
