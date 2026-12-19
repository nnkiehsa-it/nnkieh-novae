import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AnnouncementComposer } from "@/features/announcements/announcement-composer";
import { FeatureRouteGuard } from "@/features/content/feature-guard";
import { render } from "./support/render";

const context = vi.hoisted(() => ({
  navigate: vi.fn(),
  categories: { loaded: true, issuesEnabled: true, facilitiesEnabled: true },
  canManage: false,
}));

vi.mock("@/hooks/use-app-location", () => ({ useAppNavigate: () => context.navigate }));
vi.mock("@/hooks/use-categories", () => ({ useCategories: () => context.categories }));
vi.mock("@/i18n", () => ({ useI18n: () => ({ t: (key: string) => key }) }));
vi.mock("@/hooks/use-entry-composer", () => ({
  useAnnouncementComposer: () => ({
    canManage: context.canManage,
    content: "",
    contentWithinLimit: true,
    images: { uploading: false },
    saving: false,
    title: "",
  }),
}));
vi.mock("@/features/content/composer", () => ({ Composer: () => createElement("form", { id: "composer" }) }));

const ANNOUNCEMENTS = "/feed?view=announcements";

let view: ReturnType<typeof render> | undefined;
afterEach(() => {
  view?.unmount();
  view = undefined;
  context.navigate.mockReset();
});

function guard(feature: "issues" | "facilities") {
  return render(createElement(FeatureRouteGuard, { feature }, createElement("p", { id: "page" })));
}

describe("FeatureRouteGuard", () => {
  it("sends readers away from a feature the school switched off", () => {
    context.categories = { loaded: true, issuesEnabled: false, facilitiesEnabled: true };
    view = guard("issues");
    expect(view.container.querySelector("#page")).toBeNull();
    expect(context.navigate).toHaveBeenCalledWith(ANNOUNCEMENTS, { replace: true });
  });

  it("keeps the page while categories are still loading", () => {
    context.categories = { loaded: false, issuesEnabled: false, facilitiesEnabled: false };
    view = guard("facilities");
    expect(view.container.querySelector("#page")).not.toBeNull();
    expect(context.navigate).not.toHaveBeenCalled();
  });

  it("checks the feature it guards, not another one", () => {
    context.categories = { loaded: true, issuesEnabled: false, facilitiesEnabled: true };
    view = guard("facilities");
    expect(view.container.querySelector("#page")).not.toBeNull();
    expect(context.navigate).not.toHaveBeenCalled();
  });
});

describe("AnnouncementComposer", () => {
  it("sends someone who cannot manage announcements back to the feed", () => {
    context.canManage = false;
    view = render(createElement(AnnouncementComposer));
    expect(view.container.querySelector("#composer")).toBeNull();
    expect(context.navigate).toHaveBeenCalledWith(ANNOUNCEMENTS, { replace: true });
  });

  it("opens the composer for an announcement manager", () => {
    context.canManage = true;
    view = render(createElement(AnnouncementComposer));
    expect(view.container.querySelector("#composer")).not.toBeNull();
    expect(context.navigate).not.toHaveBeenCalled();
  });
});
