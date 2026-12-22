import { useCallback } from "react";
import { requestAppInstallPrompt } from "@/lib/pwa-install";
import { requestShareExit } from "@/hooks/share-entry-store";

export { useShareEntry } from "@/hooks/share-entry-store";

/**
 * Wraps a way out of a shared page.
 *
 * The reader was sent one page and has now asked for the rest of Novae, which
 * is the first moment installing the app is worth their attention — so the
 * navigation waits behind the prompt instead of happening under it.
 */
export function useShareExitGuard() {
  return useCallback((exit: () => void) => {
    if (!requestShareExit(exit)) {
      exit();
      return;
    }
    requestAppInstallPrompt("share-exit");
  }, []);
}
