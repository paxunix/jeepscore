Development
===========

Run `make build` to produce `dist/jeepscore.html`. Open that file directly
in a browser. The source is already a complete game, so the build copies it
byte for byte. It requires Make and standard shell tools.

For development, install Make, Node.js 20 or newer, and npm. From a fresh
checkout, run:

```sh
make init      # Check the development tools.
make install   # Install locked packages and the matching Chromium headless shell.
make test      # Build the local HTML and test it offline.
```

Use `make help` to list the targets. Use `make run` to open the built file in your desktop browser. To select
a browser, use a command such as `make run BROWSER=firefox`.

The first installation needs internet access. If Playwright reports missing
Linux system libraries, run `./node_modules/.bin/playwright install-deps chromium`
and retry. The Make targets follow the [Commake conventions](https://niallbunting.com/commake/).

