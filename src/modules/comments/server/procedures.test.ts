import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createCallerFactory } from "@/trpc/init";
import { commentsRouter } from "./procedures";
import { TRPCError } from "@trpc/server";
import { db } from "@/db";
import { comments } from "@/db/schema";
import { eq } from "drizzle-orm";

import { seedUser, seedVideo } from "../../../../tests/seed";
import { cleanupUser, cleanupVideo } from "../../../../tests/cleanup";

const createCaller = createCallerFactory(commentsRouter);

const CLERK_ID = "test-clerk-comments";

describe("comments", () => {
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
    for (const id of createdIds) {
      await cleanupVideo(id);
    }
    await cleanupUser(user.id);
  });

  it("adds a comment to a video (AC-4 happy path)", async () => {
    const comment = await caller.create({
      videoId: video.id,
      value: "Great video!",
    });

    expect(comment.videoId).toBe(video.id);
    expect(comment.userId).toBe(user.id);
    expect(comment.value).toBe("Great video!");
    expect(comment.parentId).toBeNull();

    createdIds.push(comment.id);

    const [stored] = await db.select().from(comments).where(eq(comments.id, comment.id));
    expect(stored).toBeDefined();
    expect(stored.value).toBe("Great video!");
  });

  it("rejects a comment on a nonexistent parent comment (AC-4 error path)", async () => {
    await expect(
      caller.create({ videoId: video.id, parentId: "00000000-0000-0000-0000-000000000000", value: "reply" }),
    ).rejects.toBeInstanceOf(TRPCError);
  });
});
