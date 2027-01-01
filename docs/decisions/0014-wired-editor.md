# Wired boxes are described as data

Accepted on 29 December 2026.

PlusEMU knows 235 kinds of Wired box, and all of them send the same record: numbers, one text, variables, chosen furniture and sources. Volt writes a view per box, about 460 files. We write one form and a description per box.

A description is a title and a list of fields. A field knows its position in the record and draws itself, so a new box needs a few lines and no component. The delay, the quantifier of a condition and the two options of a selector belong to the category, so no description repeats them. The one action that cannot wait says so. The floor of nearby tiles has a drawing of its own. It is made of the official tile pictures, as in the floor plan editor. A mouse draws, removes and drags on it. A finger scrolls a flat grid with larger tiles, because a slanted tile is too small for it.

Descriptions load with the editor. The first room does not wait for them.

The hotel sends the allowed sources, the usual settings and the most furniture a box can hold. The form uses those and does not repeat them. Ranges and choices are not sent, so the descriptions hold them. The hotel checks every save again.

A list of chosen furniture appears only while a visible source asks for it. PlusEMU drops a save with more than the allowed furniture without an answer, so the form never exceeds the limit.

Few choices are radio buttons and sources are a row with arrows, as in the official window. "Ready" closes the window when the hotel has saved the box. It is off while the hotel has not answered. A refusal keeps the window open and shows the official alert with the reason. Wrong typed values and a wrong range of a picture show the same alert, and the client sends nothing.

A box without a description shows a short explanation, because an emulator can be newer than the client.

PlusEMU reports what Wired moves and switches in two batched packets, 2401 and 63. A move brings its own duration, so a step now holds one. Curves, jumps and overshooting are read and drawn as straight moves.
