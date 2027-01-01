# A text size or radius that equals a token is that token

Accepted on 1 January 2027.

`pnpm check` refuses a text size or a radius that is written as a number when a token has that value. It reads the values from `design-tokens.css` and `window-foundation.css`, so a new token joins the rule by itself. It also looks at a property that a text size or a radius reads, such as `--squeezed-size`, also when that property reads another one. There it refuses pixels too, as stylelint does for the size itself. A line height, and a distance that a `calc()` takes away, are not sizes of this kind.

## Why

A theme sets tokens. Before this rule 422 sizes were numbers, so a theme that changed `--radius-field` or `--font-size-dense` changed only a part of the windows.

## Sizes that grow on touch

`--font-size-body`, `--font-size-small` and `--font-size-news` are larger on a touch screen. All other sizes are the same everywhere. The check names only tokens that never change, because a number never changes either. Choose a growing token when the text must grow.

## Which sizes are tokens

A size becomes a token when ten or more folders use it. That added `--radius-small`, `--font-size-fine`, `--font-size-heading` and `--font-size-heading-large`. Rarer sizes, such as the 1.5rem of a score, stay numbers in their window.

The tokens `--font-size-phone`, `--font-size-phone-title` and `--font-size-phone-name` are now `--font-size-medium`, `--font-size-larger` and `--font-size-title-large`, because windows use them on every screen.

## Rejected

- A token for each colour. Two windows that use `#666` for different things do not share a colour, and a check cannot see the difference.
