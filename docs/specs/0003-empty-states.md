# 0003. Empty states with user friendly messages

**Date**: 2026-12-09
**Status**: Proposed

## Summary

This spec decides how MeawTube shows empty states, the screens where a list has nothing to show. Instead of a blank screen, each empty state shows a clear message and a next step the user can take. It covers four screens: the videos list, comments on a video, subscriptions, and empty search results. One shared component, built on the project's existing empty primitive, powers all four so the message and action stay consistent.

## Context

MeawTube is a shipped video sharing site. Its list pages already render videos, comments, subscriptions, and search results through existing tRPC queries (calls that run server procedures without HTTP) and TanStack Query (a data fetching library for React). When a list comes back empty, some screens show nothing at all and the home sidebar shows an inline "No Subscriptions Yet!" message written one off. There is no shared empty state pattern, so each screen invents its own copy or shows a blank screen. The scope row asks for helpful messages with a next step on each empty state, and says the feature is done when each empty state shows a clear message and a next step the user can take. No database change is needed; the copy stays static in components.

## Requirements

**User stories**:

- As a viewer, I want to see a clear message when a list has nothing in it so that I know the page is not broken.
- As a viewer, I want a next step I can act on from each empty state so that I am not stuck.

**Acceptance criteria** (the contract, each criterion is IDed and independently checkable):

- **AC-1**: The videos list empty state shows a clear message and an "upload your first video" next step action.
- **AC-2**: The comments empty state shows a clear message and a next step action.
- **AC-3**: The subscriptions empty state shows a clear message and a next step action.
- **AC-4**: Empty search results show a clear message and a "try different keywords" next step, only after a search runs.
- **AC-5**: One shared empty state component is used on all four screens.
- **AC-6**: No empty state shows while content is loading or while an error is being surfaced.
- **AC-7**: Each empty state uses a heading so the state is announced, not colour alone.

## Options considered

### Option 1: One shared empty state component on the existing empty primitive

Build a friendly empty state component that wraps the shadcn/ui empty primitive already in `src/components/ui/empty.tsx` (the project's shadcn/ui component library, a set of reusable React UI pieces). The component takes a message, an action label, an action link, and an icon. Every screen reuses it.

**Pros**:

- One convention for all empty states, so copy and behaviour stay consistent across screens.
- Reuses what is already installed (the empty primitive and lucide-react, an icon library), so no new packages to install or operate.

**Cons**:

- A shared component needs props passed to it from each screen.
- The copy is static English, so wording changes need a code change.

### Option 2: Keep the current inline style, one off per screen

Each screen writes its own empty message, as the subscriptions sidebar does today with its inline "No Subscriptions Yet!" text.

**Pros**:

- No new component to build; each screen is fully independent.

**Cons**:

- Each screen invents its own copy and layout, so empty states look and read differently from one another, exactly the inconsistency the scope wants to fix.

### Option 3: Store empty state copy in the database

Messages come from the database so they can be edited without code.

**Pros**:

- Wording can change without a deployment.

**Cons**:

- Needs new database entities and a migration for copy that the scope describes as static helpful messages.
- Adds query latency and complexity to every list page just to render fallback text.

## Decision

**Chosen option**: Option 1: one shared empty state component on the existing empty primitive.

Build `src/components/ui/empty-state.tsx` (a UI component file under the project's shadcn/ui folder), wrapping `empty.tsx` with a heading, description, action link or button, and icon, styled calm and dense with colour reserved for state. Props: `heading: string`, `description?: string`, `icon: LucideIcon`, `action?: {label: string; href?: string; onClick?: () => void}`, `compact?: boolean`, `headingLevel?: 2 | 3`, with no builder-invented defaults. Wire it into the videos list, comments, subscriptions, and empty search results, showing it only when `isSuccess && !isError && items.length === 0`, with precedence pending → skeleton, error → feature #8 surface, success plus empty → EmptyState; disabled or no-query shows neither.

| Screen         | Heading              | Description                                           | Action label            | Action target                                                                         | Icon          |
| -------------- | -------------------- | ----------------------------------------------------- | ----------------------- | ------------------------------------------------------------------------------------- | ------------- |
| Videos list    | No videos yet        | Upload a video to get started                         | Upload your first video | /upload, only when the session user owns the channel, otherwise no action             | Video         |
| Comments       | No comments yet      | Be the first to share your thoughts                   | Add a comment           | button focusing the existing comment textarea, hidden when the viewer cannot comment  | MessageSquare |
| Subscriptions  | No subscriptions yet | Subscribe to creators to see their latest videos here | Browse creators         | /, compact variant for the sidebar                                                    | Users         |
| Search results | No results for q     | Try different keywords                                | Clear and search again  | clears q and refocuses the search input, shows only when q is non-empty and isSuccess | SearchX       |

EmptyState replaces only the list area on each screen; page header, filters, and search input stay rendered.

## Rationale

The project already runs shadcn/ui and Tailwind, and the empty primitive plus lucide-react are installed, so reusing them keeps the change small and boring technology wins. A shared component gives one convention instead of four one-off messages, matching the house rule of one obvious way to do a thing. Static copy avoids a database migration and a query per list page for fallback text the engineer described as static. Showing the empty state only after the query loads keeps it subordinate to skeletons for loading and errors handled by feature #8, so a failure is never hidden behind an empty message. The engineer's suggested copy is used as confirmed, so nothing here is guessed. The verbatim copy table names every message, route, and icon, so nothing is left for the build to invent, and the loading error gate gives errors precedence over emptiness.

## Feature design

**Data model sketch**: No new database entities, tables, or migrations. All copy is static strings inside the shared component.

**State transitions**: Not applicable. Empty states are a UI rendering branch, not a state machine.

**API surface**: No new endpoints. Empty states read from the existing list queries (videos, comments, subscriptions, search) that already run through tRPC and TanStack Query.

| Query read     | Data source                  | Loaded flag                                   | Empty condition                                            |
| -------------- | ---------------------------- | --------------------------------------------- | ---------------------------------------------------------- |
| Videos list    | existing videos query        | isSuccess, isError, items from TanStack Query | isSuccess and not isError and items length is 0            |
| Comments       | existing comments query      | isSuccess, isError, items from TanStack Query | isSuccess and not isError and items length is 0            |
| Subscriptions  | existing subscriptions query | isSuccess, isError, items from TanStack Query | isSuccess and not isError and items length is 0            |
| Search results | existing search query        | isSuccess, isError, items from TanStack Query | q non-empty, isSuccess, not isError, and items length is 0 |

**Value sourcing**:

| Action              | Value produced / displayed                                          | Source                                                            |
| ------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Empty message text  | heading and description shown                                       | static copy decided in this spec                                  |
| Action link target  | upload page, comment form, subscriptions page, or search refinement | app routes already in the router                                  |
| Icon shown          | icon beside the message                                             | lucide-react icon passed as a prop                                |
| Whether empty shows | empty state visible or not                                          | isSuccess, isError, and items length from the existing list query |

**Key invariants**:

- An empty state renders only when its query has finished loading and the item list is empty.
- Loading shows skeletons instead, and errors are surfaced by feature #8, never masked by an empty state.
- All four screens use the same component so the message and action stay consistent.

**Security model**: No authorization change. An empty state is visible to whoever can already see the list. No personal data appears in empty state copy.

**Configuration required**: None. No new environment variables, credentials, or feature flags.

**Critical test scenarios** (each maps to an acceptance criterion):

- Happy path: open the videos list with no videos and confirm the message and upload action appear, verifies AC-1 and AC-5
- Failure case: a list query fails and the error surface shows instead of the empty state, verifies AC-6
- Timing: while a list loads, skeletons show and no empty state appears, verifies AC-6
- Permissions: the upload action is hidden for non-owner viewers and the comment action is hidden when the viewer cannot comment, verifies AC-1 and AC-2

## Build plan

Ordered per the Tracer Bullet approach (prove one end to end thread through every layer first, then thicken). One screen first proves the component, then the other three screens follow:

1. Create `src/components/ui/empty-state.tsx` wrapping the empty primitive with heading, description, action link or button, and icon, calm and dense, heading led for accessibility, with the frozen props (heading, description, icon, action, compact, headingLevel), satisfies AC-5
2. Wire EmptyState into the videos list page when empty, with the upload your first video action, satisfies AC-1, AC-6, AC-7
3. Wire EmptyState into the comments empty state with the start the conversation action, satisfies AC-2
4. Replace the subscriptions sidebar inline message with EmptyState and the browse creators action, satisfies AC-3
5. Wire EmptyState into empty search results, shown only after a search runs, satisfies AC-4
6. Verify each screen shows its message and next step when empty and shows nothing during loading or error (manual acceptance per the project rule that the user runs the acceptance check by hand), satisfies AC-6, AC-7

## Consequences

**Positive**:

- No more blank screens or one off empty copy; every empty state has a clear message and a next step.
- No new packages: the empty primitive and lucide-react are already installed.
- One convention for any future empty state on any screen.

**Negative / tradeoffs**:

- Copy is static English, so wording changes need a code change and a redeploy.
- Empty states add UI to list pages and must stay subordinate to loading skeletons and error surfacing.

**Neutral**:

- New file `src/components/ui/empty-state.tsx`; small edits to four screens.
- No schema migration, no new endpoints, no new environment variables.

## Follow-up

- [ ] vitest runs in the node environment with no DOM (the browser's page model), so UI layer tests need a separate decision later; add empty state tests under that decision once it exists (per spec 0001).
- [ ] Consider writing the shared component conventions down so later empty states copy the same pattern.
