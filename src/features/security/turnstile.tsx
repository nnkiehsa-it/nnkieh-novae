import { ShieldCheck } from "@phosphor-icons/react/ssr";
import { Turnstile } from "@marsidev/react-turnstile";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { t } from "@/i18n";
import { timingMs } from "@/lib/motion-timing";
import { cn } from "@/lib/utils";

const siteKey = String(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "").trim();
const SCRIPT_ID = "turnstile-script";
const SCRIPT_READY_TIMEOUT_MS = 30_000;
const CHALLENGE_TIMEOUT_MS = 5 * 60_000;

/**
 * How far the gate has come out of hiding.
 *
 * A restored session is checked silently: the widget runs inside a container
 * that costs the reader nothing, and only Cloudflare deciding it wants a human
 * brings the surface out. Signing in is the exception — there the check is
 * shown in place, every time, because nothing may happen before it passes.
 */
type GateState = "idle" | "open" | "closed";
type Presentation = "dialog" | "inline";

interface TurnstileContextValue {
  requestToken: (
    action: string,
    options?: { presentation?: "dialog" | "inline" },
  ) => Promise<string | null>;
  setInlineHost: (host: HTMLDivElement | null) => void;
  /**
   * Whether a check is running right now.
   *
   * A check lives in an iframe that holds all of its own state, so anything
   * that navigates the document throws it away mid-answer and the visitor is
   * left looking at a page with no check on it and no way to sign in. Whatever
   * can navigate the document has to be able to ask.
   */
  verifying: boolean;
}

interface Challenge {
  action: string;
  /** Mounts a fresh widget for every check: a token is accepted once. */
  id: number;
  presentation: Presentation;
  reject: (error: Error) => void;
  resolve: (token: string) => void;
}

const TurnstileContext = createContext<TurnstileContextValue>({
  requestToken: async () => null,
  setInlineHost: () => undefined,
  verifying: false,
});

/** One check, from its widget being placed to its token or its failure. */
function ChallengeWidget({ challenge, onInteractive }: { challenge: Challenge; onInteractive: () => void }) {
  const [placed, setPlaced] = useState(false);
  const { action, presentation, reject, resolve } = challenge;

  useEffect(() => {
    const timeout = window.setTimeout(
      () => reject(new Error(placed ? "turnstile-timeout" : "turnstile-unavailable")),
      placed ? CHALLENGE_TIMEOUT_MS : SCRIPT_READY_TIMEOUT_MS,
    );
    return () => window.clearTimeout(timeout);
  }, [placed, reject]);

  return (
    <Turnstile
      // Errors and timeouts stay with Turnstile, which retries them itself or
      // offers the reader a manual refresh inside the widget.
      onBeforeInteractive={onInteractive}
      onError={(code) => {
        if (process.env.NODE_ENV === "development") console.debug("[Turnstile] challenge rejected", code);
      }}
      onSuccess={resolve}
      onUnsupported={() => reject(new Error("turnstile-unsupported"))}
      onWidgetLoad={() => setPlaced(true)}
      options={{
        action,
        appearance: presentation === "dialog" ? "interaction-only" : "always",
        refreshTimeout: "manual",
        size: "normal",
        theme: document.documentElement.dataset.theme === "light" ? "light" : "dark",
      }}
      scriptOptions={{
        id: SCRIPT_ID,
        onError: () => {
          // A script tag left behind would stop the next attempt from loading it again.
          document.getElementById(SCRIPT_ID)?.remove();
          reject(new Error("turnstile-unavailable"));
        },
      }}
      siteKey={siteKey}
    />
  );
}

export function TurnstileProvider({ children }: { children: ReactNode }) {
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [gate, setGate] = useState<GateState>("idle");
  const [dialogHost, setDialogHost] = useState<HTMLDivElement | null>(null);
  const [inlineHost, setInlineHost] = useState<HTMLDivElement | null>(null);
  const [verifying, setVerifying] = useState(false);
  const pendingRequest = useRef<Promise<string> | null>(null);
  const serial = useRef(0);

  // The surface has to finish leaving before it stops existing.
  useEffect(() => {
    if (gate !== "closed") return;
    const settle = window.setTimeout(() => setGate("idle"), timingMs("controlExit"));
    return () => window.clearTimeout(settle);
  }, [gate]);

  const requestToken = useCallback(async (
    action: string,
    { presentation = "dialog" }: { presentation?: Presentation } = {},
  ) => {
    if (!siteKey) return null;
    if (pendingRequest.current) return pendingRequest.current;
    const id = (serial.current += 1);
    const request = new Promise<string>((resolve, reject) => {
      setChallenge({ action, id, presentation, reject, resolve });
    });
    pendingRequest.current = request;
    setVerifying(true);
    let passed = false;
    try {
      const token = await request;
      passed = true;
      return token;
    } finally {
      pendingRequest.current = null;
      setVerifying(false);
      setGate((current) => current === "open" ? "closed" : current);
      // A passed inline check stays mounted, so its completed frame remains
      // visible instead of collapsing right after success.
      if (!passed || presentation === "dialog") setChallenge((current) => current?.id === id ? null : current);
    }
  }, []);

  const value = useMemo(
    () => ({ requestToken, setInlineHost, verifying }),
    [requestToken, verifying],
  );
  const host = challenge?.presentation === "inline" ? inlineHost : dialogHost;
  return (
    <TurnstileContext.Provider value={value}>
      {children}
      {challenge && host ? createPortal(
        <ChallengeWidget
          challenge={challenge}
          key={challenge.id}
          onInteractive={() => { if (challenge.presentation === "dialog") setGate("open"); }}
        />,
        host,
      ) : null}
      {/* The gate is in the page at all times so the widget can keep running
          out of sight — Turnstile cannot render into a container the browser
          is not drawing — so it only claims to be a dialog while it is one. */}
      <div
        aria-hidden={gate !== "open"}
        className={cn(
          "pointer-events-none fixed inset-0 z-50 grid place-items-center p-4 opacity-0 transition-opacity duration-[var(--motion-control)] ease-[var(--ease-move)]",
          (gate === "open" || gate === "closed") && "bg-[var(--scrim)] opacity-100",
          gate === "open" && "pointer-events-auto",
        )}
      >
        <div
          aria-labelledby={gate === "open" ? "turnstile-gate-title" : undefined}
          aria-modal={gate === "open" ? true : undefined}
          className="grid w-[min(24rem,100%)] justify-items-center gap-3 rounded-panel border border-line bg-surface-solid p-6 text-center text-ink shadow-float"
          role={gate === "open" ? "dialog" : undefined}
        >
          <span aria-hidden className="grid size-12 place-items-center rounded-full bg-surface-raised">
            <ShieldCheck className="size-6" />
          </span>
          <h2 className="text-lg font-semibold" id="turnstile-gate-title">
            {t("auth.loginVerification")}
          </h2>
          <p className="text-sm text-ink-muted">{t("auth.securityCheckPrompt")}</p>
          <div className="flex min-h-[65px] w-full items-center justify-center overflow-hidden">
            <div ref={setDialogHost} className="min-h-[65px] w-[300px] max-w-full" />
          </div>
        </div>
      </div>
    </TurnstileContext.Provider>
  );
}

export function useTurnstile() {
  return useContext(TurnstileContext);
}

export function TurnstileInlineHost() {
  const { setInlineHost } = useTurnstile();
  return (
    <div className="flex min-h-[65px] w-full items-start overflow-hidden">
      <div
        ref={setInlineHost}
        className="min-h-[65px] w-[300px] max-w-full"
      />
    </div>
  );
}
