import { useAdminView } from "@/hooks/use-admin-view";
import { useI18n } from "@/i18n";
import { PEOPLE_SECTIONS, sectionValues } from "@/lib/admin-sections";
import { SectionTabs } from "../shared/section-tabs";
import { VisitedPanel } from "../shared/visited-panel";
import { AccessManagement } from "./access-management";
import { AccountAccessRules } from "./account-access-rules";
import { UserManagement } from "./user-management";

const VIEWS = sectionValues(PEOPLE_SECTIONS);

/**
 * Accounts and category responsibility are two readings of one relationship,
 * so they share a screen: by person, by the area being managed, or by the
 * rules that restrict access. Visited views stay mounted so their drafts survive.
 */
export function PeopleConsole() {
  const { t } = useI18n();
  const [view, setView] = useAdminView(VIEWS);
  return (
    <div className="grid gap-6">
      <SectionTabs
        label={t("admin.peopleTitle")}
        onChange={setView}
        sections={[
          { detail: t("admin.summary.accounts"), label: t(PEOPLE_SECTIONS.accounts), value: "accounts" },
          { detail: t("admin.summary.scopes"), label: t(PEOPLE_SECTIONS.scopes), value: "scopes" },
          { detail: t("admin.summary.restrictions"), label: t(PEOPLE_SECTIONS.restrictions), value: "restrictions" },
        ]}
        value={view}
      >
        <VisitedPanel active={view === "accounts"}><UserManagement /></VisitedPanel>
        <VisitedPanel active={view === "scopes"}><AccessManagement /></VisitedPanel>
        <VisitedPanel active={view === "restrictions"}><AccountAccessRules /></VisitedPanel>
      </SectionTabs>
    </div>
  );
}
