# TypeScript, Solid 2 and our own WebGL2 renderer

Accepted on 28 December 2026.

We use strict TypeScript 7.1, Solid 2, a small WebGL2 renderer of our own, CSS Modules, Vite 8 and pnpm.

- Solid updates only the parts of the page that depend on a changed value. React runs whole components again by default.
- PixiJS spent 1.4 to 1.9 ms of JavaScript per frame on 2,000 sprites in our test. Our WebGL2 prototype spent about 0.06 ms and drew the same pixels. The test left out GPU time, masks and avatars.
- WebGPU is still missing in some browsers that players use, and a second renderer would double the work.

Solid is provisional. We build the inventory window in Solid and React, measure both, and then confirm or replace this decision.
