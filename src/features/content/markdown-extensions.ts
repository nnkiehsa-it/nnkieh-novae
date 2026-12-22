import { TaskItem, TaskList } from "@tiptap/extension-list";
import { TableKit } from "@tiptap/extension-table";
import { Placeholder } from "@tiptap/extensions";
import { Markdown } from "@tiptap/markdown";
import StarterKit from "@tiptap/starter-kit";

/**
 * What a body may hold: only what Markdown can store and `renderMarkdown`
 * draws, so nothing written here changes shape once it is published.
 */
export function markdownExtensions(placeholder = "") {
  return [
    StarterKit.configure({
      heading: { levels: [1, 2, 3] },
      link: { defaultProtocol: "https", openOnClick: false },
      underline: false,
    }),
    TaskList,
    TaskItem.configure({ nested: true }),
    TableKit.configure({ table: { resizable: false } }),
    Placeholder.configure({ emptyEditorClass: "is-editor-empty", placeholder }),
    // The same line-break rule as `renderMarkdown`.
    Markdown.configure({ markedOptions: { breaks: true, gfm: true } }),
  ];
}
