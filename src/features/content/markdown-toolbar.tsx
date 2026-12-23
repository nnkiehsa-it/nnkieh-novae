import * as React from "react";
import { useEditorState, type Editor } from "@tiptap/react";
import { Toolbar } from "radix-ui";
import {
  Link as LinkIcon, ListBullets, ListChecks, ListNumbers, Quotes, Table, TextB, TextHThree, TextHTwo, TextItalic,
} from "@phosphor-icons/react/ssr";
import type { Icon } from "@phosphor-icons/react";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Input } from "@/ui/field";
import { Popover, Tooltip } from "@/ui/popover";

const toolClass =
  "grid h-11 min-w-0 flex-1 place-items-center rounded-chip text-ink-muted outline-none transition-[background-color,color] duration-[var(--motion-control)] ease-[var(--ease-move)] hover:bg-surface-pressed hover:text-ink focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] aria-pressed:bg-surface-pressed aria-pressed:text-ink sm:size-9 sm:flex-none [&_svg]:size-[1.125rem]";

interface Tool {
  active: (editor: Editor) => boolean;
  icon: Icon;
  label: string;
  run: (editor: Editor) => void;
}

const TOOLS: readonly Tool[] = [
  { active: (editor) => editor.isActive("heading", { level: 2 }), icon: TextHTwo, label: "markdown.heading", run: (editor) => editor.chain().focus().toggleHeading({ level: 2 }).run() },
  { active: (editor) => editor.isActive("heading", { level: 3 }), icon: TextHThree, label: "markdown.subheading", run: (editor) => editor.chain().focus().toggleHeading({ level: 3 }).run() },
  { active: (editor) => editor.isActive("bold"), icon: TextB, label: "markdown.bold", run: (editor) => editor.chain().focus().toggleBold().run() },
  { active: (editor) => editor.isActive("italic"), icon: TextItalic, label: "markdown.italic", run: (editor) => editor.chain().focus().toggleItalic().run() },
  { active: (editor) => editor.isActive("bulletList"), icon: ListBullets, label: "markdown.bulletList", run: (editor) => editor.chain().focus().toggleBulletList().run() },
  { active: (editor) => editor.isActive("orderedList"), icon: ListNumbers, label: "markdown.numberedList", run: (editor) => editor.chain().focus().toggleOrderedList().run() },
  { active: (editor) => editor.isActive("taskList"), icon: ListChecks, label: "markdown.taskList", run: (editor) => editor.chain().focus().toggleTaskList().run() },
  { active: (editor) => editor.isActive("blockquote"), icon: Quotes, label: "markdown.quote", run: (editor) => editor.chain().focus().toggleBlockquote().run() },
];

const TABLE_ACTIONS: readonly Pick<Tool, "label" | "run">[] = [
  { label: "markdown.addRow", run: (editor) => editor.chain().focus().addRowAfter().run() },
  { label: "markdown.addColumn", run: (editor) => editor.chain().focus().addColumnAfter().run() },
  { label: "markdown.deleteRow", run: (editor) => editor.chain().focus().deleteRow().run() },
  { label: "markdown.deleteColumn", run: (editor) => editor.chain().focus().deleteColumn().run() },
  { label: "markdown.deleteTable", run: (editor) => editor.chain().focus().deleteTable().run() },
];

/** `example.com` as typed means the site, not a path on this one. */
function withProtocol(address: string) {
  return /^(?:[a-z][a-z\d+.-]*:|\/\/)/iu.test(address) ? address : `https://${address}`;
}

function LinkTool({ active, editor }: { active: boolean; editor: Editor }) {
  const { t } = useI18n();
  const [open, setOpen] = React.useState(false);
  const [address, setAddress] = React.useState("");
  const apply = () => {
    const href = address.trim();
    const chain = editor.chain().focus().extendMarkRange("link");
    if (!href) chain.unsetLink().run();
    else if (editor.state.selection.empty && !active) {
      chain.insertContent({ marks: [{ attrs: { href: withProtocol(href) }, type: "link" }], text: href, type: "text" }).run();
    } else chain.setLink({ href: withProtocol(href) }).run();
    setOpen(false);
  };
  return (
    <Popover
      onCloseAutoFocus={(event) => { event.preventDefault(); editor.commands.focus(); }}
      onOpenChange={(next) => {
        if (next) setAddress(String(editor.getAttributes("link").href ?? ""));
        setOpen(next);
      }}
      open={open}
      trigger={
        <Toolbar.Button aria-label={t("markdown.link")} aria-pressed={active} className={toolClass}><LinkIcon /></Toolbar.Button>
      }
    >
      {/* Not a form: it would submit the composer it sits in. */}
      <div className="grid gap-3">
        <Input
          aria-label={t("markdown.linkAddress")}
          autoCapitalize="none"
          inputMode="url"
          onChange={(event) => setAddress(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
            event.preventDefault();
            apply();
          }}
          placeholder="https://example.com"
          value={address}
        />
        <div className="flex justify-end gap-2">
          {active ? (
            <Button onClick={() => { editor.chain().focus().extendMarkRange("link").unsetLink().run(); setOpen(false); }} size="sm" variant="ghost">
              {t("markdown.linkRemove")}
            </Button>
          ) : null}
          <Button disabled={!address.trim()} onClick={apply} size="sm" variant="primary">{t("markdown.linkApply")}</Button>
        </div>
      </div>
    </Popover>
  );
}

/** Formatting for the body being written; inside a table it also offers the table's own actions. */
export function MarkdownToolbar({ controls, editor }: { controls: string; editor: Editor }) {
  const { t } = useI18n();
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      link: current.isActive("link"),
      table: current.isActive("table"),
      tools: TOOLS.map((tool) => tool.active(current)),
    }),
  });
  return (
    <div className="border-b border-line">
      <Toolbar.Root aria-controls={controls} aria-label={t("markdown.toolbar")} className="flex items-center gap-0.5 p-1">
        {TOOLS.map(({ icon: ToolIcon, label, run }, index) => (
          <Tooltip key={label} label={t(label)}>
            <Toolbar.Button aria-label={t(label)} aria-pressed={state.tools[index]} className={toolClass} onClick={() => run(editor)}>
              <ToolIcon />
            </Toolbar.Button>
          </Tooltip>
        ))}
        <LinkTool active={state.link} editor={editor} />
        <Tooltip label={t("markdown.table")}>
          <Toolbar.Button
            aria-label={t("markdown.table")}
            className={cn(toolClass, "disabled:opacity-40")}
            disabled={state.table}
            onClick={() => editor.chain().focus().insertTable({ cols: 3, rows: 3, withHeaderRow: true }).run()}
          >
            <Table />
          </Toolbar.Button>
        </Tooltip>
      </Toolbar.Root>
      {state.table ? (
        <div className="message-in flex flex-wrap gap-1 px-1 pb-1">
          {TABLE_ACTIONS.map(({ label, run }) => (
            <Button className="px-2 sm:px-3" key={label} onClick={() => run(editor)} size="sm" variant="ghost">{t(label)}</Button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
