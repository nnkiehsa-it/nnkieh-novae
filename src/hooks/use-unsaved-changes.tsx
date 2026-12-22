import * as React from "react";
import { useBlocker } from "react-router";

import { useI18n } from "@/i18n";
import { ConfirmDialog } from "@/ui/confirm-dialog";
import { setUnsavedChanges, useUnsavedSummary } from "@/hooks/unsaved-changes-store";

/** Declares what this screen would lose, for as long as it is on screen. */
export function useUnsavedChanges(count: number, discard: () => void, group?: string, busy = false) {
  const [owner] = React.useState(() => Symbol("draft"));
  const discardRef = React.useRef(discard);
  React.useEffect(() => {
    discardRef.current = discard;
  });

  React.useEffect(() => {
    setUnsavedChanges({ count, busy, discard: () => discardRef.current() }, owner, group);
    return () => setUnsavedChanges(null, owner);
  }, [busy, count, group, owner]);

  React.useEffect(() => {
    if (count === 0 && !busy) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [busy, count]);
}

/**
 * Asks before leaving a screen throws away an unsaved draft: a link, the
 * browser's Back button and in-app navigation alike. A redirect replaces the
 * address (signing out, losing a permission) and is never held back.
 */
export function UnsavedChangesGuard() {
  const { t } = useI18n();
  const unsaved = useUnsavedSummary();
  const holding = unsaved.count > 0 || Boolean(unsaved.busy);
  const blocker = useBlocker(({ currentLocation, historyAction, nextLocation }) =>
    holding && historyAction !== "REPLACE" && currentLocation.pathname !== nextLocation.pathname);

  // A save that finishes while the question is open leaves nothing to ask.
  React.useEffect(() => {
    if (blocker.state === "blocked" && !holding) blocker.proceed();
  }, [blocker, holding]);

  return (
    <ConfirmDialog
      cancelLabel={t("admin.leaveStay")}
      confirmLabel={t("admin.leaveDiscard")}
      description={unsaved.busy ? t("admin.savingBeforeLeaving") : t("admin.leaveMessage", { count: unsaved.count })}
      onConfirm={() => {
        unsaved.discard();
        blocker.proceed?.();
      }}
      onOpenChange={(open) => { if (!open) blocker.reset?.(); }}
      open={blocker.state === "blocked"}
      status={unsaved.busy ? "loading" : "idle"}
      title={t("admin.leaveTitle")}
      tone="danger"
    />
  );
}
