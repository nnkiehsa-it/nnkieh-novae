import { CaretRight } from "@phosphor-icons/react/ssr";
import { useI18n } from "@/i18n";
import { useAnnouncementUnread } from "@/hooks/use-announcement-notice";
import { useLatestAnnouncements } from "@/hooks/use-latest-announcements";
import { feedHref } from "@/lib/feed-href";
import { formatRelativeTime } from "@/lib/format";
import { AppLink } from "@/ui/app-link";
import { Button } from "@/ui/button";
import { Skeleton } from "@/ui/feedback";
import { ListGroup, ListRow } from "@/ui/list";
import { Panel, SectionTitle } from "@/ui/panel";

/** The newest announcements, with a dot while one of them has not been seen in the list. */
export function LatestAnnouncements() {
  const { t } = useI18n();
  const { error, items, loading, reload } = useLatestAnnouncements();
  const unread = useAnnouncementUnread();
  return (
    <div className="grid min-w-0 gap-3">
      <SectionTitle
        action={
          <AppLink
            className="inline-flex items-center gap-1 rounded-chip px-1.5 py-1 text-[0.8125rem] text-ink-muted outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            href={feedHref("announcements")}
          >
            {t("ui.home.allAnnouncements")}<CaretRight aria-hidden className="size-3" weight="bold" />
          </AppLink>
        }
      >
        <span className="inline-flex items-center gap-1.5">
          {t("ui.home.latestAnnouncements")}
          {unread ? <span aria-label={t("ui.announcement.noticeLabel")} className="size-2 rounded-full bg-danger" role="img" /> : null}
        </span>
      </SectionTitle>
      {loading && !items.length ? (
        <Panel aria-busy="true" className="grid gap-4" role="status" aria-label={t("common.loading")}>
          <Skeleton className="h-5 w-4/5" /><Skeleton className="h-5 w-3/5" /><Skeleton className="h-5 w-2/3" />
        </Panel>
      ) : items.length ? (
        <ListGroup label={t("ui.home.latestAnnouncements")}>
          {items.map((announcement) => (
            <ListRow
              href={`/announcements/${announcement.id}`}
              key={announcement.id}
              label={announcement.title}
              value={formatRelativeTime(announcement.publishedAt)}
            />
          ))}
        </ListGroup>
      ) : (
        <Panel className="flex items-center justify-between gap-3">
          <p className="text-sm text-ink-muted" role={error ? "alert" : undefined}>{error || t("ui.announcement.emptyTitle")}</p>
          {error ? <Button onClick={reload} size="sm">{t("common.retry")}</Button> : null}
        </Panel>
      )}
    </div>
  );
}
