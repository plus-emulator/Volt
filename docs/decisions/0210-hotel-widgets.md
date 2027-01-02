# Campaign widgets load only when the hotel has them

Accepted on 1 January 2027.

The setting `campaigns` in `hotel-settings.json` lists the widgets of the hotel view and the slot of each. Without widgets the hotel view loads nothing extra. With widgets it loads one lazy part, which draws the slots around the promotions.

## Why the setting and not a packet

The hotel sends no packet that says which widget stands where. The official client reads it from its own configuration. So Volt does the same, and the packets only carry the state of a goal, a quest or a competition.

## A wrong setting

The check of the setting is in its own lazy file, because it is larger than that of all other settings together. A wrong part of `campaigns` is left out and named in the console. It does not stop the hotel from opening, unlike the required settings.

## Texts

The texts of campaigns are in the packed file `campaign-texts.txt`, not in the window texts. A hotel chooses the code of a goal, so the keys are not known when Volt is built. A text in the setting may be such a key or the words themselves.

This takes the place of the last part of decision 0024, which left these widgets out because the hotel had nothing to show in them.
