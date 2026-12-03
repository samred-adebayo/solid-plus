# solid-plus

SolidJS v2 + Vite+ starter: file routing, `@solidjs/router`, `@solidjs/meta`, Tailwind 4,
diagnostics tests, Oxlint with Solid 2.0 rules.

Need several apps or shared packages? Use [solid-mono](https://github.com/samred-adebayo/solid-mono).

## New project

```sh
vp create github:samred-adebayo/solid-plus
```

It asks a few things, then copies the repo (no git history), installs dependencies and formats:

- **Target directory**: your project name, e.g. `my-app`.
- **Package manager**: `pnpm`.
- **Initialize a git repository?**: `Yes` installs the pre-commit hook. If you pick `No` and
  run `git init` later, also run `vp hooks enable`.

Then:

```sh
cd my-app
vp dev
```

Rename `name` in `package.json`. You can also click **Use this template** on GitHub, clone it and
run `vp install`.

## Commands

| Task                       | Command          |
| -------------------------- | ---------------- |
| Install                    | `vp install`     |
| Dev server (port 3000)     | `vp dev`         |
| Format + lint + type check | `vp check`       |
| Auto-fix formatting / lint | `vp check --fix` |
| Tests                      | `vp test`        |
| Production build           | `vp build`       |
| Preview build              | `vp preview`     |

All config lives in `vite.config.ts`: Vite plugins, `test` (Vitest), `fmt`
(Oxfmt), and `lint` (Oxlint with `eslint-plugin-solid`'s Solid 2.0 rules and
type-aware checks).

## Updating packages

```sh
vp outdated            # what's behind
vp update              # within semver ranges
vp update -L solid-js @solidjs/web @solidjs/meta @solidjs/router @solidjs/vite-plugin  # major bump
```

Bump Solid packages together; they release in lockstep. For Vite+ itself, bump `vite-plus` (and
the matching `vite` core) in `pnpm-workspace.yaml`'s catalog, then run `vp install` and
`vp migrate`. Dependabot handles the `setup-vp` version in CI. Run `vp check && vp test && vp build`
after any bump.

## Commit hooks and CI

- `vp install` runs `prepare` → `vp config`, which installs the pre-commit hook.
- The hook runs `vp staged` → `vp check --fix` on staged files (`staged` in `vite.config.ts`).
- Skip once with `VP_GIT_HOOKS=0 git commit …`; turn off for a clone with `vp hooks disable`.
- CI (`.github/workflows/ci.yml`) runs check, test and build on pushes to `main` and on PRs.
  Dependabot keeps the Action versions current.

## Rendering modes: `start` and `ssr`

Set on the `solid()` plugin in `vite.config.ts`. Two separate questions:

- **`start`**: who wires the app? On, the plugin owns entries, dev serving and the build
  (no `index.html`, `src/Document.tsx` is the shell). It's Solid 2's built-in SolidStart
  replacement. Off, you write `index.html`, entries and any server yourself.
- **`ssr`**: where does the page render? `true` = on the server, streamed, then hydrated.
  `false` = in the browser only.

|                   | `ssr: false`                                                                                                                        | `ssr: true`                                                                                                                                                                                                        |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **no `start`**    | Classic SPA: your own `index.html` + `render()`. Static output.                                                                     | DIY SSR: plugin only compiles for SSR; you write entries and the server.                                                                                                                                           |
| **`start: true`** | **Client mode (current setup).** Shell prerendered at build, app renders in the browser. Static `dist/client`. Marked experimental. | **SSR mode.** Pages stream from the server. `dist/client` + `dist/server/server.js` (web-standard `fetch` handler for Workers, Bun, Deno, Netlify). `start: { nodeServer: true }` adds `node dist/server/node.js`. |

Switching SPA ↔ SSR is just the `ssr` flag: same `App.tsx`, same `Document.tsx`, same server
functions. Server functions (`serverFunctions`) work in both start modes.

### Which to use

- **Always keep `start: true`.** Nothing to lose, and SSR stays one flag away.
- **`ssr: false`**: dashboards, admin panels, apps behind a login, tools, anything on a
  static host. Deploys anywhere as static files.
- **`ssr: true`**: marketing sites, landing pages, blogs, docs, public product/content pages:
  the things people usually reach for Next.js for. You get SEO, a fast first paint and link
  previews, plus a real server for cookies and auth on the request. Needs a server or edge host.
- **No `start`**: only when adding Solid to an existing server or framework.

If client mode (experimental) misbehaves, try `ssr: true`; SSR mode is the more established path.
