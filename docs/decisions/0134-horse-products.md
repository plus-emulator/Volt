# The packer lists what horse products change

Accepted on 1 January 2027.

The window that treats a horse and the shop both show the horse after the treatment, as the official client does. The client must know which parts a saddle, a hairstyle or a dye changes. The hotel's furniture data says this, but the client does not load that large file.

`pack:assets` therefore writes `furniture-treatments.txt`, one line for each floor furniture, in the order of the other furniture columns. A line names the treatment and its numbers, such as `coat 12` or `saddle 4 9 0`. The client loads it when the player opens a treatment or a shop page with horse products. One groomer reads it for both.

The two places start from a different horse, as in the official client. The window treats the player's own horse. A saddle keeps its hair there. A hairstyle keeps the colour of the present hair, and a dye keeps its shape. The shop treats a plain horse without hair parts, so the mane has the colour of the coat next to a saddle. Only a coat in the shop comes with blond hair.

A hotel must pack its assets again before the preview works.
