import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createCallerFactory } from "@/trpc/init";
import { videoReactionsRouter } from "./procedures";
import { TRPCError } from "@trpc/server";
import { db } from "@/db";
import { videoReactions } from "@/db/schema";
import { eq } from "drizzle-orm";

import { seedUser, seedVideo } from "../../../../tests/seed";
import {
  cleanupUser,
  cleanupVideo,
  cleanupVideoReaction,
} from "../../../../tests/cleanup";

const createCaller = createCallerFactory(videoReactionsRouter);

const CLERK_ID = "test-clerk-reactions";

describe("video reactions", () => {
  let caller: ReturnType<typeof createCaller>;
  let user: Awaited<ReturnType<typeof seedUser>>;
  let video: Awaited<ReturnType<typeof seedVideo>>;
  let createdIds: string[] = [];

  beforeEach(async () => {
    caller = createCaller({ clerkUserId: CLERK_ID });
    user = await seedUser(CLERK_ID, "Test Creator");
    video = await seedVideo(user.id, { muxStatus: "ready" });
    createdIds = [video.id];
  });

  afterEach(async () => {
    await cleanupVideoReaction(user.id, video.id);
    for (const id of createdIds) {
      await cleanupVideo(id);
    }
    await cleanupUser(user.id);
  });

  it("likes a video (AC-3 happy path)", async () => {
    const reaction = await caller.like({ videoId: video.id });

    expect(reaction.videoId).toBe(video.id);
    expect(reaction.userId).toBe(user.id);
    expect(reaction.type).toBe("like");

    const [found] = await db
      .select()
      .from(videoReactions)
      .where(eq(videoReactions.userId, user.id));
    expect(found).toBeDefined();
    expect(found.type).toBe("like");
  });

  it("rejects a reaction on an invalid video id (AC-3 error path)", async () => {
    await expect(caller.like({ videoId: "not-a-uuid" })).rejects.toBeInstanceOf(
      TRPCError,
    );
  });
});
