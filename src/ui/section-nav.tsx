import type * as React from "react";
import { cn } from "@/lib/utils";
import { Segmented } from "./segmented";
import { Select } from "./select";

interface SectionNavOption {
  label: string;
  /** Holds a change that has not been saved. */
  unsaved?: boolean;
  value: string;
}

export interface SectionNavGroup {
  heading?: string;
  options: readonly SectionNavOption[];
}

// More than this and a row of pills has to be scrolled to be read.
const FITS_A_PHONE = 4;
const FITS_A_ROW = 6;

const unsavedDot = <span className="size-1.5 shrink-0 rounded-full bg-caution" />;

/**
 * The sections of a screen and the selected one's content. A few sections are
 * a row of pills; many are a grouped menu beside the content where there is
 * room. Where neither fits, a single menu names the current one.
 */
export function SectionNav({ children, groups, label, onChange, value }: {
  children: React.ReactNode;
  groups: readonly SectionNavGroup[];
  label: string;
  onChange: (value: string) => void;
  value: string;
}) {
  const options = groups.flatMap((group) => group.options);
  const asMenu = options.length > FITS_A_ROW;
  const asPicker = options.length > FITS_A_PHONE;
  return (
    <div className={cn("grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6", asMenu && "lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-8")}>
      {asPicker ? (
        <Select
          className={cn("control-surface w-full justify-between border bg-surface", asMenu ? "lg:hidden" : "md:hidden")}
          label={label}
          onChange={onChange}
          options={groups.flatMap((group, index) => group.options.map((option) => ({
            // The first group is the area itself; the ones after it need their name.
            label: index > 0 && group.heading ? `${group.heading} · ${option.label}` : option.label,
            value: option.value,
          })))}
          value={value}
        />
      ) : null}
      {asMenu ? (
        <nav aria-label={label} className="hidden content-start gap-5 self-start lg:sticky lg:top-10 lg:grid">
          {groups.map((group) => (
            <div className="grid gap-0.5" key={group.heading ?? label}>
              {group.heading ? <h2 className="px-3.5 pb-1 text-[0.8125rem] font-medium text-ink-muted">{group.heading}</h2> : null}
              {group.options.map((option) => {
                const selected = option.value === value;
                return (
                  <button
                    aria-current={selected ? "true" : undefined}
                    className={cn(
                      "flex h-9 items-center gap-2 rounded-full px-3.5 text-left text-sm font-medium outline-none transition-[background-color,color] duration-[var(--motion-control)] ease-[var(--ease-move)] focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]",
                      selected ? "bg-surface text-ink shadow-panel" : "text-ink-muted hover:text-ink",
                    )}
                    key={option.value}
                    onClick={() => onChange(option.value)}
                    type="button"
                  >
                    <span className="min-w-0 truncate">{option.label}</span>
                    {option.unsaved ? unsavedDot : null}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      ) : (
        <Segmented
          className={cn("justify-self-start", asPicker && "max-md:hidden")}
          label={label}
          onChange={onChange}
          options={options.map((option) => ({ icon: option.unsaved ? unsavedDot : undefined, label: option.label, value: option.value }))}
          value={value}
        />
      )}
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4">{children}</div>
    </div>
  );
}
