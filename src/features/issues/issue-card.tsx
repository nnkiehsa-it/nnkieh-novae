import { HandHeart } from "@phosphor-icons/react/ssr";
import { useI18n } from "@/i18n";
import type { IssueSummary, UserPublicProfile } from "@/types";
import { getIssueCategoryLabel } from "@/constants/categories";
import { formatDateOnly, formatRelativeTime } from "@/lib/format";
import { getDerivedIssueStatus, getSupportProgressPercent } from "@/lib/issue-status";
import { Author } from "@/features/content/person";
import { ReactionButton, ReactionTotal } from "@/features/content/reaction";
import { StatusChip } from "@/features/content/status";
import { CardProgress, RecordCard } from "@/features/feed/record-card";
import { AnimatedNumber } from "@/ui/animated-number";

export function IssueCard({ burst, filter, issue, onSupport, profile, showCategory, supporting }: {
  burst: number;
  filter: string;
  issue: IssueSummary;
  onSupport: () => void;
  profile?: UserPublicProfile;
  /** Lists that mix categories name each card's own. */
  showCategory: boolean;
  supporting: boolean;
}) {
  const { t } = useI18n();
  const status = getDerivedIssueStatus(issue);
  // Nobody can support a proposal before it has been let through.
  const supportShown = issue.supportEnabled && status !== "under-review";
  const goal = supportShown ? issue.supportGoal : null;
  const canSupport = supportShown && !issue.isOwnIssue && (status === "pending" || status === "processing");
  const authorShown = issue.canViewAuthor && issue.authorUid;
  return (
    <RecordCard
      chip={<StatusChip domain="issue" status={status} />}
      footer={canSupport ? (
        <ReactionButton
          active={issue.currentUserSupported === true}
          burst={burst}
          busy={supporting}
          // The progress above already counts towards a goal.
          count={goal ? undefined : issue.supportCount}
          icon={HandHeart}
          label={t(issue.currentUserSupported ? "ui.issue.cancelSupport" : "ui.issue.support")}
          onClick={onSupport}
        />
      ) : supportShown && !goal ? (
        <ReactionTotal count={issue.supportCount} icon={HandHeart} label={t("ui.issue.support")} />
      ) : null}
      href={`/issues/${encodeURIComponent(filter)}/${issue.id}`}
      label={issue.title}
      meta={
        <>
          {authorShown ? <Author profile={profile} /> : null}
          {authorShown ? <span aria-hidden>·</span> : null}
          <span>{formatRelativeTime(issue.reviewApprovedAt ?? issue.createdAt)}</span>
          {showCategory ? <><span aria-hidden>·</span><span>{getIssueCategoryLabel(issue.category)}</span></> : null}
        </>
      }
      title={issue.title}
    >
      {goal ? (
        <CardProgress value={getSupportProgressPercent(issue.supportCount, goal)}>
          <div className="flex items-center justify-between gap-2 text-sm text-ink-muted">
            {issue.supportDeadlineAt ? (
              <span className="min-w-0 truncate">{t("ui.issue.supportEndsOn", { date: formatDateOnly(issue.supportDeadlineAt) })}</span>
            ) : <span>{t("ui.issue.supportProgress")}</span>}
            <span className="font-semibold tabular-nums text-ink"><AnimatedNumber value={issue.supportCount} /> / {goal}</span>
          </div>
        </CardProgress>
      ) : null}
    </RecordCard>
  );
}
