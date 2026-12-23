export interface AdminAccess {
  admin: boolean;
  categories: boolean;
  members: boolean;
  overview: boolean;
}

type AdminArea = "content" | "people" | "platform" | "system";

interface AdminRoute {
  allowed: (access: AdminAccess) => boolean;
  /** Where it is found in the navigation. Screens of one area sit side by side. */
  area: AdminArea;
  href: string;
  labelKey: string;
}

/**
 * The administration screens, one responsibility each.
 *
 * Each row is a route rather than a tab because each one is saved on its own:
 * retention and upload limits share a single stored value and so share a
 * screen, while runtime policies are written by a different action under a
 * different permission and so cannot. Splitting them is what lets a screen have
 * exactly one Save.
 *
 * This table holds no JSX so permission-aware navigation can read it without a
 * hook reaching into a component.
 */
export const ADMIN_ROUTES: readonly AdminRoute[] = [
  {
    allowed: (access) => access.categories,
    area: "content",
    href: "/admin/content",
    labelKey: "admin.contentTitle",
  },
  {
    allowed: (access) => access.members,
    area: "people",
    href: "/admin/people",
    labelKey: "admin.peopleTitle",
  },
  {
    allowed: (access) => access.members,
    area: "people",
    href: "/admin/audit",
    labelKey: "admin.auditTitle",
  },
  {
    allowed: (access) => access.categories,
    area: "platform",
    href: "/admin/platform",
    labelKey: "admin.platformTitle",
  },
  {
    allowed: (access) => access.admin,
    area: "platform",
    href: "/admin/policies",
    labelKey: "admin.policiesTitle",
  },
  {
    allowed: (access) => access.admin,
    area: "system",
    href: "/admin/system",
    labelKey: "admin.systemTitle",
  },
];

const AREA_LABEL_KEYS: Record<AdminArea, string> = {
  content: "admin.contentTitle",
  people: "admin.peopleTitle",
  platform: "admin.platformTitle",
  system: "admin.systemTitle",
};

export function allowedAdminRoutes(access: AdminAccess) {
  return ADMIN_ROUTES.filter((route) => route.allowed(access));
}

/** The areas this reader may enter, each opening on the first screen they may see in it. */
export function allowedAdminAreas(access: AdminAccess) {
  const areas = new Map<AdminArea, string>();
  for (const { area, href } of allowedAdminRoutes(access)) if (!areas.has(area)) areas.set(area, href);
  return [...areas].map(([area, href]) => ({ area, href, labelKey: AREA_LABEL_KEYS[area] }));
}

/** The area a screen belongs to; the overview belongs to none. */
export function adminAreaOf(pathname: string) {
  return ADMIN_ROUTES.find((route) => route.href === pathname)?.area ?? null;
}

/** The screens this reader may see in the same area as `pathname`, itself included. */
export function adminRouteFamily(pathname: string, access: AdminAccess) {
  const area = adminAreaOf(pathname);
  return allowedAdminRoutes(access).filter((route) => route.area === area);
}

/** Whether this reader has any business in the administration area at all. */
export function canEnterAdministration(access: AdminAccess) {
  return access.overview || allowedAdminRoutes(access).length > 0;
}
