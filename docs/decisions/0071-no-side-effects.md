# The world and the scene have no side effects

Accepted on 30 December 2026.

`packages/world/package.json` and `packages/scene/package.json` say `"sideEffects": false`. No module in these two packages does anything when it is loaded. It only defines things.

## Why

The client imports both packages through their `index.ts`. Without this field the bundler put every module that `index.ts` names into the first room, also those that only a window uses, such as the rules of a Wired contract. With it, the bundler follows only the names that are used, and the others go to the windows that need them.

The scripts of the first room are 985 bytes smaller. The 93 lazy windows load 5.6 scripts in the mean instead of 5.5, and 11 bytes more.

## What it asks

A module of these packages must not change anything outside itself at its top level. The bundler may leave such a module out without a word.

## Rejected

The same field in `session`, `protocol` and `webgl` saved nothing.
