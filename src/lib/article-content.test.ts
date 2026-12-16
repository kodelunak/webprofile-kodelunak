import assert from "node:assert/strict";
import test from "node:test";
import { hasEnglishArticleContent } from "./article-content.ts";

test("English article availability requires a slug, title, and content", () => {
  const completeArticle = {
    slugEn: "a-complete-article",
    titleEn: "A complete article",
    contentEn: "## Content",
  };

  assert.equal(hasEnglishArticleContent(completeArticle), true);
  assert.equal(
    hasEnglishArticleContent({ ...completeArticle, slugEn: null }),
    false,
  );
  assert.equal(
    hasEnglishArticleContent({ ...completeArticle, titleEn: "  " }),
    false,
  );
  assert.equal(
    hasEnglishArticleContent({ ...completeArticle, contentEn: null }),
    false,
  );
});
