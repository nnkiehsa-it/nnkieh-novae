import * as React from "react";
import { createPortal } from "react-dom";
import { DotsThree, ShareNetwork, Trash } from "@phosphor-icons/react/ssr";
import type { Icon } from "@phosphor-icons/react";
import { toast } from "sonner";
import { useI18n } from "@/i18n";
import { shareCurrentPage } from "@/lib/share";
import { cn } from "@/lib/utils";
import { Button, type ActionStatus } from "@/ui/button";
import { ConfirmDialog } from "@/ui/confirm-dialog";
import { Skeleton } from "@/ui/feedback";
import { Menu, type MenuItem } from "@/ui/menu";
import { ErrorState } from "@/ui/page";
import { Tooltip } from "@/ui/popover";
import { useRecordActionsSlot } from "./record-frame";

export interface RecordAction {
  icon: Icon;
  label: string;
  onSelect: () => void;
}

/**
 * Share, and behind the menu whatever else this reader may do, ending in
 * deletion. They sit in the sheet's own top row, beside its close button.
 */
export function RecordActions({ items = [], remove, shareTitle }: {
  items?: RecordAction[];
  remove?: { description: string; label: string; onConfirm: () => void; status: ActionStatus; title: string };
  shareTitle: string;
}) {
  const { t } = useI18n();
  const slot = useRecordActionsSlot();
  const [confirming, setConfirming] = React.useState(false);
  const share = () =>
    void shareCurrentPage(shareTitle)
      .then((result) => { if (result === "copied") toast.success(t("ui.common.linkCopied")); })
      .catch(() => toast.error(t("ui.common.shareFailed")));
  const menuItems: MenuItem[] = [
    ...items.map(({ icon, label, onSelect }) => ({ icon, key: label, label, onSelect })),
    ...(remove ? [{ icon: Trash, key: "remove", label: remove.label, onSelect: () => setConfirming(true), tone: "danger" as const }] : []),
  ];
  if (!slot) return null;
  return createPortal(
    <div className="flex shrink-0 items-center gap-1">
      <Tooltip label={t("common.share")}>
        <Button aria-label={t("common.share")} onClick={share} size="icon-sm" variant="ghost"><ShareNetwork /></Button>
      </Tooltip>
      {menuItems.length ? (
        <Menu
          items={menuItems}
          title={t("ui.common.moreActions")}
          trigger={<Button aria-label={t("ui.common.moreActions")} size="icon-sm" variant="ghost"><DotsThree weight="bold" /></Button>}
        />
      ) : null}
      {remove ? (
        <ConfirmDialog
          confirmLabel={t("ui.common.confirmDelete")}
          description={remove.description}
          onConfirm={remove.onConfirm}
          onOpenChange={setConfirming}
          open={confirming}
          status={remove.status}
          title={remove.title}
          tone="danger"
        />
      ) : null}
    </div>,
    slot,
  );
}

/**
 * A record: what it says, then what the reader can do about it, then the
 * discussion. With room to spare the middle part moves beside the other two,
 * so it is in reach without scrolling past the content first.
 */
export function RecordLayout({ aside, children, discussion }: {
  aside?: React.ReactNode;
  children: React.ReactNode;
  discussion?: React.ReactNode;
}) {
  return (
    <article className={cn("grid gap-6", aside && "lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr] lg:gap-x-8")}>
      <div className="grid min-w-0 content-start gap-6">{children}</div>
      {aside ? <aside className="grid min-w-0 content-start gap-4 lg:sticky lg:top-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">{aside}</aside> : null}
      {discussion ? <div className="min-w-0">{discussion}</div> : null}
    </article>
  );
}

/** The head of a record: its title, and the line under it opening with its state. */
export function RecordHeader({ meta, title }: { meta?: React.ReactNode; title: React.ReactNode }) {
  return (
    <header className="grid gap-3">
      <h1 data-selectable className="text-balance text-2xl font-semibold leading-tight tracking-tight md:text-[1.75rem]">{title}</h1>
      {meta ? <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-ink-muted">{meta}</div> : null}
    </header>
  );
}

/** A record's shape while it loads. */
export function RecordSkeleton() {
  const { t } = useI18n();
  return (
    <div aria-busy="true" aria-label={t("common.loading")} className="grid gap-6" role="status">
      <Skeleton className="h-8 w-3/4" />
      <Skeleton className="h-4 w-40" />
      <div className="grid gap-3"><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-11/12" /><Skeleton className="h-4 w-2/3" /></div>
    </div>
  );
}

/** A record that could not be shown; the sheet around it is still the way back. */
export function RecordError({ message, onRetry }: { message: string; onRetry: () => void }) {
  const { t } = useI18n();
  return <ErrorState message={message} onRetry={onRetry} retryLabel={t("ui.common.reload")} title={t("ui.common.loadFailed")} />;
}
