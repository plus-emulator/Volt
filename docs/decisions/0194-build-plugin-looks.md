# Look of the build tool and the build bar

Accepted on 1 January 2027.

## A plugin declares its theme variables in the tokens layer

Each plugin sets its `--<plugin id>-<word>` variables once, on `:root` in `@layer tokens`, and uses them without a fallback. A theme in `@layer theme` overrides them there. The repository check refuses a variable that nothing sets, so a fallback in each `var()` is not enough.

## The build bar is hidden on touch while furniture is held

The client shows its "Placing" card in the same place on a phone. The card has its own close button, and the bar returns when the furniture is released.
