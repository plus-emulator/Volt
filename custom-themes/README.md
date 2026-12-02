# Custom themes

A theme lives in `themes/<id>/` of the Volt deploy, with a `theme.json`, and the hotel names it in `ui-config.json`:

```json
{ "theme.active": "<id>" }
```

See `examples/themes/` for themes and how to build them. `examples/themes/neon/` is a theme without code: it sets values, images and CSS.
