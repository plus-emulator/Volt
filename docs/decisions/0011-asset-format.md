# Art comes in our own `.volt` bundles

Accepted on 28 December 2026.

The client reads one format, `.volt`. `pnpm convert:assets <folder>` writes a `.volt` file beside every `.hab` and `.nitro` file in a folder and skips files that are up to date. `converter-revision.txt` in the folder names the converter that wrote them. Whoever changes what the converter writes raises `CONVERTER_REVISION` in `convert-assets.ts`, and the next run of each hotel converts every bundle again. No visible pixel changes; a fully transparent pixel loses its hidden colour.

## Layout

All numbers are little-endian and unsigned.

| Bytes     | Content                                                  |
| --------- | -------------------------------------------------------- |
| 0 to 3    | `VLT1`, the signature with the version                   |
| 4 to 7    | Length of the inflated content                           |
| 8 to 11   | Length of the description, the first part of the content |
| 12 to 15  | Number of colours                                        |
| 16 to end | The content as one zlib stream                           |

The content has three parts.

- The description is JSON. It keeps everything from the source except the spritesheet and `documentClass`, which repeats the name in every sample. `frames` lists each frame as `[width, height]`, or `[width, height, trimmed left, trimmed top]`. The separate palette files of pets repeat the description, so they are left out.
- The palette stores the red, green, blue and alpha bytes in four separate runs. Each byte is the difference from the colour before it.
- The pixels are palette positions, frame after frame in the order of `frames`, and column by column. Up to 256 colours take one byte per pixel, up to 65,536 take two and more take four. All low bytes come first, then all higher bytes.

The converter sorts frames by name, so the steps of an animation lie close together and deflate finds the repeats. Colours are numbered by the frame that uses them first, and by value within a frame.

The browser inflates the content natively. Our code only turns columns into rows and adds up the palette, so no image decoder, canvas or colour search runs. The zlib checksum rejects damaged files, and the header may not promise more than deflate can produce from the file.

The asset packer writes the format and `@volt/assets` reads it. `packages/assets/source/bundle-format.ts` holds the numbers that both need: the signature, the places in the header, the bytes of a colour and the bytes of a pixel. The asset packer may import `@volt/assets` for this file alone, which has no browser code.

## Measurements

The samples are 664 bundles: 316 pieces of furniture, 290 of them drawn at random from the catalogue, and all figures, effects, pets and packed room art of our development hotel. Sizes are bytes.

| Category  | HAB        | Nitro      | WebP and deflated JSON | Volt      |
| --------- | ---------- | ---------- | ---------------------- | --------- |
| furniture | 5,851,347  | 5,952,283  | 1,666,419              | 1,659,860 |
| figure    | 3,452,333  | 3,552,392  | 1,296,290              | 1,088,433 |
| effect    | 5,465,713  | 5,575,832  | 1,560,626              | 1,605,154 |
| pet       | 706,684    | 688,748    | 353,227                | 295,416   |
| packed    | 193,471    | 193,876    | 73,075                 | 83,069    |
| total     | 15,669,548 | 15,963,131 | 4,949,637              | 4,731,932 |

The nitro files hold the same PNG and JSON, packed by us at zlib level 9. No sample grew.

Decoding ran in a worker in headless Chrome 159 on a desktop processor, from the file in memory to the finished indexes. The numbers are the range of two runs. Each run takes the median of five decodes per file.

| Decoder                 | Median file   | All 664 files |
| ----------------------- | ------------- | ------------- |
| HAB through a canvas    | 4.7 to 5.5 ms | 5.9 to 7.0 s  |
| Lossless WebP           | 3.2 ms        | 4.7 to 5.2 s  |
| Context-modelled coding | 2.2 to 2.3 ms | 3.0 to 3.2 s  |
| Volt                    | 0.9 to 1.0 ms | 0.9 to 1.1 s  |

At 10 Mbit/s an average HAB file takes 18.9 ms to download and 8.8 to 10.5 ms to decode. An average Volt file takes 5.7 ms and 1.4 to 1.7 ms. We have not measured a phone.

## Rejected

- Our own entropy coder with a context model saved about 6 percent of the total, but its decoder took three times as long and needed the same model in two packages.
- Lossless WebP is larger in total and slower. Reading it back through a canvas can also change translucent colours.
- Paeth prediction on the colour channels made the pixels 2.6 times as large.
- Mirrored frames stored once saved 2 percent of the pixels, and a choice between rows and columns per file saved 1 percent.
- A binary frame table saved less than 2 percent of the descriptions.
- Three separate zlib streams saved 1.5 percent.

A stronger deflate encoder is still open. Zopfli made the pixels of a quarter of the samples 10 percent smaller. The client would not change, but the converter would need a dependency.
