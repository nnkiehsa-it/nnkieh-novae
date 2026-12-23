import { AppLink } from "@/ui/app-link";
import type { Icon } from "@phosphor-icons/react";
import { CaretRight, ClockCounterClockwise, FolderOpen, Gauge, HardDrives, SlidersHorizontal, UsersThree } from "@phosphor-icons/react/ssr";
import { useI18n } from "@/i18n";
import { allowedAdminRoutes, type AdminAccess } from "@/lib/admin-routes";
import { Panel } from "@/ui/panel";

const SECTIONS: Record<string, { icon: Icon; summaryKey: string }> = {
  "/admin/audit": { icon: ClockCounterClockwise, summaryKey: "admin.summary.audit" },
  "/admin/content": { icon: FolderOpen, summaryKey: "admin.summary.content" },
  "/admin/people": { icon: UsersThree, summaryKey: "admin.summary.people" },
  "/admin/platform": { icon: SlidersHorizontal, summaryKey: "admin.summary.platform" },
  "/admin/policies": { icon: Gauge, summaryKey: "admin.summary.policies" },
  "/admin/system": { icon: HardDrives, summaryKey: "admin.summary.system" },
};

/** Every section this reader may enter, with a sentence on what each one is for. */
export function SectionDirectory({ access }: { access: AdminAccess }) {
  const { t } = useI18n();
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {allowedAdminRoutes(access).map((route) => {
        const { icon: SectionIcon, summaryKey } = SECTIONS[route.href];
        return (
          <Panel asChild interactive key={route.href}>
            <AppLink className="flex items-start gap-4" href={route.href}>
              <SectionIcon aria-hidden className="mt-0.5 size-6 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block text-base font-medium">{t(route.labelKey)}</span>
                <span className="mt-1 block text-sm leading-relaxed text-ink-muted">{t(summaryKey)}</span>
              </span>
              <CaretRight aria-hidden className="mt-1 size-4 shrink-0 text-ink-faint" weight="bold" />
            </AppLink>
          </Panel>
        );
      })}
    </div>
  );
}
