# quantavil showcase

A one-screen showcase of my projects, as a carousel after Omarchy's theme picker.
Built with Vite+ and TypeScript, hosted on Cloudflare Pages. The page is rendered to
HTML at build time; the client script only runs the carousel.

```sh
bun install
bun run dev       # local server
bun run check     # format, lint, types
bun run knip      # unused files, exports and dependencies
```

## Add a project

Add an entry to `src/projects.ts` with its text and colours, then:

- **Web app:** give it a `live` URL (and `prepare` steps if the first screen says little),
  then `bun run shots <id>`.
- **No interface** (CLI, library, script): give it `terminal` lines instead. No screenshot.

Then commit and push. `bun run shots` with no id recaptures everything; it needs
`agent-browser` and ImageMagick.

## Deploying

Cloudflare Pages builds and publishes every push to `main`. Project settings:

- Project name `quantavil` (it matches `wrangler.jsonc` and gives quantavil.pages.dev)
- Production branch `main`
- Build command `bun run build`, output directory `dist`

## Licence

GPL-3.0-or-later, see [LICENSE](LICENSE). The screenshots in `src/shots` show posters and
artwork that belong to their owners and are not covered by it.
