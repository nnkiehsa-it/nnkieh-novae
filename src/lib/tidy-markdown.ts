const CODE = /(```[\s\S]*?```|`[^`\n]*`)/u;

/**
 * The editor's Markdown as it is stored. The serializer spells every `&`, `<`
 * and blank paragraph as an HTML entity; the stored text is also read as plain
 * text (search, notifications, the Notion copy), so an entity stays only where
 * the character would otherwise be read as markup. Code is left as written.
 */
export function tidyMarkdown(markdown: string) {
  return markdown
    .split(CODE)
    .map((part, index) => index % 2 === 1 ? part : part
      .replace(/^&nbsp;$/gmu, "")
      .replace(/\n{3,}/gu, "\n\n")
      .replace(/&lt;(?![a-z/!?])/giu, "<")
      .replace(/(?<!^\s*)&gt;/gmu, ">")
      .replace(/&amp;(?!#?\w+;)/gu, "&"))
    .join("")
    .trim();
}
