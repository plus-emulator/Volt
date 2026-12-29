# A frame redoes only the work for sprites that changed

Accepted on 29 December 2026.

Every animation step used to compose, sort and write every sprite of the room. In a room with 3,000 pieces of furniture about one sprite in six changes per step.

## A sprite object stands for its picture

Sprites never change after they are made. A layer that shows the same picture keeps its sprite object, so the same object means the same picture. The instance buffer relies on this: it leaves the bytes of a sprite alone when the same object comes at the same place. Code that changes how a sprite looks must return a new object.

While a lamp shines every sprite is written again, because its light can change when the sprite does not.

## Layers without art keep an empty sprite

Some animation frames have no art for a layer. The layer then still has a sprite, without images. The number of sprites stays the same, so the depth order of the last frame is nearly right for the next one and sorting it again is cheap.

## Left out

Sprites outside the view are still written. After the changes above, writing costs too little to pay for a new list whenever the view moves.
