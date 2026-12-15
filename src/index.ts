export interface Heading {
  level: number;
  text: string;
  slug: string;
}

export interface TocOptions {
  /** Smallest heading level to include (default 2). */
  minLevel?: number;
  /** Largest heading level to include (default 4). */
  maxLevel?: number;
}

/** Strip inline Markdown so link text reads cleanly. */
function plainText(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`~]/g, "")
    .replace(/\s+#+\s*$/, "")
    .trim();
}

/** Anchor slug in the style GitHub generates for headings. */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .trim()
    .replace(/\s/g, "-");
}

/** Find ATX headings (`# Title`), ignoring fenced code blocks. */
export function parseHeadings(markdown: string): Heading[] {
  const headings: Heading[] = [];
  const seen = new Map<string, number>();
  let fence: string | null = null;
  for (const line of markdown.split(/\r?\n/)) {
    const fenceMatch = /^\s{0,3}(`{3,}|~{3,})/.exec(line);
    if (fenceMatch) {
      const marker = fenceMatch[1][0];
      if (fence === null) fence = marker;
      else if (fence === marker) fence = null;
      continue;
    }
    if (fence !== null) continue;
    const match = /^\s{0,3}(#{1,6})\s+(.+?)\s*$/.exec(line);
    if (!match) continue;
    const text = plainText(match[2]);
    if (text === "") continue;
    const base = slugify(text);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    headings.push({ level: match[1].length, text, slug: count === 0 ? base : `${base}-${count}` });
  }
  return headings;
}

/** Build a nested Markdown list linking to each heading. */
export function generateToc(markdown: string, options: TocOptions = {}): string {
  const { minLevel = 2, maxLevel = 4 } = options;
  const headings = parseHeadings(markdown).filter((h) => h.level >= minLevel && h.level <= maxLevel);
  if (headings.length === 0) return "";
  const top = Math.min(...headings.map((h) => h.level));
  return headings.map((h) => `${"  ".repeat(h.level - top)}- [${h.text}](#${h.slug})`).join("\n");
}

const START = "<!-- toc -->";
const END = "<!-- tocstop -->";

/** Replace the text between the toc markers; returns null if they are missing. */
export function insertToc(markdown: string, options: TocOptions = {}): string | null {
  const start = markdown.indexOf(START);
  const end = markdown.indexOf(END);
  if (start === -1 || end === -1 || end < start) return null;
  const before = markdown.slice(0, start + START.length);
  const after = markdown.slice(end);
  const toc = generateToc(before.slice(0, start) + after, options);
  return `${before}\n\n${toc}\n\n${after}`;
}
