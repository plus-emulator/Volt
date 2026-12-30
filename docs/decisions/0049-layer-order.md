# Every built stylesheet starts with the order of the layers

Accepted on 29 December 2026.

`design-tokens.css` names the layers in their order: tokens, foundation, components, theme. A browser fixes the order of layers where it first sees each name.

Vite links the stylesheets of shared chunks before the stylesheet of the entry, and those start with `@layer components`. The minifier then drops the names that the entry file has already used. In the built client, components came first and foundation won over every component.

`apps/hotel/order-layers.ts` copies the statement from `design-tokens.css` to the start of every stylesheet before the minifier runs. The minifier keeps the order inside each file, and the name of each built file is made from its final content, so a change of the statement gives every stylesheet a new name. The development server keeps the order without it, because it adds the styles in import order.
