---
title: Why can a slightly busier checkout more than double your wait?
description: Three more shoppers an hour can turn a nine-minute wait into nineteen. What happened to the spare minutes?
takeaway: Halve the spare time a cashier has to clear a rush and the average wait can more than double.
question: A busy cashier can serve 60 people an hour. If arrivals rise from 40 to 50 an hour, why might the same rush take twice as long to clear?
answer: With 40 arriving and 60 served per hour, the line shrinks by 20 an hour on average. With 50 arriving, it shrinks by only 10. The cashier clears the rush half as fast.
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

Now let baskets vary too. One shopper buys milk, another unloads a trolley. Our cashier takes **one minute on average** per shopper. That’s 60 shoppers an hour when busy.

If 54 shoppers arrive each hour on average, the cashier is busy 90% of the time, with 10% to spare. Raise arrivals to 57 and only 5% is left. **Half the room to catch up has gone.**[^2]

Say a rush leaves six people at the checkout. While the line lasts, the cashier serves 60 an hour on average. If 54 shoppers join each hour, the line shrinks by six an hour. If 57 join, it shrinks by only three. So the same rush takes two hours to clear on average instead of one. More shoppers find a queue when they arrive.[^2]

What does that mean for your wait? Picture a model shop with one line, served in order. Gaps between arrivals and times at the till vary independently. Both follow an **exponential distribution**. Short times are common and long ones are rare. Let the shop run until the average line length settles down. That’s **steady state**. A shop that just opened could look quite different.[^2]

Count everyone ahead of you, including the shopper at the till. At 90% busy, you find nine people ahead on average.[^1] In this model, each adds a minute to your wait on average, even the shopper already being served. So you wait **9 minutes** before your turn. At 95% busy, you find nineteen people ahead and wait **19 minutes** on average.[^2]

Add your own minute at the till and the total doubles from ten to twenty minutes. Your wait more than doubles. The cashier works just as fast, with half as much time to catch up.
