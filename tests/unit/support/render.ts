import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";

// Lets React flush effects inside `act` without warning under jsdom.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** Mounts a screen into a detached container; `unmount` tears it down again. */
export function render(element: ReactElement) {
  const container = document.createElement("div");
  document.body.append(container);
  let root: Root;
  act(() => {
    root = createRoot(container);
    root.render(element);
  });
  return {
    container,
    unmount() {
      act(() => root.unmount());
      container.remove();
    },
  };
}
