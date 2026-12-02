# Custom themes

`neon-viola/` holds the CSS of an older theme format. Volt no longer reads this format. The theme moves to the new format later.

A theme now lives in `themes/<id>/` of the Volt deploy, with a `theme.json`, and the hotel names it in `ui-config.json`:

```json
{ "theme.active": "<id>" }
```

See `examples/themes/` for a theme in the new format and how to build it.
