# Furniture classes in the inventory menus

Accepted on 30 December 2026.

This record replaces the part of decision 0057 that leaves out five choices of the first furniture menu.

The hotel's `FurnitureData.json` has the three columns that the official client reads: `category`, `furniline` and `environment`. `pack:assets` writes them to `furniture-classes.txt`, one line for each kind of floor furniture. A piece of clothing has its type in a column of its own, so the client needs no rule for clothes. The titles of the values come from the hotel's texts and go to `furniture-class-titles.txt`. A value without a title shows its own name.

The client loads both files, 12 KB with Brotli, when a player first chooses a type, a design or an environment. The second menu lists only values that the player owns. The choice "Other" needs no file, because the inventory packet and the traits answer it.

A hotel must pack its assets again. Until then, the four choices list no values.
