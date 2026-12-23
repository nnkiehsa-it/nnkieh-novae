import type { AnnouncementCursor } from "@shared/contracts/announcements.ts";
import { usePagedQuery } from "@/hooks/use-paged-query";
import { announcementKeys, listAnnouncements } from "@/services/announcements";

const SHOWN = 3;

/**
 * The newest few announcements. It reads the same first page the list does, so
 * opening the list afterwards costs nothing, but it does not count as having
 * opened it: only the list marks announcements read.
 */
export function useLatestAnnouncements() {
  const feed = usePagedQuery({
    queryKey: announcementKeys.list(),
    read: (cursor: AnnouncementCursor | null, signal) => listAnnouncements(cursor, signal),
    items: (page) => page.announcements,
  });
  return { error: feed.error, items: feed.items.slice(0, SHOWN), loading: feed.loading, reload: feed.reload };
}
