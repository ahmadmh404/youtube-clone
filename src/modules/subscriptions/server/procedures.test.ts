import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createCallerFactory } from "@/trpc/init";
import { subscriptionsRouter } from "./procedures";
import { TRPCError } from "@trpc/server";
import { db } from "@/db";
import { subscriptions } from "@/db/schema";
import { eq } from "drizzle-orm";

import { seedUser } from "../../../../tests/seed";
import { cleanupUser, cleanupSubscription } from "../../../../tests/cleanup";

const createCaller = createCallerFactory(subscriptionsRouter);

const CLERK_ID = "test-clerk-subscriptions";

describe("subscriptions", () => {
  let caller: ReturnType<typeof createCaller>;
  let viewer: Awaited<ReturnType<typeof seedUser>>;
  let creator: Awaited<ReturnType<typeof seedUser>>;

  beforeEach(async () => {
    caller = createCaller({ clerkUserId: CLERK_ID });
    viewer = await seedUser(CLERK_ID, "Test Viewer");
    creator = await seedUser("test-clerk-creator-id", "Test Creator");
  });

  afterEach(async () => {
    await cleanupSubscription(viewer.id, creator.id);
    await cleanupUser(viewer.id);
    await cleanupUser(creator.id);
  });

  it("subscribes a viewer to a creator (AC-5 happy path)", async () => {
    const subscription = await caller.create({ creatorId: creator.id });

    expect(subscription.viewerId).toBe(viewer.id);
    expect(subscription.creatorId).toBe(creator.id);

    const [found] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.viewerId, viewer.id));
    expect(found).toBeDefined();
    expect(found.creatorId).toBe(creator.id);
  });

  it("rejects subscribing to yourself (AC-5 error path)", async () => {
    await expect(caller.create({ creatorId: viewer.id })).rejects.toBeInstanceOf(
      TRPCError,
    );
  });
});
