# md-toc

[![CI](https://github.com/Lii/md-toc/actions/workflows/ci.yml/badge.svg)](https://github.com/Lii/md-toc/actions/workflows/ci.yml)

Generate a table of contents for a Markdown file, with anchors that match the ones GitHub creates. No dependencies.

<!-- toc -->

- [Command line](#command-line)
- [Library](#library)
- [What it handles](#what-it-handles)
- [Development](#development)

<!-- tocstop -->

## Command line

Print a table of contents:

```sh
npm run toc -- README.md
```

Or keep one up to date inside the file. Add these two markers where the list should go, then run with `--write`:

```md
<!-- toc -->
<!-- tocstop -->
```

```sh
npm run toc -- README.md --write
```

The list above in this README is maintained that way.

## Library

```ts
import { generateToc, insertToc, parseHeadings } from "./src/index";

generateToc("# Title\n## One\n### Inner\n## Two\n");
// - [One](#one)
//   - [Inner](#inner)
// - [Two](#two)

generateToc(markdown, { minLevel: 1, maxLevel: 3 });
```

## What it handles

- Headings inside fenced code blocks are ignored.
- Duplicate headings get numbered anchors (`setup`, `setup-1`), as on GitHub.
- Inline formatting, links and images are stripped from the link text.
- The document title (`#`) is left out by default; change that with `minLevel`.

## Development

```sh
npm install
npm run typecheck
npm test
```
