import * as React from "react";
import { motion } from "motion/react";
import { useI18n } from "@/i18n";
import { useAppLocation } from "@/hooks/use-app-location";
import { adminAreaOf, allowedAdminAreas, type AdminAccess } from "@/lib/admin-routes";
import { timing } from "@/lib/motion-timing";
import { cn } from "@/lib/utils";
import { AppLink } from "@/ui/app-link";

const OVERVIEW_HREF = "/admin";

/**
 * The areas of administration this reader may enter, as a rail of links. It
 * looks like a Segmented control, but each area has an address of its own.
 */
export function AdminNav({ access }: { access: AdminAccess }) {
  const { t } = useI18n();
  const { pathname } = useAppLocation();
  const pillId = React.useId();
  const current = React.useRef<HTMLAnchorElement>(null);
  const items = [
    { area: null, href: OVERVIEW_HREF, label: t("admin.overviewTitle") },
    ...allowedAdminAreas(access).map(({ area, href, labelKey }) => ({ area, href, label: t(labelKey) })),
  ];
  const currentArea = adminAreaOf(pathname);

  React.useEffect(() => {
    current.current?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [currentArea]);

  return (
    <nav aria-label={t("admin.title")} className="min-w-0 max-w-full justify-self-start">
      <ul className="float-surface flex max-w-full items-center gap-1 overflow-x-auto rounded-full p-1 [scrollbar-width:none]">
        {items.map(({ area, href, label }) => {
          const selected = area === currentArea;
          return (
            <li className="shrink-0" key={href}>
              <AppLink
                aria-current={selected ? "page" : undefined}
                className={cn(
                  "relative isolate inline-flex h-11 items-center justify-center rounded-full px-4 text-sm font-medium outline-none transition-[color] duration-[var(--motion-control)] ease-[var(--ease-move)] focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]",
                  selected ? "text-on-contrast" : "text-ink-muted hover:text-ink",
                )}
                href={href}
                ref={selected ? current : undefined}
              >
                {selected ? (
                  <motion.span
                    aria-hidden
                    className="absolute inset-0 -z-10 rounded-full bg-contrast"
                    initial={false}
                    layoutId={pillId}
                    transition={timing("nav", "nav")}
                  />
                ) : null}
                {label}
              </AppLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
