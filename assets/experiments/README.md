# Experiments assets

Drop still images directly in this folder: `.avif`, `.webp`, `.jpg`, `.jpeg`, `.png` or `.gif`.

Every build regenerates `manifest.json` from the folder. File names become titles, so
`kinetic-type-study.webp` becomes "Kinetic Type Study". Run `npm run optimize:images`
afterwards to make the smaller sizes the page uses; until then it serves the original.

Give each image a real description in `metadata.json`, keyed by file name:

```json
{
  "kinetic-type-study.webp": {
    "title": "Kinetic Type Study",
    "category": "Typography",
    "alt": "Letterforms breaking apart across a blue field"
  }
}
```

Invalid JSON or non-text values stop the build.
