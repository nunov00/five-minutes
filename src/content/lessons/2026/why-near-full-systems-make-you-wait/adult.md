---
title: Why can a slightly busier checkout more than double your wait?
description: Three more shoppers an hour can turn a nine-minute wait into nineteen. What happened to the spare minutes?
takeaway: Halve the spare time a cashier has to clear a rush and the average wait can more than double.
question: A busy cashier can serve 60 people an hour. If arrivals rise from 40 to 50 an hour, why might the same rush take twice as long to clear?
answer: At 40 arrivals an hour there’s room for 20 extra shoppers. At 50 there’s room for just 10. On average, a rush of 20 extra shoppers now takes two hours to clear instead of one.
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
    caption: Each numbered bar shows 45 seconds at the till. In the lower diagram, shopper 2 arrives at 15 seconds. The yellow strip shows their wait. The gap afterwards gives the cashier time to catch up.[^1]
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
    afterParagraph: 10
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

Say a rush leaves six people at the checkout. New shoppers keep coming. At six extra people an hour, the cashier catches up in one hour on average. At three extra people an hour, it takes two hours on average. More shoppers arrive while the line is still there.[^2]

What does that mean for your wait? In one simple model, the gaps between arrivals and the times at the till vary independently. Each follows an **exponential distribution**. Short gaps and quick visits are common. Long ones are rare.[^2]

Everyone joins one line and gets served in order. Let the shop run long enough for the effect of starting empty to fade. That’s **steady state**. The line still grows and shrinks, but its average settles down. A shop that opens empty this evening could look quite different.[^2]

In this model, divide the busy percentage by the spare percentage to get the average wait in minutes **before service**. At 90% busy, 90 divided by 10 gives **9 minutes**. Divide 90 by 5 instead and you get 18. But the cashier is now 95% busy, so it’s 95 divided by 5, or **19 minutes**.[^2]

Add the minute at the till and the total goes from ten to twenty minutes. The total doubles. The part you spend waiting more than doubles.
