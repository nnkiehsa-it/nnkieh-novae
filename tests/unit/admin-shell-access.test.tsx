import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ADMIN_ROUTES, adminRouteFamily, allowedAdminAreas, allowedAdminRoutes, canEnterAdministration, type AdminAccess } from "@/lib/admin-routes";
import { linkedSections } from "@/lib/admin-sections";
import { AdminShell } from "@/features/admin/shell/admin-shell";
import { render } from "./support/render";

const context = vi.hoisted(() => ({
  navigate: vi.fn(),
  pathname: "/admin",
  session: { isAdmin: false, permissions: [] as string[] },
}));

vi.mock("@/hooks/use-session", () => ({
  useSession: () => ({
    isAdmin: context.session.isAdmin,
    can: (permission: string) => context.session.permissions.includes(permission),
  }),
}));
vi.mock("@/hooks/use-app-location", () => ({
  useAppLocation: () => ({ pathname: context.pathname, search: new URLSearchParams() }),
  useAppNavigate: () => context.navigate,
}));
vi.mock("@/i18n", () => ({ useI18n: () => ({ t: (key: string) => key }) }));
// The frame's chrome is out of scope here; only the gate around the section is.
vi.mock("@/features/admin/shell/admin-nav", () => ({ AdminNav: () => null }));
vi.mock("@/features/admin/shell/apply-progress", () => ({ ApplyProgress: () => null }));
vi.mock("@/hooks/use-unsaved-changes", () => ({ UnsavedChangesGuard: () => null }));
vi.mock("@/ui/page", () => ({ PageHeader: () => null }));
vi.mock("@/ui/pane", () => ({
  Pane: ({ children }: { children: unknown }) => createElement("section", null, children as never),
  useStepDirection: () => 0,
}));

const NONE: AdminAccess = { admin: false, categories: false, members: false, overview: false };

function show(pathname: string, session: { isAdmin?: boolean; permissions?: string[] }) {
  context.pathname = pathname;
  context.session = { isAdmin: session.isAdmin ?? false, permissions: session.permissions ?? [] };
  return render(createElement(AdminShell, null, createElement("p", { id: "section" }, "secret")));
}

let view: ReturnType<typeof render> | undefined;
afterEach(() => {
  view?.unmount();
  view = undefined;
  context.navigate.mockReset();
});

describe("admin route table", () => {
  it("keeps every section behind exactly the permission it needs", () => {
    const gate = Object.fromEntries(ADMIN_ROUTES.map((route) => [
      route.href,
      (Object.keys(NONE) as (keyof AdminAccess)[]).filter((key) => route.allowed({ ...NONE, [key]: true })),
    ]));
    expect(gate).toEqual({
      "/admin/audit": ["members"],
      "/admin/content": ["categories"],
      "/admin/people": ["members"],
      "/admin/platform": ["categories"],
      "/admin/policies": ["admin"],
      "/admin/system": ["admin"],
    });
  });

  it("shows six screens as four areas, each opening on the first screen the reader may see", () => {
    const all: AdminAccess = { admin: true, categories: true, members: true, overview: true };
    expect(allowedAdminAreas(all).map((area) => area.href)).toEqual(["/admin/content", "/admin/people", "/admin/platform", "/admin/system"]);
    expect(allowedAdminAreas({ ...NONE, admin: true }).map((area) => area.href)).toEqual(["/admin/policies", "/admin/system"]);
    expect(adminRouteFamily("/admin/audit", all).map((route) => route.href)).toEqual(["/admin/people", "/admin/audit"]);
    expect(adminRouteFamily("/admin/platform", { ...NONE, categories: true }).map((route) => route.href)).toEqual(["/admin/platform"]);
    expect(adminRouteFamily("/admin", all)).toEqual([]);
  });

  it("lists another screen's sections by the address each one opens at", () => {
    expect(linkedSections("/admin/audit").map((section) => section.href)).toEqual(["/admin/audit", "/admin/audit?view=activity"]);
  });

  it("lets no one in without some administrative access", () => {
    expect(canEnterAdministration(NONE)).toBe(false);
    expect(allowedAdminRoutes(NONE)).toEqual([]);
    expect(canEnterAdministration({ ...NONE, overview: true })).toBe(true);
    expect(canEnterAdministration({ ...NONE, members: true })).toBe(true);
  });
});

describe("AdminShell", () => {
  it("sends an ordinary member home without showing any section", () => {
    view = show("/admin/people", {});
    expect(view.container.querySelector("#section")).toBeNull();
    expect(context.navigate).toHaveBeenCalledWith("/home", { replace: true });
  });

  it("sends a member manager away from system settings back to the overview", () => {
    view = show("/admin/system", { permissions: ["role.manage"] });
    expect(view.container.querySelector("#section")).toBeNull();
    expect(context.navigate).toHaveBeenCalledWith("/admin", { replace: true });
    expect(context.navigate).not.toHaveBeenCalledWith("/home", expect.anything());
  });

  it("shows a member manager the people section", () => {
    view = show("/admin/people", { permissions: ["role.manage"] });
    expect(view.container.querySelector("#section")?.textContent).toBe("secret");
    expect(context.navigate).not.toHaveBeenCalled();
  });

  it("shows an administrator the policies section", () => {
    view = show("/admin/policies", { isAdmin: true });
    expect(view.container.querySelector("#section")).not.toBeNull();
    expect(context.navigate).not.toHaveBeenCalled();
  });

  it("lets a dashboard viewer see only the overview", () => {
    view = show("/admin", { permissions: ["dashboard.view"] });
    expect(view.container.querySelector("#section")).not.toBeNull();
    view.unmount();
    view = show("/admin/content", { permissions: ["dashboard.view"] });
    expect(view.container.querySelector("#section")).toBeNull();
    expect(context.navigate).toHaveBeenCalledWith("/admin", { replace: true });
  });
});
