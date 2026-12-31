# Adelantado et al. 2017 — Understanding the limits of LoRaWAN

> Reading note · part of the [Knowledge Hub](../../README.md) library.
> Source row: [`adelantado-2017`](../sources.md#lora--lpwan-over-seawater) · DOI [10.1109/MCOM.2017.1600613](https://doi.org/10.1109/MCOM.2017.1600613) · 🔒 IEEE (🔓 author preprint [arXiv:1607.08011](https://arxiv.org/abs/1607.08011))

**What it says.** An impartial account of what caps LoRaWAN in practice. The dominant limit in most
regions is the **ISM-band duty cycle** (e.g. 1% in EU 868 MHz), which bounds how much airtime a node may
use per hour; airtime itself grows steeply with spreading factor. Capacity, the aloha-style collision
behavior, and the asymmetry of downlink are the other named limits.

**Why it matters to S.C.O.U.T.** This is the theory behind S.C.O.U.T.'s 46-byte packet, sent three times a day. A
tiny, infrequent payload is exactly the design that stays comfortably inside any duty-cycle regime and
minimizes energy per bit — it turns a constraint into a feature. It also frames the SF ⇄ range ⇄ airtime
⇄ energy trade: a higher SF buys range but costs airtime and battery. The firmware runs SF12 at 500 kHz.

**Caveat / how to use it.** The strict 1% duty cycle is an **EU** rule; the US 915 MHz band S.C.O.U.T. uses is
governed instead by FCC §15.247, so port the *reasoning*, not the EU number. S.C.O.U.T. uses its 500 kHz
digital-modulation route, which has no dwell limit ([`cfr-15-247`](cfr-15-247-ism-band-rules.md)).
