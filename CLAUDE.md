# MeawTube — rules

MeawTube is a full-stack video-sharing site: creators upload and manage videos; viewers browse and watch them with playback, subtitles, likes, comments, and subscriptions. The rule everything rests on: a viewer never lands on a video that cannot play — playback state comes only from the video platform. Why any of these rules exist is in docs/project-doc.md; this file is only the rules.

## Stack

Next.js 16, React 19, TypeScript; tRPC; PostgreSQL via Neon with Drizzle ORM; Clerk auth; Mux video; Google GenAI for text; Cloudflare Workers AI for images; Upstash Workflow and Redis; UploadThing; TanStack React Query; Tailwind CSS 4 with shadcn/ui. If unsure about an API, read the docs inside the installed package instead of working from memory — this Next version has breaking changes versus common training data.

## How we work

The document layers: docs/project-doc.md holds what and why, read on demand; phase specs hold behaviour plus an acceptance check, written just before a phase starts and never naming files; this file holds the rules that are always true. When starting a phase, read this file and that phase's spec, build what the spec asks, then stop. When dropped into a fresh context, look at which specs exist, then the git log, then say what you have worked out before building. The user runs the acceptance check by hand; you check types, lint, and build — anything verifiable from a terminal in seconds. If a phase comes out wrong, reset instead of patch, and say if a spec is ambiguous before building.

## How to talk to me

Short messages; cut any sentence that does not tell me something I need. One specific question at a time, with the direction you would take and why. When you need something only I can give — a key, a value — say exactly what and where, then stop. No walls of text, no re-stating the plan, plain English, and say when something did not work.

## How the code is laid out

Behaviour constraints only; you choose the file structure. Processing code never imports the web framework, the UI library, or the database client: path in, data out, runnable from a plain script. A video page never renders a player without a playback source confirmed by the platform. Studio behaviour requires a signed-in session; never render creator controls without one. Replaced assets clean up only after the replacement is saved. Background jobs are idempotent and report failure.

## Conventions

Strict TypeScript; no `any` without a reason; zod schemas validate at the boundary; one obvious way to do a thing, keep values consistent rather than asking about each one. UI feel: calm and dense, colour reserved for state. A frontend or design skill may fire on its own; the rules in this file overrule it — colour and motion are not decoration, and no opaque scores or badges ever appear.

## Things not to do

Breaking one of these is worse than not finishing.

- **Never decide that two things are connected.** A link exists because the platform resolved a real reference to a real record.
- **Never show a video as playable unless the platform confirmed it.** A dead player breaks trust more than an absent video.
- **Never clean up a replaced asset before the replacement is saved.** A failed replacement must not lose both images.
- **Never leave a background job failing in silence.** A failed job surfaces, or the design is wrong.
- **Never install a package without asking.** Name it, say what for, wait.
- **Never build ahead of the current phase.** Build what the spec asks, then stop.
- **Never leave the build broken.** Tell me about a failure instead of working around it.
- **Never weaken a check to make it pass.** If it fails, fix the cause.
