import { useHomeStatusCounts } from "@/hooks/use-home-status-counts";
import { PageHeader } from "@/ui/page";
import { LatestAnnouncements } from "./latest-announcements";
import { StatusOverview } from "./status-overview";
import { TodoCards } from "./todo-cards";

/** What is waiting on the reader and what is new, beside how things stand. */
export function HomePage() {
  const counts = useHomeStatusCounts();
  return (
    <div className="grid gap-6">
      <PageHeader title="Novae" />
      <div className="grid items-start gap-6 [grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr))]">
        <div className="grid min-w-0 gap-6">
          <TodoCards counts={counts} />
          <LatestAnnouncements />
        </div>
        <StatusOverview counts={counts} />
      </div>
    </div>
  );
}
