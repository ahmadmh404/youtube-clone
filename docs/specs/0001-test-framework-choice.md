# 0001. Test framework choice

**Date**: 2026-12-09
**Status**: Accepted

## Summary

This decision picks a test runner (a tool that finds and runs tests) and an assertion library (a tool that checks test results) for business logic tests, then wires testing into the repo so later test features have a pattern to copy. The chosen runner is Vitest with its built in expect. It means tests run once against real code and the repo gains a test script (a command in package.json that runs the suite).

## Context

MeawTube is a shipped video sharing site with no test framework. The scope row "Test framework choice" asks for a test runner and assertion library for business logic, wired into the repo so later test features have a pattern to copy. The done bar is one passing test against existing code plus a test script. Not deciding leaves every later test feature without a convention to follow, so each would invent its own runner and setup.

## Requirements

User stories:

- As a developer, I want to run business logic tests against real code so that I can verify core flows without mocking the platform.
- As a developer, I want a test script in package.json so that CI (continuous integration, the system that runs tests on each change) can run the suite once and exit.

Acceptance criteria (the contract, each criterion is IDed and independently checkable):

- **AC-1**: The test runner runs one passing test against existing code: `src/modules/videos/constants.test.ts` asserts `THUMBNAIL_FALLBACK` equals `/assets/placeholder.svg`.
- **AC-2**: The repo exposes a test script that runs the suite and exits.

## Options considered

### Option 1: Vitest

A fast test runner that works with Vite (the build tool Next.js uses) and TypeScript with little config.

**Pros**:

- Fast startup and low config keep the feedback loop short.
- Built in expect means no extra assertion library to install.

**Cons**:

- The team must learn Vitest conventions instead of reusing a more familiar runner.

### Option 2: Jest

A mature, widely used test runner.

**Pros**:

- Well known with many guides and examples.

**Cons**:

- Heavier and slower than Vitest; more config for ESM and TypeScript in a Next.js project.

## Decision

**Chosen option**: Option 1: Vitest with built in expect.

Vitest is the test runner. Its built in expect is the assertion library. The test script is `vitest run`. Config lives at `vitest.config.ts` at the repo root. Tests sit next to source as `*.test.ts` files. The test environment is `node` (a plain Node.js runtime, no browser DOM).

**Implementation skills**: `antfu/skills@vitest` (`antfu/skills`, `.agents/skills/vitest/`)

## Proposed stack

| Layer | Choice | Reason |
| Test runner | Vitest | Fast, Vite native, works with Next.js and TypeScript; low config overhead |
| Assertion library | Vitest built in expect | No extra dependency; matches the runner |
| Test script | `"test": "vitest run"` in `package.json` | Runs once and exits; right for CI and the one passing test bar |
| Config file | `vitest.config.ts` at repo root | Standard, discoverable location |
| Config contents | `{ test: { environment: 'node', include: ['**/*.test.ts'] } }` plus vite `resolve.alias` for `@/` matching tsconfig paths, explicit `import { it, expect } from 'vitest'` (no globals) | Settles the config so the builder does not guess |
| Test convention | Colocated `*.test.ts` next to source | Matches the existing module layout under `src/modules` |
| Test environment | node | Business logic tests do not need a DOM (the browser's page model) |
| Install step | `npm i -D vitest@latest`, pinned as a dev dependency | Installs the runner before tests can run |
| CI hook | A CI workflow (none exists yet) that runs `npm test` | Makes AC-2 real; the script existing does not guarantee CI calls it |

## Value sourcing

| Action | Value produced / displayed | Source |
| Run tests | pass or fail result | existing business logic code under `src/modules` |
| Expose test script | `vitest run` command | decided in this spec |

## Rationale

Vitest fits the stack because the project already runs Next.js and TypeScript on a Vite-like build, so Vitest integrates with little config. Its built in expect avoids adding a second assertion library. Running tests once with `vitest run` matches the done bar of one passing test and works in CI. Colocating tests next to source keeps each test near the logic it checks, matching how the repo already groups code by module.

## Consequences

Positive:

- Tests run against real logic with no platform mocking, so failures reflect real code problems.
- One convention for all later test features, so no test reinvents its runner.
- Fast startup and low config keep the feedback loop short.

Negative / tradeoffs:

- The team must learn Vitest conventions instead of reusing a more familiar runner.
- `node` environment means browser behavior is not tested here; UI layer tests need a separate decision later.

Neutral:

- A new `vitest.config.ts` file and a new `test` script in `package.json`.

## Follow-up

- [ ] `antfu/skills@vitest` conventions not yet in root AGENTS.md `## Rules`; test framework conventions apply to every file and belong at root level.
- [ ] No Vitest-specific MCP server (a live connection to an external system) was found; none installed. If one appears later, connect it for live access to the Vitest ecosystem.
