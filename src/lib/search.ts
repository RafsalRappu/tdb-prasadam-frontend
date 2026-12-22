/** Case-insensitive "contains" match that ignores surrounding whitespace. */
export function matchesQuery(text: string, query: string): boolean {
  const q = query.trim().toLowerCase()
  return q === '' || text.toLowerCase().includes(q)
}
