# Riders, potions and water

Accepted on 29 December 2026.

A rider sits between two halves of the horse. The pet actor returns two sprites only while the horse carries a rider: tail or legs behind, head and mane in front, chosen by the depth the art gives each layer. The hotel lifts the rider one unit, so the scene measures the depth of a rider from the floor. The effect of the rider draws the saddle, and the horse hides its own.

The hotel does not say who rides which horse. The client takes the ridden horse on the tile of a player with a riding effect. It also frees the horse when its rider leaves, because the hotel sends nothing then.

The inventory gives every horse treatment its own category, but all potions share the plain category. The client therefore finds potions by the class name of the furniture.

Water uses effect stages: a splash of half a second, then swimming, and a splash again on the way out. The next stage is a moment in the schedule of the avatar, so it needs no clock.

The client offers no compost, no harvest and no pet nest, because PlusEMU has no answer to them. It shows why a pet cannot reach a nest, because a player can ask for that in chat.
