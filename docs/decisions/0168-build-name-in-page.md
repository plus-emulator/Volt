# The page names the build, the scripts do not

Accepted on 1 January 2027.

`index.html` carries the commit of the build in `<meta name="build">`, and the card of `:client` reads it there.

## Why

The commit was a text in one lazy script. The bundler names each file by its content, and each script names the files it loads. So another commit renamed 264 of the 521 files, also when no code had changed. The names in the first scripts then compressed to another size: with seven commit ids the same source gave totals up to 132 bytes apart. `pnpm check:download-size` could pass or fail by luck, and a browser had to load every renamed file again.

Now one source gives the same scripts and stylesheets for every commit. Only `index.html` differs, which the browser asks for at each visit.
