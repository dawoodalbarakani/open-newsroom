export type PublicSearchInput = { query?: string; category?: string; locale?: string };

export function normalizePublicSearch(input: PublicSearchInput) {
  const query = input.query?.trim() ?? "";
  const category = input.category?.trim() ?? "";
  const locale = input.locale?.trim() ?? "";
  if (query.length > 120) throw new Error("Search query must be 120 characters or fewer");
  if (category && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(category)) {
    throw new Error("Category must be a valid slug");
  }
  if (locale && locale !== "en" && locale !== "ar") throw new Error("Locale must be en or ar");
  return { query, category, locale: locale as "" | "en" | "ar" };
}

export function normalizeCategoryInput(input: { name?: string; slug?: string; description?: string }) {
  const name = input.name?.trim() ?? "";
  const slug = input.slug?.trim().toLowerCase() ?? "";
  const description = input.description?.trim() ?? "";
  if (!name || name.length > 80) throw new Error("Category name is required and must be at most 80 characters");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 100) {
    throw new Error("Category slug must contain lowercase letters, numbers and single hyphens");
  }
  if (description.length > 240) throw new Error("Category description must be at most 240 characters");
  return { name, slug, description };
}
