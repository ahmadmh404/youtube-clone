# MeawTube — project decisions and reasoning

## Opening note

This file holds the decisions behind MeawTube and the reasoning behind each one. Read only the section you need, when you need it, and never paste this file into a prompt. The reasoning matters more than the decisions, because it is what lets you make a call in a fork I did not see coming.

## What it is

A creator signs in, uploads a video, and the video is processed and stored by a video platform. Viewers browse videos — trending feeds, subscribed creators, categories, and search — and watch them with playback controls, subtitles, and a watch history. In a studio area, the creator manages each video: edit title, description, category, and visibility; restore a thumbnail from the processed video; generate an AI title and description from the transcript; generate an AI thumbnail from a text prompt. AI generation runs as background jobs, generated images are stored with the video, and the previous image is cleaned up when a replacement is stored.

## The problem

A person who wants to put video online either uses a big platform that owns the audience and the rules, or assembles upload, transcoding, player, storage, and auth pieces that break at the seams. The seams break where two services hand off: an upload finishes but processing never completes, a generated thumbnail is saved but the old one is never removed, a background job fails and nothing reports it. The result is a video page with a player that has nothing to play, or a studio that shows a video as ready when it cannot play.

## Who it's for

A creator who uploads their own videos and wants them to play, with a place to manage them; and viewers who browse and watch. The creator can already record and edit a video; without this, they cannot get it online with subtitles, a thumbnail, and a management screen without running their own infrastructure. This description is the test every feature gets measured against. A feature that recommends videos with an opaque score is refused: the creator wants their videos playable and manageable, not a recommendation engine.

## Why this hasn't stuck before

This is a hands-on re-implementation of a tutorial, built and shipped by one person rather than a team. The bet is that one person can assemble upload, auth, community features, and AI generation into a working video site without owning infrastructure. It is a bet, and it should be stated as one: the integrations hold it together, and if any one drifts, the site degrades in ways the creator feels immediately.

## The rule everything rests on

**A viewer never lands on a video that cannot play.** A video record exists only when the video platform confirms the asset is ready, and the playback source shown to a viewer always comes from the platform, never a guess. An upload that is ninety percent complete is not shown as watchable, because a dead player breaks trust more than an absent video. Pressure to break this will come from wanting to show uploads immediately so the creator feels progress, and from rendering a player before the platform confirms readiness.

## Scope

- Browse videos by trending feed, subscribed creators, categories, and search.
- Watch a video with playback controls, subtitles from the platform, and a watch history.
- Like or dislike a video; comment, reply, and react to comments.
- Subscribe to creators; view creator profiles and their videos.
- Create and manage playlists.
- Upload a video and watch it move through processing states until playable.
- Manage a video in a studio area: title, description, category, visibility.
- Restore a video thumbnail from the platform's generated thumbnail.
- Generate an AI title and description from a video transcript.
- Generate an AI thumbnail from a text prompt.
- Run AI generation as background jobs; store generated images with the video; clean up the previous image on replacement.

## Out of scope, and why

Each of these sounds like an improvement, and each will be proposed; every one has a reason it stays out.

- **Algorithmic recommendation scores or severity badges.** The site shows videos; it does not review or rank them with an opaque number. Once there is a number, people argue with the number instead of watching.
- **Self-hosted video or transcoding.** Video processing belongs to the platform; running it here adds cost, complexity, and silent failure modes this product does not need.
- **Live streaming.** The product is for recorded video; a live path is a different product with different failure modes.
- **Video downloads.** A viewer watches in the player; downloads add DRM and storage questions out of scope for this version.
- **Payments or monetization.** No creator payouts, subscriptions, or ads. Adding money changes who the product is for.
- **Comment moderation tooling.** Report, flag, and ban flows require a reviewer and a policy; not in this version.
- **Mobile apps.** The product is a web site; native apps are a separate codebase.

## How it works

No folder names here; structure is yours to choose. These are constraints on behaviour, each with a test for when it has gone wrong.

**Video processing state comes from the platform only.** The app records what the platform reports after upload and processing; it never infers readiness from a file landing in storage. If the database says ready but the platform has no playback id, the design is wrong.

**A video page never renders a player without a playback source.** If the platform has not confirmed the asset, the page shows processing or an error, never an empty player. A silent blank player is the most likely way this rule breaks.

**Background jobs are idempotent and report failure.** AI generation and thumbnail replacement run as jobs that can be retried; a failed job surfaces rather than leaving a half-replaced thumbnail or missing metadata. If a job can fail without anything noticing, the design is wrong.

**Replaced assets clean up after themselves.** When a new image is stored, the previous image is removed only after the replacement is saved to the video record. If cleanup runs first, a failed replacement loses both images.

**The studio requires a signed-in session.** Anything in the studio area is hidden until the creator is signed in; studio controls never render for someone without a session. If studio controls appear without a session, the design is wrong.

**Every video belongs to a creator.** A video record always has an owner; an orphan video with no creator cannot exist. If a video can be created without an owner, the design is wrong.

## The interface

The product is a web site seen in stretches, so the interface is dense but calm: playback and controls first, metadata beside it, nothing that moves unless it carries information. Colours are reserved for state — playing, processing, error — not decoration. Decisions about spacing, colour scale, and motion are fixed by the design system; pick sensible values and keep them consistent, do not ask about each one.

## Where this is likely to go wrong

- **The handoff between upload and processing.** An upload can finish while the platform never emits readiness; the video then sits stuck. The failure is silent: nothing in the app errors. Loud reporting beats a tidy interface here — show processing state and surface stalled uploads.
- **Duplicate module naming.** Some modules use kebab-case folders and others use camel case; the inconsistency is cosmetic but will trip anyone adding a module. Settle casing before the next module.
- **The cleanup workflow.** An investigation concluded a cron job is needed to delete failed uploads in the platform; that job is not yet built. This is the least settled part of the plan.
- **Next.js is fast-moving.** This version has breaking changes versus common training data; API assumptions from memory will break. Read the installed package docs when unsure.

## What has to be true before this ships

- Upload a video; confirm it moves through processing states in the studio and becomes playable with a source from the platform.
- Play a video with subtitles; confirm the subtitle track matches the video and the watch history records the view.
- Delete a video in the studio; confirm the video, its thumbnail, and its generated assets are gone from storage and the platform.
- Generate an AI thumbnail; confirm the image is saved to the video, the previous thumbnail is removed, and a failed job shows an error rather than silence.
- Run the build, lint, and type check from a terminal; all pass.
