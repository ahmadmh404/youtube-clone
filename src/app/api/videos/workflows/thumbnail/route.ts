import { db } from "@/db";
import { videos } from "@/db/schema";
import { and, eq } from "drizzle-orm";

import { UTApi } from "uploadthing/server";
import { serve } from "@upstash/workflow/nextjs";

// import { ai } from "@/lib/gen-ai";
import { MINIMUM_THUMBNAIL_SVG_SIZE_BYTES } from "@/modules/videos/constants";
import { workflow } from "@/lib/workflow";
import { ThumbnailCleanupDataType } from "../cleanup/route";
// import { NextResponse } from "next/server";

const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
const apiToken = process.env.CLOUDFLARE_API_TOKEN;
const model = "@cf/black-forest-labs/flux-1-schnell";
const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`;

interface InputType {
  userId: string;
  videoId: string;
  prompt: string;
}

export const { POST } = serve(async (context) => {
  const input = context.requestPayload as InputType;

  if (!accountId || !apiToken) {
    throw new Error("Missing API Keys");
  }

  const video = await context.run("get-existing-video", async () => {
    if (!input.userId || !input.videoId) {
      throw new Error("Bad Request");
    }

    const [existingVideo] = await db
      .select()
      .from(videos)
      .where(
        and(eq(videos.userId, input.userId), eq(videos.id, input.videoId)),
      );

    if (!existingVideo) throw new Error("Not Found");

    return existingVideo;
  });

  // generate the thumbnail, validate nad transform it to a file.
  const thumbnail = await context.run("generate-thumbnail", async () => {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prompt: input.prompt, steps: 4 }),
    });

    console.log({ response });

    if (!response.ok) {
      throw new Error("Failed Generating the Image..");
    }

    // Extract the image base64 data from the response
    const { image } = await vlaidateResponseBody(response);

    return image;
  });

  await context.run("update-video-thumbnail", async () => {
    console.log({ thumbnail });
    const utApi = new UTApi();

    // Transform base64 to Blob
    const thumbnailBlob = base64ToBlobServer(thumbnail);

    // check if the generated image is not empty and the AI generated a real graphic
    if (thumbnailBlob.size < MINIMUM_THUMBNAIL_SVG_SIZE_BYTES) {
      throw new Error("Generated image is too small or empty.");
    }

    // turn the Blob into a valid file
    const thumbnailFile = new File([thumbnailBlob], "thumbnail", {
      type: "image/jpeg",
    });

    // upload the new thumbnail
    const { data, error } = await utApi.uploadFiles(thumbnailFile);

    // checking for an error
    if (error || !data) {
      throw new Error("Failed Uploading File...");
    }

    await db
      .update(videos)
      .set({
        thumbnailKey: data.key,
        thumbnailUrl: data.ufsUrl,
      })
      .where(
        and(eq(videos.id, input.videoId), eq(videos.userId, input.userId)),
      );

    if (video.thumbnailKey) {
      workflow.trigger({
        url: `${process.env.UPSTASH_WORKFLOW_URL}/api/videos/workflows/cleanup`,
        body: {
          mode: "thumbnail_cleanup",
          data: {
            thumbnailKey: video.thumbnailKey,
          },
        } as ThumbnailCleanupDataType,
      });
    }

    return { success: true };
  });
});

async function vlaidateResponseBody(
  response: Response,
): Promise<{ image: string }> {
  // Flux returns JSON with a base64 string; SDXL returns raw binary image bytes
  const contentType = response.headers.get("content-type");

  if (contentType?.includes("application/json")) {
    const data = await response.json();
    return {
      image: data.result.image,
    };
  } else {
    const arrayBuffer = await response.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");
    return { image: base64 };
  }
}

function base64ToBlobServer(base64: string, mimeType = "image/jpeg"): Blob {
  // Remove the Data URL prefix if it exists (e.g., "data:image/jpeg;base64,")
  const cleanBase64 = base64.replace(/^data:[^;]+;base64,/, "");

  // Decode base64 to a binary Buffer
  const buffer = Buffer.from(cleanBase64, "base64");

  // Create and return the Blob
  return new Blob([buffer], { type: mimeType });
}
