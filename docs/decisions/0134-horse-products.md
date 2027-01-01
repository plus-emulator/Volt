# The packer lists what horse products change

Draft of 1 January 2027.

The window that treats a horse shows the horse after the treatment, as the official client does. The client must know which parts a saddle, a hairstyle or a dye changes. The hotel's furniture data says this, but the client does not load that large file.

`pack:assets` therefore writes `pet-products.txt`, one line for each floor furniture, in the order of the other furniture columns. The client loads it when the player opens a treatment.

A hotel must pack its assets again before the preview works.
