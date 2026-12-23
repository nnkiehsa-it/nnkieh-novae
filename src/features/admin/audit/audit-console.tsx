import { useAdminView } from "@/hooks/use-admin-view";
import { useI18n } from "@/i18n";
import { AUDIT_SECTIONS, sectionValues } from "@/lib/admin-sections";
import { SectionTabs } from "../shared/section-tabs";
import { ActivityFeed } from "./activity-feed";
import { AuditLog } from "./audit-log";

const VIEWS = sectionValues(AUDIT_SECTIONS);

/** What has happened: the actions administrators took, and what the platform itself recorded. */
export function AuditConsole() {
  const { t } = useI18n();
  const [view, setView] = useAdminView(VIEWS);
  return (
    <div className="grid gap-6">
      <SectionTabs
        label={t("admin.auditTitle")}
        onChange={setView}
        sections={[
          { detail: t("admin.summary.actions"), label: t(AUDIT_SECTIONS.actions), value: "actions" },
          { detail: t("admin.summary.activity"), label: t(AUDIT_SECTIONS.activity), value: "activity" },
        ]}
        value={view}
      >
        {view === "actions" ? <AuditLog /> : <ActivityFeed />}
      </SectionTabs>
    </div>
  );
}
