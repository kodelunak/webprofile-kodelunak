import assert from "node:assert/strict";
import { test } from "node:test";
import { detectImageType } from "./image-validation.ts";

test("detects supported image types from their file signatures", () => {
  assert.deepEqual(
    detectImageType(
      new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    ),
    { contentType: "image/png", extension: "png" },
  );
  assert.deepEqual(
    detectImageType(new Uint8Array([0xff, 0xd8, 0xff])),
    { contentType: "image/jpeg", extension: "jpg" },
  );
  assert.deepEqual(
    detectImageType(
      new TextEncoder().encode("RIFF\x00\x00\x00\x00WEBP"),
    ),
    { contentType: "image/webp", extension: "webp" },
  );
});

test("rejects data without a complete supported image signature", () => {
  assert.equal(detectImageType(new Uint8Array([0x89, 0x50, 0x4e])), null);
  assert.equal(detectImageType(new TextEncoder().encode("not an image")), null);
});
