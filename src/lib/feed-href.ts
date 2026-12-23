export type FeedView = "issues" | "facilities" | "announcements";

/** The view an address asks for, or the first one that is switched on when it asks for none or for one that is off. */
export function resolveFeedView(requested: string | null, features: { facilitiesEnabled: boolean; issuesEnabled: boolean }): FeedView {
  if (requested === "announcements" || (requested === "facilities" && features.facilitiesEnabled)) return requested;
  return features.issuesEnabled ? "issues" : "announcements";
}

/** The feed showing one kind of record, optionally narrowed to a category. */
export function feedHref(view: FeedView, category?: string | null) {
  const params = new URLSearchParams({ view });
  if (category) params.set("category", category);
  return `/feed?${params.toString()}`;
}
