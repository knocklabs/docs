import { readFile } from "fs/promises";
import path from "path";
import type { RelatedPage } from "./relatedPages";

const MAX_RESULTS = 5;
// Share of the requested words a page has to match.
const MIN_SCORE = 0.5;
// Share of letter pairs that two words need in common, so typos still match.
const MIN_WORD_SIMILARITY = 0.7;

export type DocsPage = RelatedPage & { description: string };

// llms.txt lists each API and CLI resource. The reference indexes list every
// endpoint and command.
const INDEX_FILES = [
  "llms.txt",
  "api-reference.md",
  "mapi-reference.md",
  "cli.md",
];

/** Reads the pages listed in an index file. Links in it use .md URLs. */
export function parseDocsIndex(content: string): DocsPage[] {
  return Array.from(
    content.matchAll(/^\s*- \[(.+?)\]\((\/\S+)\.md\)(?:: (.*))?$/gm),
    ([, title, url, description = ""]) => ({
      title,
      url: url.replace(/\/index$/, ""),
      description,
    }),
  );
}

function toWords(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map((word) => (word.length > 3 ? word.replace(/s$/, "") : word));
}

/** Adds each pair of neighbors as one word, so "quickstart" finds "quick-start". */
function withJoinedPairs(words: string[]): string[] {
  return [...words, ...words.slice(1).map((word, i) => words[i] + word)];
}

function letterPairs(word: string): string[] {
  return Array.from({ length: word.length - 1 }, (_, i) =>
    word.slice(i, i + 2),
  );
}

function wordSimilarity(a: string, b: string): number {
  if (a === b) return 1;
  if (a.length < 4 || b.length < 4) return 0;

  const pairs = letterPairs(a);
  const remaining = letterPairs(b);
  const total = pairs.length + remaining.length;
  let shared = 0;
  for (const pair of pairs) {
    const index = remaining.indexOf(pair);
    if (index === -1) continue;
    remaining.splice(index, 1);
    shared++;
  }

  const similarity = (2 * shared) / total;
  return similarity >= MIN_WORD_SIMILARITY ? similarity : 0;
}

/** Finds the pages whose URL and title are closest to a path that has no page. */
export function findSimilarPages(
  requestedPath: string,
  pages: DocsPage[],
): DocsPage[] {
  const segments = requestedPath
    .replace(/[?#].*$/, "")
    .replace(/\.(md|mdx|html)$/, "")
    .split("/")
    .filter(Boolean);
  // The last segment names the page, so it counts for more than its section.
  const wanted = segments.flatMap((segment, i) =>
    toWords(segment).map((word) => ({
      word,
      weight: i === segments.length - 1 ? 3 : 1,
    })),
  );
  const totalWeight = wanted.reduce((sum, { weight }) => sum + weight, 0);
  if (totalWeight === 0) return [];

  return pages
    .map((page) => {
      const pageWords = toWords(page.url);
      const candidates = withJoinedPairs(pageWords).concat(toWords(page.title));
      const matched = wanted.reduce(
        (sum, { word, weight }) =>
          sum +
          weight *
            Math.max(...candidates.map((other) => wordSimilarity(word, other))),
        0,
      );
      const score = matched / totalWeight;
      // Among equal matches, prefer the page with fewer unrelated words.
      return { page, score, rank: score - pageWords.length * 0.01 };
    })
    .filter(({ score }) => score >= MIN_SCORE)
    .sort((a, b) => b.rank - a.rank)
    .slice(0, MAX_RESULTS)
    .map(({ page }) => page);
}

/** Reads every page that the index files list, once each. */
export async function readDocsPages(): Promise<DocsPage[]> {
  const files = await Promise.all(
    INDEX_FILES.map((file) =>
      readFile(path.join(process.cwd(), "public", file), "utf-8"),
    ),
  );
  const pages = new Map<string, DocsPage>();
  for (const page of files.flatMap(parseDocsIndex)) {
    if (!pages.has(page.url)) pages.set(page.url, page);
  }
  return Array.from(pages.values());
}

let docsPages: Promise<DocsPage[]> | undefined;

/** The same, for the published pages. Returns none if the index can't be read. */
export async function similarDocsPages(
  requestedPath: string,
): Promise<DocsPage[]> {
  try {
    docsPages ??= readDocsPages();
    return findSimilarPages(requestedPath, await docsPages);
  } catch (error) {
    docsPages = undefined;
    console.error("Error reading the docs index:", error);
    return [];
  }
}
