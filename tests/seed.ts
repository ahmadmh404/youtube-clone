import { config } from "dotenv";

config({ path: ".env.local" });

import { db } from "@/db";
import { eq } from "drizzle-orm";
import {
  comments,
  playlistVideos,
  playlists,
  subscriptions,
  users,
  videoReactions,
  videos,
} from "@/db/schema";

export async function seedUser(
  clerkId = "test-clerk-user-id",
  name = "Test User",
) {
  let [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
  if (user) {
    return user;
  }
  [user] = await db
    .insert(users)
    .values({ clerkId, name, imageUrl: "https://example.com/avatar.png" })
    .returning();
  return user;
}

export async function seedVideo(
  userId: string,
  overrides: Record<string, unknown> = {},
) {
  const [video] = await db
    .insert(videos)
    .values({
      userId,
      title: `Test Video ${crypto.randomUUID()}`,
      muxStatus: "waiting",
      muxUploadId: `upload-${crypto.randomUUID()}`,
      muxPlaybackId: `playback-${crypto.randomUUID()}`,
      ...overrides,
    })
    .returning();
  return video;
}

export async function seedComment(
  videoId: string,
  userId: string,
  value = "A comment",
) {
  const [comment] = await db
    .insert(comments)
    .values({ videoId, userId, value })
    .returning();
  return comment;
}

export async function seedSubscription(viewerId: string, creatorId: string) {
  const [subscription] = await db
    .insert(subscriptions)
    .values({ viewerId, creatorId })
    .returning();
  return subscription;
}

export async function seedPlaylist(userId: string, name = "Test Playlist") {
  const [playlist] = await db
    .insert(playlists)
    .values({ userId, name })
    .returning();
  return playlist;
}

export async function seedPlaylistVideo(playlistId: string, videoId: string) {
  const [playlistVideo] = await db
    .insert(playlistVideos)
    .values({ playlistId, videoId })
    .returning();
  return playlistVideo;
}

export async function seedVideoReaction(
  userId: string,
  videoId: string,
  type: "like" | "dislike" = "like",
) {
  const [reaction] = await db
    .insert(videoReactions)
    .values({ userId, videoId, type })
    .returning();
  return reaction;
}
