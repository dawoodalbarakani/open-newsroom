export type ArticleEditorValues = {
  title: string;
  slug: string;
  summary: string;
  body: string;
  locale: "en" | "ar";
};

export function isArticleDirty(current: ArticleEditorValues, saved: ArticleEditorValues): boolean {
  return current.title !== saved.title
    || current.slug !== saved.slug
    || current.summary !== saved.summary
    || current.body !== saved.body
    || current.locale !== saved.locale;
}

export function articleUpdatePayload(values: ArticleEditorValues): ArticleEditorValues {
  return {
    title: values.title.trim(),
    slug: values.slug.trim(),
    summary: values.summary.trim(),
    body: values.body,
    locale: values.locale,
  };
}
