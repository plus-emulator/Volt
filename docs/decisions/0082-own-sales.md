# Own sales with the packets PlusEMU has

Accepted on 30 December 2026.

The official own sales page (`layout_marketplace_own_items`) sends four messages: the own offers of one status, take back one offer, recall all, and mark as seen. PlusEMU has only the first without a status, and take back one offer (`GetOwnOffersEvent`, `CancelOfferEvent`).

- **Status filter.** PlusEMU sends every offer with its state, so the page asks once and shows one status at a time.
- **Recall all.** The official question stays. After it, the page takes back each open offer with its own `CancelOfferEvent`. An offer leaves the list only when its answer says yes, and a refused offer stays with the official alert.
- **Mark as seen.** There is no button. PlusEMU has no message for it.
- **Expired offers.** They keep Take back, which the official row has not. PlusEMU returns an expired offer only through `CancelOfferEvent`, and without the button the furniture could not come back.
