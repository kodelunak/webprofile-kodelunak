export type EnglishArticleFields = {
  slugEn: string | null;
  titleEn: string | null;
  contentEn: string | null;
};

export function hasEnglishArticleContent(
  article: EnglishArticleFields,
): article is EnglishArticleFields & {
  slugEn: string;
  titleEn: string;
  contentEn: string;
} {
  return Boolean(
    article.slugEn?.trim() &&
      article.titleEn?.trim() &&
      article.contentEn?.trim(),
  );
}
