import { useAdminAccess } from "../shell/admin-access";
import { ActivityOverview } from "./activity-overview";
import { SectionDirectory } from "./section-directory";

/** The landing page of administration: how the platform is doing, or where to go for a reader who may not see that. */
export function AdminOverview() {
  const access = useAdminAccess();
  return access.overview ? <ActivityOverview access={access} /> : <SectionDirectory access={access} />;
}
