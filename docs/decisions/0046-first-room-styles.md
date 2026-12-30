# The first room may load 8.9 KB of styles

Accepted on 30 December 2026.

The budget for the styles of the first room goes from 7.7 KB to 8.9 KB. The budget of 4 requests stays.

## Why

The toolbar, the Me menu, the room tools, the name tags and the loading screen now look as they do in Volt. A player sees them before any window opens, so their styles load with the first room.

In the same round the inventory, the friends window, the conversation and the shop got tokens with Night values.

The check measured 7.3 KB in 3 stylesheets before these changes and 8.5 KB after them. The budget is about 5 percent above the measurement, as [decision 0043](0043-first-room-budget.md) sets it.

## What is still wrong

About 0.5 KB of the growth is tokens that one lazy window uses. `design-tokens.css` grew from 1.1 KB to 1.6 KB. Every token lives in that file, so a token for the inventory loads with the first room.

A token that one lazy window uses should load with that window. When that is done, the budget goes down to 5 percent above the new measurement.

## Rejected

- Keeping 7.7 KB. The first screen would keep its old look, and players expect the look of Volt.
- Loading the styles of the toolbar or the room tools later. Both are on the first screen.
