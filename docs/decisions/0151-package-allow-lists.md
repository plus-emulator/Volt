# Each package lists every library it may use

Accepted on 1 January 2027.

`allowedDependencies` in `tools/code-rules/source/package-boundaries.ts` names every dependency a package may have: our own packages and outside libraries, also those that only build or check. The root of the repository has an entry too. `pnpm check:repository` refuses a dependency that is not on the list of its package.

Before, the check knew our own packages and a list of test libraries. Any other library passed, and so did a test library that the list did not name. A list of what is allowed has no such gaps.

A package without a browser may not use `@types/node`, unless it is a tool that Node runs. Those types declare `fetch`, `WebSocket` and timers, so with them such a package could open a connection.

A new library therefore needs a changed list, and a changed list needs a decision record.
