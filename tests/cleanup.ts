import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  comments,
  playlistVideos,
  playlists,
  subscriptions,
  users,
  videoReactions,
  videos,
} from "@/db/schema";

export async function cleanupVideo(id: string) {
  await db.delete(videos).where(eq(videos.id, id));
}

export async function cleanupUser(id: string) {
  await db.delete(users).where(eq(users.id, id));
}

export async function cleanupComment(id: string) {
  await db.delete(comments).where(eq(comments.id, id));
}

export async function cleanupSubscription(viewerId: string, creatorId: string) {
  await db
    .delete(subscriptions)
    .where(and(eq(subscriptions.viewerId, viewerId), eq(subscriptions.creatorId, creatorId)));
}

export async function cleanupPlaylist(id: string) {
  await db.delete(playlists).where(eq(playlists.id, id));
}

export async function cleanupPlaylistVideo(playlistId: string, videoId: string) {
  await db
    .delete(playlistVideos)
    .where(and(eq(playlistVideos.playlistId, playlistId), eq(playlistVideos.videoId, videoId)));
}

export async function cleanupVideoReaction(userId: string, videoId: string) {
  await db
    .delete(videoReactions)
    .where(and(eq(videoReactions.userId, userId), eq(videoReactions.videoId, videoId)));
}
