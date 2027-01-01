# Position fallbacks apply only to an open popover

Accepted on 29 December 2026.

WebKit spins forever when a popover with `position-try-fallbacks` hides in the same task in which a stylesheet is added. The page stops answering and must be closed. Chromium and Firefox are not affected.

Opening a window from a menu does exactly this: the menu hides, and the window's lazy chunk adds its stylesheets.

So a popover sets `position-try-fallbacks` only under `:popover-open`. A popover is placed only while it is open, so the rule changes nothing that a player sees.
