import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { publicNotFoundResponse } from "./public-not-found-response.ts";

describe("public not-found responses", () => {
  it("returns an uncached Indonesian 404 document", async () => {
    const response = publicNotFoundResponse("id");
    const html = await response.text();

    assert.equal(response.status, 404);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.match(html, /<html lang="id">/);
    assert.match(html, /Halaman tidak ditemukan/);
    assert.match(html, /name="robots" content="noindex"/);
  });

  it("returns an English 404 document", async () => {
    const response = publicNotFoundResponse("en");
    const html = await response.text();

    assert.equal(response.status, 404);
    assert.match(html, /<html lang="en">/);
    assert.match(html, /Page not found/);
  });
});
