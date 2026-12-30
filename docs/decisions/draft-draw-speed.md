# Avatars and the atlas during a room change

Accepted on 30 December 2026.

## The atlas clears a new texture itself

Firefox fills a texture with zeros before the first upload that covers only part of it, and warns that this may be slow. For the atlas that is 4 MB for each page. The atlas now clears each page of a new texture through a framebuffer, which the graphics card does, and Firefox no longer warns. The draw list texture uploads its whole height when it grows, for the same reason. Other browsers already clear a texture when they make it, so the clear costs them one more pass over the pages, only when the atlas grows.
