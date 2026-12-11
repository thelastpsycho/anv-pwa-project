/** "GOURMET SAVINGS DEAL" → "Gourmet Savings Deal". Leaves mixed-case text alone. */
export function niceTitle(s: string | undefined | null): string {
  if (!s) return "";
  if (s !== s.toUpperCase()) return s;
  const small = new Set(["a", "an", "and", "at", "de", "du", "for", "in", "of", "on", "or", "the", "to", "with"]);
  return s
    .toLowerCase()
    .split(/(\s+)/)
    .map((w, i) => (i > 0 && small.has(w) ? w : w.replace(/^(\p{L})/u, (c) => c.toUpperCase())))
    .join("");
}

/** Firestore fields that were saved either as one string or a list of strings. */
export function asList(v: unknown): string[] {
  if (Array.isArray(v)) return v.filter((x) => typeof x === "string" && x.trim()) as string[];
  if (typeof v === "string" && v.trim()) return [v];
  return [];
}
