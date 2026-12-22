<!-- [日本語（正）](../ai-usage.md) | English (translation) -->

# AI usage guide

How to have AI agents use Lily UI, and what they read when they help develop it.

## Build screens with Lily UI

There is a guide for agents, a skill in the [Agent Skills](https://agentskills.io) format. It covers
which component to pick, setup, common mistakes, how to check accessibility, and where the motion
fits, for React, Vue and Web Components.

Run this in your project:

```bash
npx skills add sueish-llc/lily-ui
```

It goes where your agent looks for it: Claude Code, Codex, Cursor and others. Then ask for a screen,
such as "Build a booking page with Lily UI".

Without the command, you can point the agent at the copy inside `@lily-ui/css`. It always matches
the version of the components you have installed.

```text
Read node_modules/@lily-ui/css/dist/skills/lily-ui/SKILL.md, then build a booking page with Lily UI.
```

You can read the skill in [`skills/lily-ui`](../../skills/lily-ui/SKILL.md).

## Develop Lily UI

Agents working in this repository read [`AGENTS.md`](../../AGENTS.md) at the root. It has the
component API contract, the class-name scheme, a tokens cheat-sheet, the tests, and how to write
Japanese text.

When you add a component or change its props, update the skill too:

- `pnpm gen:skill` rebuilds the list of components (`references/components.md`).
- `pnpm lint` fails when that list is out of date, or when the skill names a component, tag or token
  that doesn't exist.
- `pnpm typecheck` checks the code in `examples`.
- The tables for picking components and the common mistakes don't update themselves. Read the parts
  your change touches and edit them by hand.
