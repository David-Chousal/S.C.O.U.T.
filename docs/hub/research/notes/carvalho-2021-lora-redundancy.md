# Fernandes Carvalho et al. 2021 — Redundant transmission for sporadic critical LoRa messages

> Reading note · part of the [Knowledge Hub](../../README.md) library.
> Source row: [`carvalho-2021`](../sources.md#link-reliability--fec) · DOI [10.1109/JSYST.2020.3015274](https://doi.org/10.1109/JSYST.2020.3015274) · 🔒 copyrighted (IEEE)

**What it says.** Proposes **LoRa-REP**, a redundant-transmission scheme for *sporadic critical* messages.
By sending copies of a message (spread across resources), the measured **failure probability drops to
2.5%, from more than 78%** in a single-transmission baseline — a large resilience gain for the exact case
of an infrequent packet that must land.

**Why it matters to S.C.O.U.T.** S.C.O.U.T.'s 46-byte packet *is* a sporadic message you want delivered. **Blind
repetition** (sending each packet two or three times at spaced intervals) would cut the loss probability
without any acknowledgment machinery. S.C.O.U.T. considered it and since 2026-10-23 sends **one copy per
slot**, three slots a day ([SCO-21](https://linear.app/scout1/issue/SCO-21)); it stays an option if the
range test shows high loss. It is the application-layer complement to PHY FEC ([`ali-2024`](ali-2024-lpwan-hamming-fec.md)).

**Caveat / how to use it — the store-and-forward reframe.** S.C.O.U.T. keeps the **full record on local flash**,
so a lost packet costs *timeliness, not data* — the archive is recovered at servicing. That makes the
reliability requirement **soft**: size redundancy to an acceptable staleness, not to zero loss. Also,
LoRa-REP is LoRaWAN-specific (virtual nodes, ACK/downlink); S.C.O.U.T.'s raw P2P link should take only the
*idea* (blind repetition), and deliberately avoid confirmed/ACKed retransmission, which invites the
retransmission "avalanche" [`adelantado-2017`](adelantado-2017-lorawan-limits.md) warns about and burns
energy on downlink an unattended buoy doesn't need.
