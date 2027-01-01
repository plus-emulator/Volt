# The first room may load 8.9 KB of styles

Accepted on 30 December 2026.

The budget for the styles of the first room goes from 7.7 KB to 8.9 KB. The budget of requests does not change.

## Why

The toolbar, the Me menu, the room tools, the name tags and the loading screen now look as they do in Volt. A player sees them before any window opens, so their styles load with the first room.

In the same round the inventory, the friends window, the conversation and the shop got tokens with Night values.

The check measured 7.3 KB in 3 stylesheets before these changes and 8.5 KB after them. The budget is about 5 percent above the measurement, as [decision 0043](0043-first-room-budget.md) sets it.

## Tokens of one window

Every token in `design-tokens.css` loads with the first room. So a colour that one lazy window uses is declared in the stylesheet of that window. What several windows share and the first room does not show is in `window-foundation.css`, as [its decision](0149-window-foundation.md) says.

On 30 December 2026, 45 colours moved to their windows, which saved 0.3 KB. The notice that staff may read the chat took that room, so the budget stays at 8.9 KB.

## Rejected

- Keeping 7.7 KB. The first screen would keep its old look, and players expect the look of Volt.
- Loading the styles of the toolbar or the room tools later. Both are on the first screen.
