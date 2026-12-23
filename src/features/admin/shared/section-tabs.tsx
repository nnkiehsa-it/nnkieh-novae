import type * as React from "react";
import { useAppLocation, useAppNavigate } from "@/hooks/use-app-location";
import { useI18n } from "@/i18n";
import { adminRouteFamily } from "@/lib/admin-routes";
import { linkedSections, sectionHeadingKey } from "@/lib/admin-sections";
import { Pane, useStepDirection } from "@/ui/pane";
import { SectionNav, type SectionNavGroup } from "@/ui/section-nav";
import { useAdminAccess } from "../shell/admin-access";

interface AdminSectionTab<Value extends string> {
  /** What the section is for, read above it while it is selected. */
  detail?: string;
  label: string;
  unsaved?: boolean;
  value: Value;
}

/**
 * The views of one admin screen, with a sentence on what the selected one
 * covers, and the selected view's content. The views of the other screens in
 * the same area are listed with them and lead there. The content slides in
 * from the side of the view the reader moved to; what the screen keeps across
 * views (a draft bar, a sheet) stays outside it, beside the tabs.
 */
export function SectionTabs<Value extends string>({ children, label, onChange, sections, value }: {
  children: React.ReactNode;
  label: string;
  onChange: (value: Value) => void;
  sections: readonly AdminSectionTab<Value>[];
  value: Value;
}) {
  const { t } = useI18n();
  const { pathname } = useAppLocation();
  const navigate = useAppNavigate();
  const access = useAdminAccess();
  const detail = sections.find((section) => section.value === value)?.detail;
  const direction = useStepDirection(value, sections.findIndex((section) => section.value === value));
  const family = adminRouteFamily(pathname, access);
  const headingOf = (href: string) => {
    const key = family.length > 1 ? sectionHeadingKey(href) : undefined;
    return key ? t(key) : undefined;
  };
  const own = { heading: headingOf(pathname), options: sections };
  const groups: SectionNavGroup[] = family.length > 1
    ? family.map(({ href }) => href === pathname ? own : {
      heading: headingOf(href),
      options: linkedSections(href).map((section) => ({ label: t(section.labelKey), value: section.href })),
    })
    : [own];

  return (
    <SectionNav
      groups={groups}
      label={label}
      onChange={(next) => {
        if (sections.some((section) => section.value === next)) onChange(next as Value);
        else navigate(next);
      }}
      value={value}
    >
      {detail ? <p className="max-w-2xl px-1 text-sm leading-relaxed text-ink-muted">{detail}</p> : null}
      <Pane className="grid min-w-0 gap-6" direction={direction} step={value}>{children}</Pane>
    </SectionNav>
  );
}
