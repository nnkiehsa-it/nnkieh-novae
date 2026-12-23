import { act, createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { IssueDetail } from "@/features/issues/issue-detail";
import { render } from "./support/render";

const context = vi.hoisted(() => ({
  detail: {} as Record<string, unknown>,
  actions: [] as { label: string }[],
  remove: undefined as unknown,
}));

vi.mock("@/hooks/use-issue-detail", () => ({ useIssueDetail: () => context.detail }));
vi.mock("@/i18n", () => ({ useI18n: () => ({ t: (key: string) => key }) }));
vi.mock("@/constants/categories", () => ({ getIssueCategoryLabel: () => "category" }));
vi.mock("@/lib/format", () => ({ formatDate: () => "date" }));
vi.mock("@/lib/issue-notice", () => ({ getIssueNotice: () => null }));
vi.mock("@/features/content/discussion", () => ({ Discussion: () => null }));
vi.mock("@/features/content/markdown", () => ({ Markdown: () => null }));
vi.mock("@/features/content/resolution-notice", () => ({ ResolutionNotice: () => null }));
vi.mock("@/features/content/status", () => ({ StatusChip: () => null, statusLabelKey: () => "status" }));
vi.mock("@/features/issues/issue-panels", () => ({ SupportPanel: () => null, Timeline: () => null }));
vi.mock("@/features/content/person", () => ({ Author: () => createElement("span", { id: "author" }, "author") }));
vi.mock("@/features/issues/moderation-sheet", () => ({ ModerationSheet: () => createElement("div", { id: "moderation" }) }));
vi.mock("@/ui/switch", () => ({
  Switch: ({ checked, onCheckedChange }: { checked: boolean; onCheckedChange: (value: boolean) => void }) =>
    createElement("button", { id: "author-switch", onClick: () => onCheckedChange(!checked) }),
}));
vi.mock("@/features/content/record-view", () => ({
  RecordSkeleton: () => null,
  RecordError: () => createElement("p", { id: "error" }),
  RecordActions: ({ items, remove }: { items: { label: string }[]; remove?: unknown }) => {
    context.actions = items;
    context.remove = remove;
    return null;
  },
  RecordHeader: ({ meta, title }: { meta: unknown; title: string }) =>
    createElement("header", null, createElement("h1", null, title), meta as never),
  RecordLayout: ({ children }: { children: unknown }) => createElement("article", null, children as never),
}));

function show(options: { canManageIssue?: boolean; canDeleteIssue?: boolean; canViewAuthor?: boolean }) {
  context.detail = {
    canManageIssue: options.canManageIssue ?? false,
    commentsAvailable: false,
    issue: {
      id: "issue-1",
      title: "Longer library hours",
      category: "facilities",
      status: "open",
      createdAt: "2026-12-01T00:00:00.000Z",
      canDeleteIssue: options.canDeleteIssue ?? false,
      canViewAuthor: options.canViewAuthor ?? false,
      supportEnabled: false,
    },
    profile: { displayName: "Student" },
    status: "open",
    timeline: [],
  };
  return render(createElement(IssueDetail));
}

let view: ReturnType<typeof render> | undefined;
afterEach(() => {
  view?.unmount();
  view = undefined;
  context.actions = [];
  context.remove = undefined;
});

describe("IssueDetail access", () => {
  it("shows a reader neither the author nor any management control", () => {
    view = show({});
    expect(view.container.querySelector("#author")).toBeNull();
    expect(view.container.querySelector("#author-switch")).toBeNull();
    expect(view.container.querySelector("#moderation")).toBeNull();
    expect(context.actions).toEqual([]);
    expect(context.remove).toBeUndefined();
  });

  it("lets the author delete their own issue without managing it", () => {
    view = show({ canDeleteIssue: true, canViewAuthor: true });
    expect(context.remove).toBeDefined();
    expect(context.actions).toEqual([]);
    expect(view.container.querySelector("#moderation")).toBeNull();
    expect(view.container.querySelector("#author-switch")).toBeNull();
  });

  it("keeps an anonymous author hidden even from a manager", () => {
    view = show({ canManageIssue: true, canViewAuthor: false });
    expect(context.actions.map((action) => action.label)).toEqual(["ui.issue.manageStatus"]);
    expect(context.remove).toBeDefined();
    expect(view.container.querySelector("#moderation")).not.toBeNull();
    expect(view.container.querySelector("#author")).toBeNull();
    expect(view.container.querySelector("#author-switch")).toBeNull();
  });

  it("lets a manager hide a visible author while presenting", () => {
    view = show({ canManageIssue: true, canViewAuthor: true });
    expect(view.container.querySelector("#author")).not.toBeNull();
    act(() => (view!.container.querySelector("#author-switch") as HTMLButtonElement).click());
    expect(view.container.querySelector("#author")).toBeNull();
  });
});
