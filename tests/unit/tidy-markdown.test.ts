import { expect, it } from "vitest";
import { tidyMarkdown } from "@/lib/tidy-markdown";

it("spells characters plainly unless they would be read as markup", () => {
  expect(tidyMarkdown("Q&amp;A 5 &lt; 6 -&gt; ok")).toBe("Q&A 5 < 6 -> ok");
  expect(tidyMarkdown("&lt;b&gt; &amp;lt;")).toBe("&lt;b> &amp;lt;");
  expect(tidyMarkdown("&gt; not a quote")).toBe("&gt; not a quote");
});

it("drops blank paragraphs and outer space but leaves code alone", () => {
  expect(tidyMarkdown("a\n\n&nbsp;\n\n&nbsp;\n\nb\n\n")).toBe("a\n\nb");
  expect(tidyMarkdown("`&amp;`\n\n```\n&nbsp;\n\n\n&lt;\n```")).toBe("`&amp;`\n\n```\n&nbsp;\n\n\n&lt;\n```");
});
