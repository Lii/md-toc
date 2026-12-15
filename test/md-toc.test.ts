import assert from "node:assert/strict";
import { test } from "node:test";
import { generateToc, insertToc, parseHeadings, slugify } from "../src/index";

test("slugify matches GitHub-style anchors", () => {
  assert.equal(slugify("Getting Started"), "getting-started");
  assert.equal(slugify("What's new in v2.0?"), "whats-new-in-v20");
  assert.equal(slugify("API_reference"), "api_reference");
});

test("parseHeadings skips fenced code and numbers duplicates", () => {
  const md = ["# Title", "## Setup", "```sh", "# not a heading", "```", "## Setup", "### `code` and **bold**"].join("\n");
  assert.deepEqual(parseHeadings(md), [
    { level: 1, text: "Title", slug: "title" },
    { level: 2, text: "Setup", slug: "setup" },
    { level: 2, text: "Setup", slug: "setup-1" },
    { level: 3, text: "code and bold", slug: "code-and-bold" },
  ]);
});

test("generateToc nests by level and ignores the title", () => {
  const md = "# Title\n## One\n### Inner\n## Two\n";
  assert.equal(generateToc(md), "- [One](#one)\n  - [Inner](#inner)\n- [Two](#two)");
});

test("generateToc respects level options", () => {
  const md = "# Title\n## One\n### Inner\n";
  assert.equal(generateToc(md, { minLevel: 1, maxLevel: 2 }), "- [Title](#title)\n  - [One](#one)");
  assert.equal(generateToc("no headings here"), "");
});

test("insertToc replaces text between the markers", () => {
  const md = "# Title\n\n<!-- toc -->\nold\n<!-- tocstop -->\n\n## One\n## Two\n";
  const out = insertToc(md);
  assert.equal(out, "# Title\n\n<!-- toc -->\n\n- [One](#one)\n- [Two](#two)\n\n<!-- tocstop -->\n\n## One\n## Two\n");
  assert.equal(insertToc(out as string), out);
  assert.equal(insertToc("# no markers"), null);
});
