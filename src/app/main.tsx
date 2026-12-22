import * as React from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";
import "./globals.css";
import { bindRouter } from "@/lib/app-navigation";
import { registerServiceWorker } from "@/lib/service-worker";
import { handleGoogleCallbackPage } from "@/lib/google-identity";
import { createAppRouter } from "./routes";

// The font declarations outweigh every other style, so they load beside the app
// instead of holding back its first paint; faces swap in as they arrive.
void import("@/assets/fonts/fonts").catch((error: unknown) => console.warn("The fonts could not be loaded.", error));

// The Google sign-in callback only hands its result back; it never mounts the app.
if (!handleGoogleCallbackPage()) {
  const router = createAppRouter();
  bindRouter(router);

  createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <RouterProvider router={router} />
    </React.StrictMode>,
  );
}

if (import.meta.env.PROD) {
  window.addEventListener("load", () => void registerServiceWorker().catch(() => undefined), { once: true });
}
