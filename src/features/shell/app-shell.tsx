import * as React from "react";
import { useLocation } from "react-router";
import { Bell, CaretUpDown, GearSix, House, Lightbulb, Megaphone, ShieldCheck, SignOut, SquaresFour, Wrench } from "@phosphor-icons/react/ssr";
import { useI18n } from "@/i18n";
import { canEnterAdministration } from "@/lib/admin-routes";
import { feedHref, resolveFeedView } from "@/lib/feed-href";
import { hidesDock, primaryDestination, sidebarDestination } from "@/lib/route-hierarchy";
import { EdgeBlur } from "@/ui/edge-blur";
import { cn } from "@/lib/utils";
import { useAnnouncementNotice } from "@/hooks/use-announcement-notice";
import { useCategories } from "@/hooks/use-categories";
import { useNotificationBadge } from "@/hooks/use-notification-badge";
import { usePushTokenHeartbeat } from "@/hooks/use-push-token-heartbeat";
import { useSession } from "@/hooks/use-session";
import { NotificationPrompt } from "@/features/system/notification-prompt";
import { PushDevicesSheet } from "@/features/system/push-devices-sheet";
import { Avatar } from "@/ui/avatar";
import { Menu, type MenuItem } from "@/ui/menu";
import { PrimaryNav, type NavItem } from "@/ui/nav";

function AccountMenu() {
  const session = useSession();
  const { t } = useI18n();
  const name = session.user?.displayName || session.user?.email || "Novae";
  const administers = canEnterAdministration({
    admin: session.isAdmin,
    categories: session.can("category.manage"),
    members: session.can("role.manage"),
    overview: session.can("dashboard.view"),
  });
  const items: MenuItem[] = [
    { href: "/settings", icon: GearSix, key: "settings", label: t("ui.nav.settings") },
    ...(administers ? [{ href: "/admin", icon: ShieldCheck, key: "admin", label: t("admin.title") }] : []),
    { icon: SignOut, key: "sign-out", label: t("ui.nav.signOut"), onSelect: () => void session.logout(), tone: "danger" },
  ];
  return (
    <Menu
      align="start"
      description={session.user?.email ?? undefined}
      items={items}
      title={name}
      trigger={
        <button
          aria-label={t("ui.nav.accountMenu")}
          className="flex w-full items-center gap-2.5 rounded-tile px-2 py-1.5 text-left outline-none transition-[background-color] duration-[var(--motion-control)] ease-[var(--ease-move)] hover:bg-surface-raised focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          type="button"
        >
          <Avatar className="size-8" name={name} src={session.customPhotoUrl} />
          <span className="min-w-0 flex-1 truncate text-[0.9375rem] font-semibold">{name}</span>
          <CaretUpDown aria-hidden className="size-4 shrink-0 text-ink-faint" />
        </button>
      }
    />
  );
}

/**
 * The signed-in frame: a sidebar beside the page on a wide screen, a
 * floating dock beneath it on a phone.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  usePushTokenHeartbeat();
  const { t } = useI18n();
  const { pathname, search } = useLocation();
  const { facilitiesEnabled, issuesEnabled } = useCategories();
  const unread = useNotificationBadge();
  const newAnnouncement = useAnnouncementNotice();
  const dock = !hidesDock(pathname);
  // The sidebar has room to name each list; the dock keeps them behind one entry.
  const { dockItems, railItems } = React.useMemo(() => {
    const home: NavItem = { href: "/home", icon: House, label: t("ui.nav.home") };
    const rest: NavItem[] = [
      { badge: unread, href: "/notifications", icon: Bell, label: t("ui.nav.notifications") },
      { href: "/settings", icon: GearSix, label: t("ui.nav.settings") },
    ];
    const lists: NavItem[] = [
      ...(issuesEnabled ? [{ href: feedHref("issues"), icon: Lightbulb, label: t("ui.nav.issues") }] : []),
      { badge: newAnnouncement, href: feedHref("announcements"), icon: Megaphone, label: t("ui.nav.announcements") },
      ...(facilitiesEnabled ? [{ href: feedHref("facilities"), icon: Wrench, label: t("ui.nav.facilities") }] : []),
    ];
    return {
      dockItems: [home, { badge: newAnnouncement, href: "/feed", icon: SquaresFour, label: t("ui.nav.feed") }, ...rest],
      railItems: [home, ...lists, ...rest],
    };
  }, [facilitiesEnabled, issuesEnabled, newAnnouncement, t, unread]);
  const view = resolveFeedView(new URLSearchParams(search).get("view"), { facilitiesEnabled, issuesEnabled });

  return (
    <div className="min-h-svh md:pl-70">
      <NotificationPrompt />
      <PushDevicesSheet />
      <aside className="float-surface fixed inset-y-2 left-2 z-30 hidden w-64 flex-col gap-3 rounded-[1.5rem] px-3 pb-3 pt-5 md:flex">
        {/* Whose Novae this is, where Notion puts the workspace: the account
            menu opens settings, administration and sign-out from here. */}
        <AccountMenu />
        <PrimaryNav activeHref={sidebarDestination(pathname, view)} className="flex-1" items={railItems} label={t("ui.nav.primary")} variant="rail" />
      </aside>
      <main
        className={cn(
          "mx-auto w-full max-w-5xl px-[var(--gutter)] pt-[calc(var(--safe-top)+1.5rem)] md:px-8 md:pb-12 md:pt-10",
          dock ? "pb-[calc(var(--bottom-nav-height)+var(--bottom-nav-gap)+1.5rem)]" : "pb-[max(2rem,var(--safe-bottom))]",
        )}
      >
        {children}
      </main>
      {/* Content scrolling past either edge of the screen softens under a
          progressive blur instead of being cut off. */}
      <EdgeBlur className="h-[calc(var(--safe-top)+5rem)] md:left-70 md:h-20" side="top" />
      <EdgeBlur
        className={cn("md:left-70 md:h-16", dock ? "h-[calc(var(--bottom-nav-height)+var(--bottom-nav-gap)+1.5rem)]" : "h-[calc(var(--safe-bottom)+2rem)]")}
        side="bottom"
      />
      <div
        aria-hidden={!dock}
        className={cn(
          "fixed inset-x-[var(--gutter)] bottom-[var(--bottom-nav-gap)] z-30 mx-auto max-w-md transition-[opacity,translate] duration-[var(--motion-nav)] ease-[var(--ease-nav)] md:hidden",
          dock ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0",
        )}
        inert={!dock}
      >
        <PrimaryNav activeHref={primaryDestination(pathname)} items={dockItems} label={t("ui.nav.primary")} variant="dock" />
      </div>
    </div>
  );
}
