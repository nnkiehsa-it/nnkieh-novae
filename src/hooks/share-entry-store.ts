import { create } from "zustand";
import {
  readSessionStorage,
  removeSessionStorage,
  writeSessionStorage,
} from "@/lib/browser-storage";
import { isMobilePwaRequiredPlatform, isStandaloneMode } from "@/lib/pwa-install";
import { arrivedFromSharedLink } from "@/lib/share";

const SHARE_ENTRY_KEY = "novae:share-entry";

let pendingExit: (() => void) | null = null;

/**
 * Whether this tab was opened from a link somebody shared.
 *
 * The marker is read at module load, before the session has decided where to
 * send the reader, because signing in rewrites the route and would otherwise
 * take the marker with it. It only means anything on a phone that is not
 * already running the installed app.
 */
function openedFromShare() {
  if (typeof window === "undefined") return false;
  const marked = arrivedFromSharedLink();
  if (
    isStandaloneMode()
    || !isMobilePwaRequiredPlatform(
      navigator.userAgent,
      navigator.platform,
      navigator.maxTouchPoints,
    )
  ) return false;
  if (marked) writeSessionStorage(SHARE_ENTRY_KEY, "1");
  return readSessionStorage(SHARE_ENTRY_KEY) === "1";
}

/** Whether the reader arrived here from a shared link in a browser tab. */
export const useShareEntry = create<boolean>(openedFromShare);

/**
 * Holds a reader's way out of a shared page until they have said where they
 * want to carry on. Answers whether the exit was taken over.
 */
export function requestShareExit(exit: () => void) {
  if (!useShareEntry.getState()) return false;
  pendingExit = exit;
  return true;
}

/** Ends the shared-link visit, optionally letting the held exit happen. */
export function resolveShareExit(proceed: boolean) {
  const exit = pendingExit;
  pendingExit = null;
  removeSessionStorage(SHARE_ENTRY_KEY);
  useShareEntry.setState(false, true);
  if (proceed) exit?.();
}
