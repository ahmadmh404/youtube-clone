import { it, expect } from "vitest";
import { THUMBNAIL_FALLBACK } from "./constants";

it("THUMBNAIL_FALLBACK equals /assets/placeholder.svg", () => {
  expect(THUMBNAIL_FALLBACK).toBe("/assets/placeholder.svg");
});
