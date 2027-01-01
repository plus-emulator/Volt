# Volter is rebuilt by the packer in a hard and a soft face

Accepted on 30 December 2026.

Proposed on 30 December 2026. It replaces the section "Cards use the pixel font of the official client" of 0023.

The official client draws Volter itself, on a canvas. We keep real text, which a player can select and a screen reader can read. `pack:skin` builds fonts that give the same pixels. No text is drawn by our own script.

## Two faces, chosen by the colour of the text

The official client softens the edges of light text and leaves dark text hard. The background and the weight do not matter. Light means that 30 × red + 59 × green + 11 × blue is above 20,000, with each colour from 0 to 255.

A font cannot see its colour. So the packer writes `volter` for dark text and `volter-soft` for light text. A component with dark text uses `--font-card`. A component with light text uses `--font-card-on-dark`. A row that changes from light to dark text changes its font too.

The soft face has a narrow strip beside each pixel. The strip covers 13 percent of the next pixel, and 14.5 percent in bold. Above and below a pixel the strip is a small triangle, because browsers move a flat edge to a whole pixel.

## The first letter decides where a line starts

The official client moves a line by 1 pixel, and the first letter decides whether it does. The fonts hold this as a positioning rule: a line that starts with such a letter starts 1 pixel to the left. It works on each line of a paragraph.

A box that cuts what sticks out needs 1 pixel of room at the start, or it cuts such a letter.

## Characters that Volter lacks stay readable

The official client draws nothing for a character that Volter lacks, and a small curved mark in bold. This holds for Cyrillic, Greek, Chinese, Japanese and Arabic letters, emoji and `♥`. Bold also lacks some letters that regular has, such as `Č š Ł ź`.

We show such a character in the font of the interface. A name that nobody can read helps no player. This is the one difference that we keep.

Eleven characters are empty in the bold font itself, such as `·` and `‰`. They stay empty, as in the official client.

## What the browsers do

Dark text is the same in Chromium, Firefox and WebKit. The soft edges are closest in Chromium. Firefox and WebKit on Linux draw them a little fainter, partly because that system adjusts the outlines.

## Size

The four files are 54 KB together, and the browser loads only the faces that it shows. The two old files were 48 KB.
