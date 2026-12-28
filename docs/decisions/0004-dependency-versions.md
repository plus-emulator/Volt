# Exact versions, at least three days old

Accepted on 28 December 2026.

Every dependency has an exact version, and pnpm refuses a release younger than three days. This gives a malicious release time to be found and removed. Install scripts stay off unless we approve the package.

`tools/knip.env` turns off a parsing mode in Knip that reserves 6 GB of address space and fails on machines with little memory.
