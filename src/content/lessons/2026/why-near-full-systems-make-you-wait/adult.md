---
title: Why can a slightly busier checkout more than double your wait?
description: Three more shoppers an hour can turn a nine-minute wait into nineteen. What happened to the spare minutes?
takeaway: When work arrives in bursts, even a small gap between demand and capacity gives a queue a chance to shrink.
question: A shop serves 60 people an hour on average when busy. Why might a rush take twice as long to clear if arrivals rise from 54 to 57 an hour?
answer: At 54 arrivals an hour the cashier can catch up by six shoppers an hour on average. At 57 the cashier can catch up by only three.
searchTerms: [waiting in line, checkout queues, waiting times, spare capacity, utilisation, M/M/1]
figures:
- id: checkout
  role: lead
  figure:
    type: image
    src: /lesson-media/why-near-full-systems-make-you-wait-vshop.webp
    width: 1200
    height: 800
    afterParagraph: 1
    alt: A cashier scans an orange. A man holding just a carton of milk waits behind a shopper with a full basket.
    caption: One carton of milk, two people ahead. How long will it take to reach the till? Illustration.
- id: timing
  role: explanation
  figure:
    type: image
    src: /lesson-media/why-near-full-systems-make-you-wait-vtimes.png
    width: 1160
    height: 800
    afterParagraph: 4
    alt: With arrivals at 0, 60 and 120 seconds nobody waits. Move the second arrival to 15 seconds and that shopper waits 30 seconds. The third still starts at 120.
    caption: Each numbered bar shows 45 seconds at the till. The yellow strip marks shopper 2’s wait before service. The gap afterwards gives the cashier time to catch up.[^1]
- id: waits
  role: explanation
  figure:
    type: comparison-bars
    data:
      style: proportional
      unit: minutes waiting before service
      items:
      - {label: 50% busy, value: 1, display: "1 min"}
      - {label: 80% busy, value: 4, display: "4 min"}
      - {label: 90% busy, value: 9, display: "9 min"}
      - {label: 95% busy, value: 19, display: "19 min"}
    afterParagraph: 9
    alt: At 50, 80, 90 and 95 per cent busy, the average waits before service are 1, 4, 9 and 19 minutes.
    caption: Long-run averages for one cashier taking a minute per shopper on average, with random arrivals and service times as described above.[^2]
    description: The bars start at zero and show time waiting before service begins. For this model, divide the busy percentage by the spare percentage to get the average wait in minutes.
---
You join the checkout queue with just a carton of milk. The cashier is as quick as ever. How can a few extra shoppers an hour make your wait so much longer?

Shoppers sometimes arrive close together. A busy cashier has few quiet moments to clear one rush before the next begins.[^2]

Suppose each shopper takes exactly 45 seconds at the till. Three people arrive a minute apart. Each finds the cashier free. Now move just the second shopper forward. What happens if they arrive 15 seconds after the first?

The second shopper waits 30 seconds. By the time the third arrives, the cashier is free again. The same three people came through in the same time, yet one had to wait.[^1]

## Where the spare minutes go

Now let baskets vary too. One shopper buys milk, another unloads a trolley. Our cashier takes **one minute on average** per shopper. With a queue to work through, that’s 60 people an hour on average.

If 54 arrive each hour on average, the cashier is busy 90% of the time. That leaves room for six extra people an hour. Raise arrivals to 57 and the cashier is 95% busy. **Half the room to catch up has gone.**[^2]

To put a number on the wait, we need a rule for the gaps between shoppers and the time each spends at the till. In one simple model, both vary independently. Short times are common and long ones are rare. Each follows an **exponential distribution**. Even after a long quiet spell, the chance of someone arriving in the next ten seconds stays the same.[^2]

Everyone joins one line and gets served in order. Let the shop run long enough for the effect of starting empty to fade. That’s **steady state**. The line still grows and shrinks, but its average settles down.[^2]

In this model, divide the busy share by the spare share to get the average wait in minutes **before service**. At 90% busy, 90 divided by 10 gives **9 minutes**. At 95%, 95 divided by 5 gives **19 minutes**. These are long-run averages, so a shop that opens empty this evening could look quite different.[^2]

Add the minute at the till and the total goes from ten to twenty minutes. The total doubles. The part you spend waiting more than doubles.
