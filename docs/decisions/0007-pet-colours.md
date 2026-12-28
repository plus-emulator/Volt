# Pets change colour through the palette

Accepted on 28 December 2026.

Pet art stores a palette position in its green channel, and each breed brings its own 256 colours. Sheets already hold colour indexes and a palette, so a breed gets a new palette and shares the indexes. A second breed costs a few hundred bytes instead of a second copy of the pixels, and the shader stays the same.

Pets of one breed share their frames, so the atlas holds each frame once per breed.
