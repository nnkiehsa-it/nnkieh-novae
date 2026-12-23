import { act, useEffect, useState } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { MarkdownEditor } from "@/features/content/markdown-editor";
import { renderMarkdown } from "@/lib/render-markdown";
import { render } from "./support/render";

let view: ReturnType<typeof render>;
let saved = "";
let write: (value: string) => void;
const onPickImages = vi.fn();

function Host({ initial }: { initial: string }) {
  const [value, setValue] = useState(initial);
  useEffect(() => { saved = value; write = setValue; }, [value]);
  return <MarkdownEditor ariaLabel="內容" content={value} id="body" onChange={setValue} onPickImages={onPickImages} placeholder="寫點什麼" />;
}

const body = () => view.container.querySelector<HTMLElement & { editor: import("@tiptap/core").Editor }>("#body")!;
const tool = (name: string) => view.container.querySelector<HTMLButtonElement>(`[aria-label="${name}"]`)!;
const click = (name: string) => act(async () => tool(name).click());
const type = (text: string) => act(async () => { body().editor.commands.insertContent(text); });

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ addEventListener() {}, matches: false, removeEventListener() {} }));
  onPickImages.mockClear();
});
afterEach(() => { view.unmount(); vi.unstubAllGlobals(); });

it("is a labelled multi-line text box", () => {
  view = render(<Host initial="" />);
  expect(body().getAttribute("role")).toBe("textbox");
  expect(body().getAttribute("aria-label")).toBe("內容");
  expect(body().querySelector("[data-placeholder]")?.getAttribute("data-placeholder")).toBe("寫點什麼");
});

it("stores formatting as Markdown that publishes the same way", async () => {
  view = render(<Host initial="" />);
  await click("粗體");
  expect(tool("粗體").getAttribute("aria-pressed")).toBe("true");
  await type("冷氣壞了");
  expect(saved).toBe("**冷氣壞了**");
  await click("項目清單");
  expect(saved).toBe("- **冷氣壞了**");
  expect(renderMarkdown(saved)).toContain("<li><strong>冷氣壞了</strong></li>");
});

it("opens what was stored without rewriting it, and follows a restored or cleared draft", async () => {
  const stored = "## 標題\n\n- [ ] 一\n- [x] 二\n\n> 引用\n\n| 甲 | 乙 |\n| --- | --- |\n| 1 | 2 |";
  view = render(<Host initial={stored} />);
  expect(saved).toBe(stored);
  expect(body().querySelectorAll("table td")).toHaveLength(2);
  expect(body().querySelectorAll('input[type="checkbox"]')).toHaveLength(2);
  await act(async () => write("另一份草稿"));
  expect(body().textContent).toBe("另一份草稿");
  await act(async () => write(""));
  expect(body().textContent).toBe("");
  expect(saved).toBe("");
});

it("offers table actions only inside a table", async () => {
  view = render(<Host initial="" />);
  const actions = () => [...view.container.querySelectorAll("button")].filter((button) => button.textContent === "新增列");
  expect(actions()).toHaveLength(0);
  await click("插入表格");
  expect(actions()).toHaveLength(1);
  await act(async () => actions()[0].click());
  expect(body().querySelectorAll("tr")).toHaveLength(4);
});

it("hands pasted images to the attachments and refuses links that run code", async () => {
  view = render(<Host initial="" />);
  const image = new File(["x"], "photo.png", { type: "image/png" });
  const paste = new Event("paste", { bubbles: true, cancelable: true });
  Object.assign(paste, { clipboardData: { files: [image], getData: () => "", items: [], types: ["Files"] } });
  await act(async () => { body().dispatchEvent(paste); });
  expect(onPickImages).toHaveBeenCalledWith([image]);
  await act(async () => { body().editor.commands.setContent("[x](javascript:alert(1))", { contentType: "markdown", emitUpdate: true }); });
  expect(body().innerHTML).not.toContain("javascript:");
  expect(renderMarkdown(saved)).not.toContain("javascript:");
});

it("turns a typed `- [ ] ` into a checklist", async () => {
  view = render(<Host initial="" />);
  const { editor } = body();
  // Typing, one character at a time, is what input rules answer to.
  await act(async () => {
    for (const character of "- [x] 完成") {
      const { from, to } = editor.state.selection;
      const typed = editor.view.someProp("handleTextInput", (handle) => handle(editor.view, from, to, character, () => editor.state.tr.insertText(character)));
      if (!typed) editor.commands.insertContent(character === " " ? { text: " ", type: "text" } : character);
    }
  });
  expect(saved).toBe("- [x] 完成");
});
