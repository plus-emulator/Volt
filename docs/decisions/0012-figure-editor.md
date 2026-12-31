# The clothes panel follows the hotel's rules

Accepted on 29 December 2026.

`figure-rules.txt` holds what only the clothes panel needs: which garments and colours exist, who may wear them and in which order they appear. It loads when the panel opens, so the first room does not wait for it. Club garments come first and sold garments last, as in Volt.

A player sees a sold garment only after buying it. A club garment or colour is always visible. A player without a club who chooses one gets the club window, as in the official client, and the figure does not change. The hotel checks both again and replaces a garment without telling the player, so the panel compares the figure it sent with the figure the hotel reports.

PlusEMU ignores a second change of figure within two seconds and sends no answer. The save button therefore rests a little longer than that.

The figure stands in a small room of its own, drawn by the room engine, as in the official client. It therefore blinks, wears its effect with all its motion, and smiles after each change.

PlusEMU keeps saved figures for everyone. Volt offers them to club members only, and so do we.
