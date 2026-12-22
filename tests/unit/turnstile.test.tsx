import { act, useEffect } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { render } from "./support/render";

type Options = Record<string, unknown> & { callback: (token: string) => void };
type Request = ReturnType<typeof import("@/features/security/turnstile").useTurnstile>["requestToken"];

const widgets: { container: HTMLElement; options: Options; removed: boolean }[] = [];
let view: ReturnType<typeof render>;
let requestToken: Request;
let verifying = false;

const settle = () => act(async () => { await vi.advanceTimersByTimeAsync(100); });
const gate = () => document.querySelector('[role="dialog"]');
/** Starts a check without waiting for its answer. */
const start = async (...args: Parameters<Request>) => {
  let answer!: Promise<string | null>;
  await act(async () => { answer = requestToken(...args); answer.catch(() => undefined); });
  await settle();
  return { answer };
};

async function mount({ inline = false, scriptLoads = true } = {}) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "site-key");
  const { TurnstileInlineHost, TurnstileProvider, useTurnstile } = await import("@/features/security/turnstile");
  if (scriptLoads) {
    Object.assign(window, { turnstile: {
      execute: vi.fn(),
      remove: (id: string) => { widgets[Number(id)].removed = true; },
      render: (container: HTMLElement, options: Options) => {
        widgets.push({ container, options, removed: false });
        return String(widgets.length - 1);
      },
    } });
  }
  function Probe() {
    const value = useTurnstile();
    useEffect(() => { requestToken = value.requestToken; verifying = value.verifying; });
    return inline ? <TurnstileInlineHost /> : null;
  }
  view = render(<TurnstileProvider><Probe /></TurnstileProvider>);
  await settle();
}

beforeEach(() => { vi.useFakeTimers(); widgets.length = 0; });
afterEach(() => {
  view.unmount();
  delete (window as { turnstile?: unknown }).turnstile;
  document.head.replaceChildren();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

it("checks a restored session out of sight, then takes the widget away", async () => {
  await mount();
  const { answer } = await start("auth_restore");
  expect(widgets).toHaveLength(1);
  expect(widgets[0].options).toMatchObject({ action: "auth_restore", appearance: "interaction-only", sitekey: "site-key" });
  expect(verifying).toBe(true);
  expect(gate()).toBeNull();
  await act(async () => widgets[0].options.callback("token"));
  await expect(answer).resolves.toBe("token");
  await settle();
  expect(widgets[0].removed).toBe(true);
  expect(verifying).toBe(false);
});

it("brings the gate out only when Cloudflare wants the reader", async () => {
  await mount();
  const { answer } = await start("auth_restore");
  await act(async () => (widgets[0].options["before-interactive-callback"] as () => void)());
  expect(gate()?.getAttribute("aria-modal")).toBe("true");
  await act(async () => widgets[0].options.callback("token"));
  await expect(answer).resolves.toBe("token");
  expect(gate()).toBeNull();
});

it("shows the sign-in check in place and leaves it there once passed", async () => {
  await mount({ inline: true });
  const { answer } = await start("auth_login", { presentation: "inline" });
  expect(widgets[0].options).toMatchObject({ action: "auth_login", appearance: "always" });
  expect(view.container.contains(widgets[0].container)).toBe(true);
  await act(async () => widgets[0].options.callback("first"));
  await expect(answer).resolves.toBe("first");
  await settle();
  expect(widgets[0].removed).toBe(false);
  // A second attempt needs a token of its own: each is accepted once.
  const second = await start("auth_login", { presentation: "inline" });
  expect(widgets).toHaveLength(2);
  expect(widgets[0].removed).toBe(true);
  await act(async () => widgets[1].options.callback("second"));
  await expect(second.answer).resolves.toBe("second");
});

it("shares one check between callers that ask at once", async () => {
  await mount();
  const first = await start("auth_restore");
  const second = await start("auth_restore");
  expect(widgets).toHaveLength(1);
  await act(async () => widgets[0].options.callback("token"));
  await expect(Promise.all([first.answer, second.answer])).resolves.toEqual(["token", "token"]);
});

it("keeps the widget through an error it retries, and fails on an unsupported browser", async () => {
  await mount();
  const { answer } = await start("auth_restore");
  expect((widgets[0].options["error-callback"] as (code: string) => unknown)("300010")).toBeFalsy();
  await settle();
  expect(widgets[0].removed).toBe(false);
  await act(async () => (widgets[0].options["unsupported-callback"] as () => void)());
  await expect(answer).rejects.toThrow("turnstile-unsupported");
});

it("gives up when the script never arrives, or the check is never answered", async () => {
  await mount({ scriptLoads: false });
  const blocked = await start("auth_restore");
  await act(async () => { await vi.advanceTimersByTimeAsync(31_000); });
  await expect(blocked.answer).rejects.toThrow("turnstile-unavailable");
  view.unmount();

  await mount();
  const ignored = await start("auth_restore");
  await act(async () => { await vi.advanceTimersByTimeAsync(5 * 60_000); });
  await expect(ignored.answer).rejects.toThrow("turnstile-timeout");
  await settle();
  expect(widgets[0].removed).toBe(true);
});
