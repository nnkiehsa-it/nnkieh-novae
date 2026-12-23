import type { AdminUser } from "@/hooks/use-admin-console";
import type { Translate } from "../shared/translate";

export function isPlatformAdmin(user: AdminUser) {
  return user.roles.includes("platform-admin");
}

/** Platform admins cannot be restricted, so a rule that matches one has no effect. */
export function isRestricted(user: AdminUser) {
  return !isPlatformAdmin(user) && Boolean(user.accessRule);
}

/** What this person looks after, in a few words; empty when nothing. */
export function responsibilityLabel(user: AdminUser, t: Translate) {
  const labels: string[] = [];
  if (isPlatformAdmin(user)) labels.push(t("ui.adminConsole.platformAdmin"));
  if (user.roles.includes("announcement-manager")) labels.push(t("ui.adminConsole.announcementScope"));
  if (user.managedIssueCategoryIds.length > 0) labels.push(t("ui.adminConsole.issueScope", { count: user.managedIssueCategoryIds.length }));
  if (user.managedFacilityCategoryIds.length > 0) labels.push(t("ui.adminConsole.facilityScope", { count: user.managedFacilityCategoryIds.length }));
  return labels.join(" · ");
}
