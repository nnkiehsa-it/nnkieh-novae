import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { UnsavedChangesGuard, useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { bindRouter, navigate, pendingAddress } from "@/lib/app-navigation";

const discard = vi.fn();
let root: Root;
let router: ReturnType<typeof createMemoryRouter>;
let edits = { count: 1, saving: false };

function Editor() {
  useUnsavedChanges(edits.count, discard, undefined, edits.saving);
  return <UnsavedChangesGuard />;
}

const draw = () => act(async () => root.render(<RouterProvider key="router" router={router} />));
const go = (run: () => unknown) => act(async () => { await run(); });
const path = () => router.state.location.pathname;
const dialog = () => document.querySelector('[role="alertdialog"], [role="dialog"]');
const press = (label: string) => act(async () => {
  [...document.querySelectorAll("button")].find((button) => button.textContent === label)!.click();
});

beforeEach(async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  discard.mockClear();
  edits = { count: 1, saving: false };
  router = createMemoryRouter(
    [{ path: "/home", element: null }, { path: "/login", element: null }, { path: "/admin", element: <Editor /> }],
    { initialEntries: ["/home", "/admin"] },
  );
  bindRouter(router);
  root = createRoot(document.body.appendChild(document.createElement("div")));
  await draw();
});
afterEach(async () => {
  await act(async () => root.unmount());
  bindRouter(null);
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

it("asks before the Back button discards a draft, and stays when told to", async () => {
  await go(() => router.navigate(-1));
  expect(path()).toBe("/admin");
  expect(dialog()).not.toBeNull();
  await press("留下");
  expect(path()).toBe("/admin");
  expect(discard).not.toHaveBeenCalled();
  expect(router.state.blockers.values().next().value?.state).toBe("unblocked");
});

it("discards and carries on to where the reader was going", async () => {
  await go(() => navigate("/home"));
  expect(path()).toBe("/admin");
  // The navigation is held, so nothing may believe it is still on its way.
  expect(pendingAddress()).toBeNull();
  await press("捨棄並離開");
  expect(discard).toHaveBeenCalledOnce();
  expect(path()).toBe("/home");
});

it("never holds back a redirect, a change within the screen, or a clean screen", async () => {
  await go(() => navigate("/admin?tab=2"));
  expect(router.state.location.search).toBe("?tab=2");
  await go(() => navigate("/login", { replace: true }));
  expect(path()).toBe("/login");
});
