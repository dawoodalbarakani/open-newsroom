export function normalizeCategoryIds(value: unknown): string[] {
  if (!Array.isArray(value) || value.length > 50 || value.some((id) => typeof id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))) {
    throw new Error("Category IDs must be an array of at most 50 UUIDs");
  }
  const ids = value as string[];
  if (new Set(ids).size !== ids.length) throw new Error("Category IDs must not contain duplicates");
  return ids;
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
