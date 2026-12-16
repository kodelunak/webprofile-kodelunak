import assert from "node:assert/strict";
import test from "node:test";
import { transformMarkdownUrl } from "./markdown-url.ts";

test("Markdown links allow only absolute HTTP, HTTPS, and mailto URLs", () => {
  assert.equal(
    transformMarkdownUrl("https://example.com/article", "href"),
    "https://example.com/article",
  );
  assert.equal(
    transformMarkdownUrl("mailto:hello@example.com", "href"),
    "mailto:hello@example.com",
  );
  assert.equal(transformMarkdownUrl("javascript:alert(1)", "href"), "");
  assert.equal(transformMarkdownUrl("data:text/html,test", "href"), "");
  assert.equal(transformMarkdownUrl("/relative-path", "href"), "");
  assert.equal(
    transformMarkdownUrl("mailto:hello@example.com", "src"),
    "",
  );
});
