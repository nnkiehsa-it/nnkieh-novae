import { useI18n } from "@/i18n";
import { findFacilityCategory, findIssueCategory, getDefaultFacilityCategoryId, useCategories } from "@/hooks/use-categories";
import { getDefaultIssueRouteFilter, getIssueFilterOptions } from "@/constants/categories";
import { useAnnouncementUnread } from "@/hooks/use-announcement-notice";
import { useFeedUrlState } from "@/hooks/use-feed-url-state";
import { resolveFeedView, type FeedView } from "@/lib/feed-href";
import { AnnouncementFeed } from "@/features/announcements/announcement-feed";
import { FacilityFeed } from "@/features/facilities/facility-feed";
import { CategoryChips } from "@/features/feed/feed-controls";
import { IssueFeed } from "@/features/issues/issue-feed";
import { useStepDirection } from "@/ui/pane";
import { Segmented, type SegmentedOption } from "@/ui/segmented";

// A feed's own filters never carry over into another feed or category.
const CLEARED_FILTERS = { bucket: null, q: null, sort: null, status: null };

/** Proposals, facility reports and announcements behind one view switch. */
export function FeedPage() {
  const { t } = useI18n();
  const categories = useCategories();
  const { params, updateParams } = useFeedUrlState();

  const unread = useAnnouncementUnread();

  const defaultView = resolveFeedView(null, categories);
  const view = resolveFeedView(params.get("view"), categories);
  const requestedCategory = params.get("category");
  const issueFilter = requestedCategory && (requestedCategory === "my-proposals" || findIssueCategory(requestedCategory))
    ? requestedCategory : getDefaultIssueRouteFilter();
  const facilityCategory = requestedCategory && findFacilityCategory(requestedCategory)
    ? requestedCategory : getDefaultFacilityCategoryId();

  const views: SegmentedOption<FeedView>[] = [
    ...(categories.issuesEnabled ? [{ label: t("ui.nav.issues"), value: "issues" as const }] : []),
    { badge: unread ? t("ui.announcement.noticeLabel") : undefined, label: t("ui.nav.announcements"), value: "announcements" },
    ...(categories.facilitiesEnabled ? [{ label: t("ui.nav.facilities"), value: "facilities" as const }] : []),
  ];

  const categoryOptions = view === "issues"
    ? [...getIssueFilterOptions(), { label: t("ui.issue.mine"), value: "my-proposals" }]
    : categories.activeFacilityCategories.map((category) => ({ label: category.label, value: category.id }));
  const category = view === "issues" ? issueFilter : view === "facilities" ? facilityCategory : "";
  const categoryControl = (
    <CategoryChips
      label={t("ui.access.selectCategory")}
      onChange={(next) => updateParams({ ...CLEARED_FILTERS, category: next })}
      options={categoryOptions}
      value={category}
    />
  );

  // The views and their categories sit side by side, so the list slides in
  // from the side the reader moved toward.
  const step = `${view}:${category}`;
  const pane = {
    direction: useStepDirection(step, [
      views.findIndex((option) => option.value === view),
      category ? categoryOptions.findIndex((option) => option.value === category) : 0,
    ]),
    step,
  };

  // On a phone the view switch is the page's title, centred in each feed's pinned top bar.
  const viewSwitch = views.length > 1 ? (
    <Segmented
      label={t("ui.nav.feed")}
      onChange={(next) => updateParams({ ...CLEARED_FILTERS, category: null, view: next === defaultView ? null : next })}
      options={views}
      value={view}
    />
  ) : null;

  return (
    <>
      {view === "issues" ? <IssueFeed categoryControl={categoryControl} filter={issueFilter} key={issueFilter} pane={pane} viewSwitch={viewSwitch} />
        : view === "facilities" ? <FacilityFeed categoryControl={categoryControl} pane={pane} viewSwitch={viewSwitch} />
          : <AnnouncementFeed pane={pane} viewSwitch={viewSwitch} />}
    </>
  );
}
