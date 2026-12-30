---
title: Can you draw this house in one stroke?
description: A square with an X inside it takes six lines. Add a roof and you have eight. Which drawing would you try first?
takeaway: Wherever an odd number of lines meet, one line has no partner, so your stroke must start or finish there.
question: Add a flagpole to the house by drawing one line from the roof peak straight up to a new dot. Can you still draw the whole thing in one stroke? Why?
answer: No. Three lines now meet at the peak and one ends at the tip of the pole. The bottom corners still have three each. Four dots would need to be the start or finish, but one stroke has only two ends.
searchTerms:
  - one stroke house puzzle
  - Eulerian path
  - graph theory
  - Haus vom Nikolaus
figures:
  - id: puzzle
    role: lead
    figure:
      type: image
      src: /lesson-media/how-to-draw-a-house-in-one-stroke-vlead.webp
      width: 1536
      height: 1024
      afterParagraph: 1
      alt: Two squares each have an X inside and a dot at each corner. The second has two sloping lines meeting at a fifth dot above the square. Neither X has a dot in the middle.
      caption: You can visit a dot more than once. Go straight through the centre of the X.[^1]
  - id: line-counts
    role: explanation
    figure:
      type: image
      src: /lesson-media/how-to-draw-a-house-in-one-stroke-vcounts.webp
      width: 1280
      height: 864
      afterParagraph: 6
      alt: The crossed square has a 3 at every corner. The house has a 4 at each top corner of the square, a 2 at the peak and a 3 at each bottom corner.
      caption: Each number counts the lines that meet there. The dark dots show odd numbers.[^1]
  - id: route
    role: explanation
    figure:
      type: image
      src: /lesson-media/how-to-draw-a-house-in-one-stroke-vroute.png
      width: 1320
      height: 1320
      afterParagraph: 8
      alt: From the bottom left, go right, up, left and down. Cross to the top right, follow both roof slopes to the top left, then cross to the bottom right.
      caption: Follow the arrows from one picture to the next without lifting your pencil.[^1]
---
Start with the square and its X. Can you trace every line exactly once without lifting your pencil? Now try the house.

**Only the house works.** Start at either bottom corner and finish at the other.[^1]

## What goes wrong at a corner?

Look at the top left corner of the square. Come up the left side and leave along the top. That uses two lines. When you come back along the diagonal, where can you go?

You have to stop. Each time you pass through a corner, you use two lines, one to arrive and one to leave. If an odd number of lines meet there, one has no partner.

That line must be the first or last one you draw. At the start you can leave without arriving. At the finish you can arrive without leaving.[^1]

All four corners of the crossed square have three lines each. Each corner needs to be a start or a finish. One stroke has only two ends.[^1]

The roof adds one line at each top corner. Each now has four lines, enough for two pairs. At the peak, the two slopes make a pair of their own. Only the bottom corners still have three lines.[^1]

## Try all eight lines

Start at the bottom left. Draw the square by going right, up, left and down.

Draw a diagonal to the top right. Follow the roof over the peak to the top left. Take the other diagonal to the bottom right. To start on the right, follow the arrows backwards.[^1]

The roof carries your pencil from one diagonal of the X to the other.
