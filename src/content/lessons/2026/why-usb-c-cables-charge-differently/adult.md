---
title: Why can two USB-C cables charge the same laptop differently?
description: Keep the laptop and its 100 W charger. Swap just the cable. A tiny chip can change how much power the charger offers.
takeaway: The cable limits what the charger can offer. The device chooses how much of that available power to request.
question: Your laptop requests only 45 W, and the charger can supply that through either cable. What happens to the agreed power when you swap
  the 60 W cable for one rated for 100 W?
answer: It stays at 45 W. The first cable already allowed the full request. Raising the cable limit helps only when that limit was holding the
  device back.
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
- id: power-limit
  role: explanation
  figure:
    type: comparison-bars
    data:
      style: proportional
      unit: maximum power at 20 volts
      items:
      - label: 3 amp cable
        value: 60
        display: 60 W
      - label: 5 amp cable
        value: 100
        display: 100 W
    afterParagraph: 4
    alt: At the same 20 volts, the three-amp cable allows up to 60 watts and the five-amp cable up to 100 watts.
    caption: Same charger, same laptop, same voltage. The bars show the most the laptop could request through each cable.[^1][^2]
---
You plug a laptop into its 100-watt charger. One USB-C cable lets it draw the full 100 watts. Swap in another cable with the same ends and the limit drops to 60. What changed? The charger found out how much current the cable could carry and changed its offer.[^1][^2]

Think of plugging in as a short conversation. The charger offers power settings. The laptop asks for one it can use. Before the charger offers more than three amps of current through a detachable cable, it needs to check the cable itself.[^2][^4]

A cable rated for five amps contains a tiny chip called an **electronic marker**. The charger can ask it how much current the cable supports. Without confirmation that the cable can carry more, the charger keeps its offer at three amps or less.[^2][^3]

## Change one thing

Suppose the charger and laptop can both work at 20 volts. Power in watts is volts multiplied by amps. With a three-amp cable, the biggest offer at that voltage is 20 × 3, or **60 watts**. With a confirmed five-amp cable, the same charger can offer 20 × 5, or **100 watts**.[^1][^2]

Now unplug the laptop and connect a phone that asks for only 18 watts. If both cables support that request, swapping them changes nothing. The better-rated cable raised a ceiling the phone never reached.[^1]

## For the curious: who chooses?

Engineers can see this exchange in the messages travelling along the cable. In one recorded test, a charger offered several settings, including voltages above 20 volts. The device picked the 20-volt, five-amp option. That distinction matters when you see a wattage on a charger: it tells you what might be available, while the request tells you what the device has agreed to use.[^4]
