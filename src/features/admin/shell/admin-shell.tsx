import type * as React from "react";
import { useAppLocation } from "@/hooks/use-app-location";
import { usePermissionRedirect } from "@/hooks/use-permission-redirect";
import { UnsavedChangesGuard } from "@/hooks/use-unsaved-changes";
import { useI18n } from "@/i18n";
import { ADMIN_ROUTES, adminAreaOf, allowedAdminAreas, canEnterAdministration } from "@/lib/admin-routes";
import { PageHeader } from "@/ui/page";
import { Pane, useStepDirection } from "@/ui/pane";
import { useAdminAccess } from "./admin-access";
import { AdminNav } from "./admin-nav";
import { ApplyProgress } from "./apply-progress";

/**
 * The frame every administration screen wears: where this area sits in the
 * app, the sections the reader may enter, and the things that outlive a
 * single screen (background work queued by a save, and the guard that stops
 * a link from throwing away an unsaved draft).
 */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const { pathname } = useAppLocation();
  const access = useAdminAccess();
  const entered = canEnterAdministration(access);
  const route = ADMIN_ROUTES.find((candidate) => candidate.href === pathname);
  const permitted = entered && (!route || route.allowed(access));

  // The areas sit side by side in the nav's order, overview first. Moving
  // between the screens of one area is left to their own section list.
  const area = adminAreaOf(pathname);
  const step = area ?? "overview";
  const direction = useStepDirection(step, [null, ...allowedAdminAreas(access).map((entry) => entry.area)].indexOf(area));

  usePermissionRedirect(entered);
  usePermissionRedirect(!entered || !route || route.allowed(access), "/admin");

  return (
    <div className="mx-auto grid w-full max-w-5xl grid-cols-[minmax(0,1fr)] gap-6 pb-8">
      <PageHeader back={{ href: "/settings", label: t("ui.common.back") }} title={t("admin.title")} />
      <AdminNav access={access} />
      {/* An area the reader switches to slides in from its side of the
          nav, while the frame and its navigation stay where they are. */}
      {permitted ? (
        <Pane className="grid min-w-0 gap-6" direction={direction} key={step} step={step}>
          {children}
        </Pane>
      ) : null}
      <ApplyProgress />
      <UnsavedChangesGuard />
    </div>
  );
}
