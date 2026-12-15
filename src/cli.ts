#!/usr/bin/env -S npx tsx
import { readFileSync, writeFileSync } from "node:fs";
import { generateToc, insertToc } from "./index";

const args = process.argv.slice(2);
const write = args.includes("--write");
const file = args.find((arg) => !arg.startsWith("--"));

if (!file) {
  console.error("Usage: md-toc <file.md> [--write]");
  console.error("  Prints a table of contents. With --write, updates the file between");
  console.error("  <!-- toc --> and <!-- tocstop --> markers.");
  process.exit(1);
}

const markdown = readFileSync(file, "utf8");

if (write) {
  const updated = insertToc(markdown);
  if (updated === null) {
    console.error(`No <!-- toc --> ... <!-- tocstop --> markers found in ${file}`);
    process.exit(1);
  }
  writeFileSync(file, updated);
  console.log(`Updated table of contents in ${file}`);
} else {
  console.log(generateToc(markdown));
}
