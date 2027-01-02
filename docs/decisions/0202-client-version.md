# The client has a version number

Accepted on 1 January 2027.

The `version` in `apps/hotel/package.json` is the version of the client. It follows semantic versioning and starts at 2.0.0, because the client before this one uses the versions 1.x. The commit that prepares a release changes it.

`index.html` carries the version in `<meta name="version">`, next to the commit of the build (decision 0168). The card of `:volt` shows the version only.

## Why

A commit id tells a developer which build runs, but a player or a hotel owner cannot compare two of them. A version number says which release a hotel runs and whether it is older than another.

The card answers to `:volt` and `:client` only. The names `:nitro` and `:billsonnn` belong to another client.
