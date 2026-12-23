import * as React from "react";
import { useAppNavigate } from "@/hooks/use-app-location";
import { useShareExitGuard } from "@/hooks/use-share-entry";
import { canStepBack } from "@/lib/app-navigation";
import { Sheet } from "@/ui/sheet";

const ActionsSlotContext = React.createContext<HTMLElement | null>(null);

/** Where a record puts its own actions: in the sheet's top row, beside the close button. */
export function useRecordActionsSlot() {
  return React.useContext(ActionsSlotContext);
}

/**
 * A record or composer over the list it belongs to. The address decides
 * whether it is open; leaving steps back through history when the list is
 * behind it, and replaces the address with the list when the record was the
 * first thing opened.
 */
export function RecordSheet({ children, listHref, onClosed, open, title }: {
  children: React.ReactNode;
  listHref: string;
  /** Called once the sheet has finished leaving. */
  onClosed: () => void;
  open: boolean;
  title: string;
}) {
  const navigate = useAppNavigate();
  const guard = useShareExitGuard();
  const [actionsSlot, setActionsSlot] = React.useState<HTMLElement | null>(null);
  const close = () => guard(() => {
    if (canStepBack()) window.history.back();
    else navigate(listHref, { replace: true });
  });
  return (
    <ActionsSlotContext.Provider value={actionsSlot}>
      <Sheet
        actions={<div className="flex min-h-11 items-center" ref={setActionsSlot} />}
        layout="record"
        onClosed={onClosed}
        onOpenChange={(next) => { if (!next) close(); }}
        open={open}
        size="screen"
        title={title}
      >
        {children}
      </Sheet>
    </ActionsSlotContext.Provider>
  );
}
