# Contributing to Lily UI

## Setup

```bash
corepack enable      # ensures pnpm is available
pnpm install
pnpm dev             # Storybook on :6006
```

## Adding a component

A component spans **all four packages** — styles plus the three runtimes
(React is the source of truth; Vue and Web Components must match its DOM,
class names, ARIA, and keyboard behavior). `pnpm new <Name>` scaffolds the
files below.

1. **Styles** → `@lily-ui/css`: `packages/css/src/styles/components/_<name>.scss`,
   then `@use` it from `packages/css/src/styles/index.scss`. Use only semantic
   CSS-variable tokens (`fn.var-ref(...)`).
2. **React** → `@lily-ui/react`: `packages/react/src/components/<Name>/`
   containing:

   ```
   <Name>.tsx          # forwardRef, JSDoc, typed props, class names + ARIA
   <Name>.stories.tsx  # Storybook stories + autodocs
   <Name>.test.tsx     # behavior tests (Testing Library)
   <Name>.a11y.test.tsx# vitest-axe checks
   index.ts            # re-exports
   ```

   Export it from `packages/react/src/index.ts`.
3. **Vue** → `@lily-ui/vue`: `packages/vue/src/components/<Name>/<Name>.vue`
   (+ `<Name>.test.ts`), exported directly from `packages/vue/src/index.ts`
   (no per-component barrel).
4. **Web Components** → `@lily-ui/web-components`:
   `packages/web-components/src/components/<Name>.ts`, exported from
   `packages/web-components/src/index.ts` **and** registered in
   `packages/web-components/src/elements.ts` (the `[tag-name, ctor]` entry).
5. Add it to the catalog in [docs/roadmap.md](docs/roadmap.md).

See [docs/framework-ports.md](docs/framework-ports.md) for the per-framework
authoring conventions. A component is not done until it exists in all three
runtime packages — never land one package alone.

## Rules

- **No magic numbers.** Use tokens (`fn.var-ref(...)` / `var(--lily-*)`).
- **Accessibility is non-negotiable.** Keyboard support, correct ARIA, visible
  focus, and a passing `*.a11y.test.tsx`. The target is WCAG 2.1 **AAA**
  (see [docs/accessibility.md](docs/accessibility.md)).
- **Dates and times use the Temporal API** — never `Date` or hand-parsed
  strings (see the Date & time section in [AGENTS.md](AGENTS.md)).
- **Type everything**; document every public prop with JSDoc (this powers
  autodocs and AI-assisted usage).
- Prefer `ref` forwarding and the polymorphic `as` prop where it makes sense.

## Checks

Run the same checks as CI before pushing:

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm build
pnpm typecheck
pnpm test
```

CI also runs these in real browsers: the first one in Chromium, Firefox and WebKit
(the engine of Safari), the audit in Chromium. Install them once with
`pnpm --filter @lily-ui/e2e exec playwright install chromium firefox webkit`:

```bash
pnpm build-storybook                             # needed by both commands below
pnpm --filter @lily-ui/e2e e2e                   # behavior and look of all packages, every story opens
pnpm --filter @lily-ui/e2e run audit forms-input # WCAG audit of the stories matching the text
```

The tests use Chromium unless you name another browser:
`BROWSER=webkit pnpm --filter @lily-ui/e2e e2e`.

If the audit reports a failure that is intended, add it to
`apps/e2e/audit-known.json` with the reason.

The `Mobile` workflow tests touch, the on-screen keyboard and narrow screens in Safari
on the iPhone Simulator and in Chrome on the Android Emulator. It runs on `main` and on
pull requests that change `apps/e2e/mobile`. To try another branch, start it from the
Actions tab. To run it on your computer, start a simulator or an emulator, install
[Appium](https://appium.io) with its `xcuitest` or `uiautomator2` driver, and then:

```bash
pnpm build && pnpm --filter @lily-ui/e2e build
MOBILE=android pnpm --filter @lily-ui/e2e run mobile # or MOBILE=ios
```

## Releasing

We use [Changesets](https://github.com/changesets/changesets). In a PR that changes a
published package, add a changeset:

```bash
pnpm changeset   # describe your change (the four public packages always share one version)
```

Merging that PR does not change any version. The changesets wait on `main` until a
maintainer decides to release:

1. On the Actions tab, open "Release (npm)" and press "Run workflow" on `main`. It opens
   the "Version Packages" PR, which sets the new versions and writes the changelogs. If no
   changeset is waiting, it does nothing.
2. On that PR, press "Approve workflows to run" and wait for the checks.
3. Merge it. CI then publishes the packages to npm via trusted publishing. They can take
   about five minutes to appear there.

If another PR is merged between steps 1 and 3, run the workflow again to update the
"Version Packages" PR. If you don't, the release still contains that PR's code, but its
changeset stays on `main` and appears in the changelog of the next version.

If publishing fails, re-run the failed job. The next push to `main` also tries again.
