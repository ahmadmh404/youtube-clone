import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createCallerFactory } from "@/trpc/init";
import { playListsRouter } from "./procedures";
import { TRPCError } from "@trpc/server";
import { db } from "@/db";
import { playlists } from "@/db/schema";
import { eq } from "drizzle-orm";

import { seedUser, seedVideo } from "../../../../tests/seed";
import { cleanupUser, cleanupVideo, cleanupPlaylist, cleanupPlaylistVideo } from "../../../../tests/cleanup";

const createCaller = createCallerFactory(playListsRouter);

const CLERK_ID = "test-clerk-playlists";

describe("playlists", () => {
  let caller: ReturnType<typeof createCaller>;
  let user: Awaited<ReturnType<typeof seedUser>>;
  let video: Awaited<ReturnType<typeof seedVideo>>;
  let createdPlaylistId: string | null = null;
  let createdVideoId: string | null = null;

  beforeEach(async () => {
    caller = createCaller({ clerkUserId: CLERK_ID });
    user = await seedUser(CLERK_ID, "Test Creator");
    video = await seedVideo(user.id, { muxStatus: "ready" });
    createdVideoId = video.id;
  });

  afterEach(async () => {
    if (createdPlaylistId) {
      await cleanupPlaylistVideo(createdPlaylistId, createdVideoId as string);
      await cleanupPlaylist(createdPlaylistId);
    }
    if (createdVideoId) {
      await cleanupVideo(createdVideoId);
    }
    await cleanupUser(user.id);
  });

  it("creates a playlist (AC-6 happy path)", async () => {
    const playlist = await caller.create({ name: "My Playlist" });

    expect(playlist.name).toBe("My Playlist");
    expect(playlist.userId).toBe(user.id);
    expect(playlist.id).toBeDefined();

    createdPlaylistId = playlist.id;

    const [found] = await db.select().from(playlists).where(eq(playlists.id, playlist.id));
    expect(found).toBeDefined();
    expect(found.name).toBe("My Playlist");
  });

  it("rejects adding a nonexistent video to a playlist (AC-6 error path)", async () => {
    const playlist = await caller.create({ name: "My Playlist" });
    createdPlaylistId = playlist.id;

    await expect(
      caller.addVideo({
        playlistId: playlist.id,
        videoId: "00000000-0000-0000-0000-000000000000",
      }),
    ).rejects.toBeInstanceOf(TRPCError);
  });
});
