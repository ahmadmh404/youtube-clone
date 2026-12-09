# 0002. Business logic test approach

**Date**: 2026-12-09
**Status**: In Progress

## Summary

This spec decides how MeawTube writes business logic tests: tests that run against real code with platform services faked, starting with upload to playback and expanding to reactions, comments, subscriptions, and playlists. It reuses the Vitest runner (a tool that finds and runs tests) and test script chosen in spec 0001, and adds mock Clerk sessions (Clerk handles sign in and sessions), direct tRPC calls (calling server procedures without HTTP), and per test seed and cleanup helpers. The goal is one convention every later test copies, so no test reinvents how it runs.

## Context

MeawTube has no business logic tests yet. Spec 0001 chose Vitest as the runner and wired a test script, but it left open what to test, how to handle platform boundaries, how to set up data, and how to handle errors. Without those answers, each new test feature would invent its own setup, and tests would drift from one another. The scope row asks for tests covering the core flows upload to playback, processing states, reactions, comments, subscriptions, and playlists against real logic, with happy paths and main error paths that pass.

## Requirements

**User stories**:
- As a developer, I want to test the upload to playback flow against real logic so that I can verify the platform playback rule holds end to end.
- As a developer, I want each test to own its data with seed and cleanup helpers so that tests do not leak state into each other.
- As a developer, I want platform services Mux (the video platform), Clerk, GenAI (AI text generation), and UploadThing (file uploads) faked per test so that tests run without credentials or network.
- As a developer, I want happy path and one key error path tests for each core flow so that failures surface instead of staying silent.

**Acceptance criteria** (the contract, each criterion is IDed and independently checkable):
- **AC-1**: The upload to playback happy path test passes: a video uploads, processing advances, and a playback source confirmed by the faked platform is shown.
- **AC-2**: The upload to playback key error path test passes: processing stalls and never reaches ready, and that failure surfaces an error instead of silence.
- **AC-3**: The reactions happy path test (like a video) and one key error path test (act on a nonexistent video) pass.
- **AC-4**: The comments happy path test (add a comment) and one key error path test (comment on a nonexistent video) pass.
- **AC-5**: The subscriptions happy path test (subscribe to a creator) and one key error path test (subscribe to yourself) pass.
- **AC-6**: The playlists happy path test (create a playlist) and one key error path test (add a nonexistent video) pass.
- **AC-7**: Each test file seeds its own data and cleans it up; no test leaves DB state behind.
- **AC-8**: Every test fakes platform boundaries Mux, Clerk, GenAI, UploadThing; no test calls a real service or needs credentials.
- **AC-9**: Tests authenticate with a mocked Clerk session per test, with creator and viewer contexts available.
- **AC-10**: `vitest run` runs the suite and exits (test script from spec 0001).

## Options considered

### Option 1: Colocated test files next to source, shared helpers in tests/

Test files sit as `*.test.ts` next to the source they check (the convention in spec 0001), while shared seed and cleanup helpers live in a `tests/` folder.

**Pros**:
- Each test stays beside the logic it checks, matching the existing module layout.
- Shared helpers in one place avoid duplication across test files.

**Cons**:
- Two locations for test code test files next to source, helpers in tests is slightly less uniform than one.

### Option 2: Everything colocated next to source

Test files and helpers both sit next to each source module.

**Pros**:
- One convention and one location; each module is fully self contained.

**Cons**:
- Helpers duplicated across modules, or cross module imports that break the colocated idea.

### Option 3: Everything in a central tests/ folder

All test files and helpers live under `tests/`, mirroring src/modules.

**Pros**:
- Test code is fully separated from source code.

**Cons**:
- Tests are far from the logic they check, which spec 0001 deliberately avoided; more navigation for the developer.

## Decision

**Chosen option**: Option 1: Colocated test files next to source, shared helpers in tests/.

Test files are `*.test.ts` colocated next to source under `src/modules`, and shared seed and cleanup helpers live in `tests/`. This keeps each test near the logic it checks while giving shared helpers one home.

## Rationale

The engineer wants tests against real logic with platform boundaries faked, starting with upload to playback as the tracer bullet (prove one flow end to end first, then expand). Colocated test files honor spec 0001's convention tests next to source, node environment, no globals so the team learns one layout. Putting shared seed and cleanup helpers in `tests/` answers the request for a single helpers home without abandoning colocated tests. Faking every boundary keeps tests fast, deterministic, and free of credentials. A mocked Clerk session per test lets tests act as creator or viewer without Clerk keys, and calling tRPC procedures directly keeps tests quick and out of the HTTP layer.

## Feature design

**Data model sketch**: No new database entities or migrations. Tests exercise the existing schema videos, comments, comment reactions, subscriptions, playlists through seed and cleanup helpers. Each test inserts the rows it needs and removes them after.

**State transitions**: Not applicable. Tests do not add a state machine; they assert outcomes on existing entities.

**API surface** (test invocation surface):
| Test surface | Form | Inputs | Outputs | Auth | Key errors |
| Seed video rows | helper function in tests/ | video fields | inserted records | mocked session | DB errors |
| Call a procedure | direct tRPC caller | procedure input | procedure result | mocked session | procedure errors |
| Clean up rows | helper function in tests/ | none | none | n/a | none |

**Value sourcing**:
| Action | Value produced / displayed | Source |
| Playback source confirmed | playback id | Mux platform, faked per test via tests/mocks |
| Video record inserted | row id | Drizzle DB via seed helper |
| Session context | signed in state | mocked Clerk session helper, headers/cookies into the direct tRPC caller |
| Procedure result | tRPC output | direct caller |

**Key invariants**:
- A test never leaves DB state behind; each test seeds and cleans its own data.
- No test calls a real platform service Mux, Clerk, GenAI, UploadThing.
- Every test asserts an observable outcome, never an implementation detail.

**Security model**: Tests run in the node environment no browser. Sessions are mocked, so no real Clerk tokens or secrets are used or stored. Test code never touches production credentials.

**Configuration required**: None new. Vitest, its config, and the test script already exist from spec 0001.

**Critical test scenarios** (each maps to an acceptance criterion):
- Happy path: upload a video end to end, processing advances, playback source confirmed, verifies AC-1
- Failure case: an upload or processing failure surfaces an error, verifies AC-2
- Auth/permission: a procedure requiring a creator session rejects a mocked unauthenticated session, verifies AC-9

## Build plan

Ordered per the Tracer Bullet approach prove one flow end to end first, then expand to the other flows:

- [x] 1. Add mock Clerk session helper (headers/cookies into the direct tRPC caller) and Mux boundary mock inline in the videos test, satisfies AC-8, AC-9
- [x] 2. Add seed helper tests/seed.ts and cleanup helper tests/cleanup.ts under tests/, satisfies AC-7
- [x] 3. Tracer bullet: upload to playback happy path test (upload video procedure) in src/modules/videos, satisfies AC-1
- [x] 4. upload to playback processing-stalls error path test, satisfies AC-2
- [x] 5. reactions: like a video happy path plus act on nonexistent video error test, satisfies AC-3
- [x] 6. comments: add a comment happy path plus comment on nonexistent video error test, satisfies AC-4
- [x] 7. subscriptions: subscribe to a creator happy path plus subscribe to yourself error test, satisfies AC-5
- [x] 8. playlists: create a playlist happy path plus add nonexistent video error test, satisfies AC-6
- [x] 9. Run `vitest run`, confirm every test passes, satisfies AC-10

## Consequences

**Positive**:
- One convention for every later test feature, so no test reinvents its setup.
- Tests run against real logic with boundaries faked, so failures reflect real code problems.
- Fast, deterministic, and credential free, so the feedback loop stays short.

**Negative / tradeoffs**:
- Faking boundaries means tests do not catch integration drift with real platform services; a separate integration decision would be needed for that.
- Two locations for test code test files next to source, helpers in tests is slightly less uniform than one.

**Neutral**:
- A new `tests/` folder for shared helpers; test files remain colocated `*.test.ts` next to source.

## Follow-up

- [ ] Consider adding integration tests against real platform services later, once the business logic suite is stable.
