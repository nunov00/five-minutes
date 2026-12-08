---
title: Why can two USB-C cables charge the same laptop differently?
description: Keep the laptop and its 100 W charger. Swap just the cable. A tiny chip can change how much power the charger offers.
takeaway: The cable limits what the charger can offer. The device chooses how much of that available power to request.
question: Your laptop can take 100 W and its cable supports 100 W. You plug it into a 65 W charger. Could swapping only the cable get the laptop to 100 W? Why?
answer: No. This time the charger sets the limit. Even a cable that can carry more cannot make the charger offer more than 65 W.
searchTerms:
- USB-C charging
- cable wattage
- USB Power Delivery
- electronic marker
figures:
- id: lead
  role: lead
  figure:
    type: image
    src: /lesson-media/why-usb-c-cables-charge-differently-vlead1.webp
    width: 1536
    height: 1024
    afterParagraph: 1
    alt: Two matching silver USB-C plugs, one on an ochre cord and one on a teal cord, beside a laptop.
    caption: Both plugs fit the same socket. Their shape alone tells you little about the power available.
---
You plug a laptop into its 100-watt charger. One USB-C cable lets it draw the full 100 watts. Swap in another cable with the same ends and the limit drops to 60. What changed? The charger found out how much current the cable could carry and changed its offer.[^1][^2]

Think of plugging in as a short conversation. The charger offers power settings. The laptop asks for one it can use. The plugs may match even when the wires inside are rated for different currents. Offering five amps through a cable built for three would exceed what that cable was designed to carry.[^2][^5]

How can the charger tell? The five-amp cable has a tiny chip called an **electronic marker** that reports its current rating. Suppose the other cable has no marker. Without confirmation that it can carry more, the charger offers at most three amps.[^2][^3][^5]

## Change one thing

Suppose the charger and laptop can both work at 20 volts. Power in watts is volts multiplied by amps. With a three-amp cable, the biggest offer at that voltage is 20 × 3, or **60 watts**. With a confirmed five-amp cable, the same charger can offer 20 × 5, or **100 watts**.[^1][^2]

Now unplug the laptop and connect a phone that asks for only 18 watts. If both cables support that request, swapping them changes nothing. The better-rated cable raised a ceiling the phone never reached.[^1]

## For the curious: who chooses?

In one recorded test, the charger offered voltages above 20 volts. The device was set to accept at most 20, so it requested the 20-volt, five-amp option. Even with a cable that could carry the current, the device still chose which offer to accept.[^4]
