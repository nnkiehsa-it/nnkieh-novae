import * as React from "react";
import { Slice } from "@tiptap/pm/model";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import { tidyMarkdown } from "@/lib/tidy-markdown";
import { markdownExtensions } from "./markdown-extensions";
import { MarkdownToolbar } from "./markdown-toolbar";

interface MarkdownEditorProps {
  ariaDescribedBy?: string;
  ariaLabel: string;
  content: string;
  id: string;
  onChange: (value: string) => void;
  /** Takes images pasted or dropped into the text; without it they are ignored. */
  onPickImages?: (files: FileList) => void;
  placeholder: string;
}

/** Whether a paste or drop carries nothing but images. */
function onlyImages(transfer: DataTransfer | null): transfer is DataTransfer {
  return Boolean(transfer?.files.length) && Array.from(transfer!.files).every((file) => file.type.startsWith("image/"));
}

/**
 * Writes Markdown as it will look once published: the text wears the same
 * `markdown-body` styles a reader sees.
 */
export function MarkdownEditor({ ariaDescribedBy, ariaLabel, content, id, onChange, onPickImages, placeholder }: MarkdownEditorProps) {
  // What this editor last reported, to tell its own changes from a restored or cleared draft.
  const reported = React.useRef(content);
  const takeImages = (transfer: DataTransfer | null) => {
    if (!onPickImages || !onlyImages(transfer)) return false;
    onPickImages(transfer.files);
    return true;
  };

  const editor: Editor = useEditor({
    content,
    contentType: "markdown",
    editorProps: {
      attributes: {
        "aria-label": ariaLabel,
        "aria-multiline": "true",
        class: "markdown-body min-h-52 break-words px-4 py-3 text-base leading-7 text-ink outline-none [&_.selectedCell]:bg-surface-pressed",
        id,
        role: "textbox",
        ...(ariaDescribedBy ? { "aria-describedby": ariaDescribedBy } : {}),
      },
      clipboardTextParser: (text, _context, _plain, view) => {
        const parsed = editor.markdown?.parse(text);
        return parsed
          ? Slice.maxOpen(view.state.schema.nodeFromJSON(parsed).content)
          : Slice.empty;
      },
      handleDrop: (_view, event) => takeImages(event.dataTransfer),
      handlePaste: (_view, event) => takeImages(event.clipboardData),
    },
    extensions: React.useMemo(() => markdownExtensions(placeholder), [placeholder]),
    onUpdate: ({ editor: current }) => {
      const next = tidyMarkdown(current.getMarkdown());
      reported.current = next;
      onChange(next);
    },
  });

  React.useEffect(() => {
    if (content === reported.current) return;
    reported.current = content;
    editor.commands.setContent(content, { contentType: "markdown", emitUpdate: false });
  }, [content, editor]);

  return (
    <div className="min-w-0 overflow-hidden rounded-tile border border-line bg-surface-raised transition-[border-color] duration-[var(--motion-control)] ease-[var(--ease-move)] focus-within:border-[var(--focus-ring)]">
      <MarkdownToolbar controls={id} editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
}
