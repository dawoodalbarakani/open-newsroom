export function normalizeCategoryIds(value: unknown): string[] {
  if (!Array.isArray(value) || value.length > 50 || value.some((id) => typeof id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))) {
    throw new Error("Category IDs must be an array of at most 50 UUIDs");
  }
  const ids = value as string[];
  if (new Set(ids).size !== ids.length) throw new Error("Category IDs must not contain duplicates");
  return ids;
}
