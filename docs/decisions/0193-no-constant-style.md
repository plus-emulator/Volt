# An element has no constant style

Accepted on 1 January 2027.

The linter refuses a constant value in the `style` of an element, such as `style={{ color: 'red' }}`. Solid writes such a value into the markup of the component. The Content-Security-Policy of `docs/hotel-setup.md` allows styles from our own files only, so the browser drops the value and prints an error. On a hotel without that policy the fault does not show.

Write a constant into the stylesheet. A value that the client works out stays allowed, because Solid sets it with a script. The rule also follows a `const` of the same file, because Solid replaces its name with the value.
