# A frame redoes only the work for sprites that changed

Accepted on 29 December 2026.

Every animation step used to compose, sort and write every sprite of the room. In a room with 3,000 pieces of furniture about one sprite in six changes per step.

## A sprite object stands for its picture

Sprites never change after they are made. A layer that shows the same picture keeps its sprite object, so the same object means the same picture. The draw list relies on this: it leaves the entry of a sprite alone when the same object comes at the same place. Code that changes how a sprite looks must return a new object.

While a lamp shines every sprite is written again, because its light can change when the sprite does not.

## Layers without art keep an empty sprite

Some animation frames have no art for a layer. The layer then still has a sprite, without images. The number of sprites stays the same, so the depth order of the last frame is nearly right for the next one and sorting it again is cheap.

## One batch without instances

The draw list goes to the graphics card as a texture with six texels per entry. The vertex shader reads the entry of each vertex, so sprites with the same blending are one plain draw without instances and without vertex buffers.

Browsers without a usable graphics card draw in software, and that renderer treats each instance as a separate draw. In software the texture made a frame four to five times faster in crowded rooms, with the same pixels. Four vertices per sprite in a buffer were equally fast, but needed four times the bytes for every change. There is one path for all players, and it was not measured on a real graphics card.

## Left out

Sprites outside the view are still written. After the changes above, writing costs too little to pay for a new list whenever the view moves.
