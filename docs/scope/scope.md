# Scope: MeawTube

MeawTube is a video sharing site already built and shipped. Creators upload and manage videos. Viewers browse, watch, like, comment, and subscribe. This stage hardens what exists by adding business logic tests, edge case handling, critical error handling, and user friendly empty states.

**Build approach:** Tracer Bullet (test one business flow end to end first, prove the setup, then expand). You can skip this if you already know how to add tests.
**Workflow:** Beta (after /develop, run /check verify then /test). Any feature can carry its own tag such as · GA to do more or less.

These are recommendations to keep your build orderly, not requirements. Skip anything that does not fit. You decide when a feature is done.

## At a glance

| #   | Feature                                   | Phase    | Status      |
| --- | ----------------------------------------- | -------- | ----------- |
| 1   | Videos                                    | Existing | existing    |
| 2   | Comments and reactions                    | Existing | existing    |
| 3   | Subscriptions and playlists               | Existing | existing    |
| 4   | Studio video management                   | Existing | existing    |
| 5   | Test framework choice                     | Testing  | done        |
| 6   | Business logic tests                      | Testing  | in-progress |
| 7   | Empty states with user friendly messages  | Testing  | planned     |
| 8   | Critical error handling for upload and AI | Testing  | planned     |

## Existing features

### 1. Videos · existing

Upload, processing, playback, subtitles, watch history, reactions. code in `src/modules/videos`

### 2. Comments and reactions · existing

Comments, replies, comment reactions. code in `src/modules/comments` and `src/modules/commentReactions`

### 3. Subscriptions and playlists · existing

Subscribe to creators, creator profiles, playlists. code in `src/modules/subscriptions` and `src/modules/playlists`

### 4. Studio video management · existing

Edit title, description, category, visibility; restore thumbnail; AI title and description; AI thumbnail. code in `src/modules/studio`

## Testing stage

### 5. Test framework choice

Pick a test runner and assertion library for business logic, then wire it into the repo so later test features have a pattern to copy. No tool is named here; the choice is the decision.
spec: [0001-test-framework-choice](../specs/0001-test-framework-choice.md)
**Done when:** a test runner runs one passing test against existing code and the repo has a test script.

- [x] Decide the test framework: `/architect test framework choice`
- [x] Wire test runner and script: `/develop test framework choice`

### 6. Business logic tests

Cover the core flows: upload to playback, processing states, reactions, comments, subscriptions, and playlists, with tests that run against real logic.
spec: [0002-business-logic-tests](../specs/0002-business-logic-tests.md)
**Done when:** the core flows have tests for the happy path and the main error paths, and they pass.

- [x] Design the test approach: `/architect business logic tests`
- [x] Build it: /develop business logic tests
  - [x] Tracer bullet: upload to playback happy and error path tests (AC-1, AC-2)
  - [x] Reactions, comments, subscriptions, playlists happy and error path tests (AC-3 to AC-6)
  - [x] Seed and cleanup helpers plus boundary mocks (AC-7, AC-8, AC-9)
  - [x] Run vitest run, confirm every test passes (AC-10)
- [x] Verify it: /check verify business logic tests
- [x] Test it: /test business logic tests

### 7. Empty states with user friendly messages · needs a decision

Show helpful messages when there are no videos, no comments, no subscriptions, or an empty search result, instead of a blank screen.
**Done when:** each empty state shows a clear message and a next step the user can take.

- [ ] Design the empty state patterns: `/architect empty states with user friendly messages`

### 8. Critical error handling for upload and AI · needs a decision

Surface upload failures, AI generation failures, and missing playback sources so a failure is visible instead of silent.
**Done when:** a failed upload or failed AI job shows an error to the user and nothing is left half done.

- [ ] Design the error handling: `/architect critical error handling for upload and AI`

## Deferred

Out of scope for this stage, kept so the plan stays honest.

- End to end browser tests · needs a decision
- Performance and load testing · needs a decision
- Integration tests against real platform services · from spec 0002

## Legend

**The decision box.** Every feature carries exactly one, the sub-task whose label ends with (spec). Its wording varies. Every other box is an execution box and /architect never ticks one.

**Feature lifecycle**: planned → in-progress → done, plus existing (pre workflow) and dropped (de scoped, kept for history).

**Next step** = the first unticked box (always a command or a tracked milestone).

**needs a decision** = run /architect first; otherwise straight to /develop. The tag drops once the spec is captured.

**Atomic build tasks live in the spec's ## Build plan, not here**: the scope carries only the milestone rollup.

**Workflow** (header line) is the project default, what runs after /develop: Beta = /check verify then /test. A feature built on an unratified decision stays flagged, but that never blocks done.
