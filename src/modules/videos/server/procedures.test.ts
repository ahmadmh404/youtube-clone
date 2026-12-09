import { describe, it, expect, vi, Mock, beforeEach, afterEach } from "vitest";
import { createCallerFactory } from "@/trpc/init";
import { videosRouter } from "./procedures";
import { db } from "@/db";
import { videos } from "@/db/schema";
import { eq } from "drizzle-orm";

vi.mock("@/lib/mux", () => ({
  mux: {
    video: {
      uploads: {
        create: vi.fn(),
        retrieve: vi.fn(),
      },
      assets: {
        retrieve: vi.fn(),
      },
    },
  },
}));

import { mux } from "@/lib/mux";
import { seedUser } from "../../../../tests/seed";
import { cleanupUser, cleanupVideo } from "../../../../tests/cleanup";

const createCaller = createCallerFactory(videosRouter);

const CLERK_ID = "test-clerk-videos";

describe("videos upload to playback", () => {
  let caller: ReturnType<typeof createCaller>;
  let user: Awaited<ReturnType<typeof seedUser>>;
  let createdIds: string[] = [];

  beforeEach(async () => {
    caller = createCaller({ clerkUserId: CLERK_ID });
    user = await seedUser(CLERK_ID, "Test Creator");
    createdIds = [];
  });

  afterEach(async () => {
    for (const id of createdIds) {
      await cleanupVideo(id);
    }
    await cleanupUser(user.id);
  });

  it("creates a video in waiting state with a mux upload (AC-1 happy path)", async () => {
    (mux.video.uploads.create as unknown as Mock).mockResolvedValue({
      id: "mux-upload-1",
      url: "https://upload.example.com/mux-upload-1",
    });

    const result = await caller.create();

    expect(result.video.id).toBeDefined();
    expect(result.video.userId).toBe(user.id);
    expect(result.video.muxStatus).toBe("waiting");
    expect(result.video.muxUploadId).toBe("mux-upload-1");
    expect(result.url).toBe("https://upload.example.com/mux-upload-1");

    const [stored] = await db.select().from(videos).where(eq(videos.id, result.video.id));
    expect(stored).toBeDefined();
    expect(stored.muxUploadId).toBe("mux-upload-1");

    createdIds.push(result.video.id);
  });

  it("confirms the playback source when processing reaches ready (AC-1 happy path)", async () => {
    (mux.video.uploads.create as unknown as Mock).mockResolvedValue({
      id: "mux-upload-2",
      url: "https://upload.example.com/mux-upload-2",
    });

    const { video } = await caller.create();
    createdIds.push(video.id);

    (mux.video.uploads.retrieve as unknown as Mock).mockResolvedValue({
      asset_id: "mux-asset-1",
      status: "waiting",
    });
    (mux.video.assets.retrieve as unknown as Mock).mockResolvedValue({
      status: "ready",
      playback_ids: [{ id: "mux-playback-1" }],
      duration: 120,
    });

    const updated = await caller.revalidate({ id: video.id });

    expect(updated.muxStatus).toBe("ready");
    expect(updated.muxPlaybackId).toBe("mux-playback-1");
    expect(updated.duration).toBe(120 * 1000);
  });

  it("surfaces an upload error instead of silence (AC-2 error path)", async () => {
    (mux.video.uploads.create as unknown as Mock).mockRejectedValue(new Error("mux upload failed"));

    await expect(caller.create()).rejects.toThrow("mux upload failed");

    const rows = await db
      .select()
      .from(videos)
      .where(eq(videos.userId, user.id));
    expect(rows).toHaveLength(0);
  });
});
