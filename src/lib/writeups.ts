import raw from "@/data/writeups.json";

export type WriteupHeading = { level: 2 | 3; id: string; text: string };

export type Writeup = {
  slug: string;
  title: string;
  event: string;
  year: string;
  category: string;
  role: "Author" | "Solve";
  /** Present only for the two Notion writeups, whose text we cannot reach. */
  external?: boolean;
  summary?: string;
  place?: number;
  /** Source of truth on GitHub, linked from every page as provenance. */
  repo: string;
  /** Pre-rendered, sanitised HTML. Absent for external entries. */
  html?: string;
  headings?: WriteupHeading[];
  bytes?: number;
};

export const WRITEUPS = raw as Writeup[];

/** Everything we can actually render on this site. */
export const RENDERED = WRITEUPS.filter((w) => !w.external);

export function getWriteup(slug: string) {
  return WRITEUPS.find((w) => w.slug === slug);
}

export const CATEGORIES = [...new Set(WRITEUPS.map((w) => w.category))].sort();

export const EVENTS = [...new Set(WRITEUPS.map((w) => w.event))];

/**
 * Grouped by event. Newest season first, and inside a season a first-place
 * finish leads rather than trails — that is the row a reader looks for.
 */
export function writeupsByEvent() {
  const m = new Map<string, Writeup[]>();
  for (const w of WRITEUPS) {
    if (!m.has(w.event)) m.set(w.event, []);
    m.get(w.event)!.push(w);
  }

  return [...m.entries()]
    .sort(([, a], [, b]) => {
      // year, newest first
      if (a[0].year !== b[0].year) return b[0].year.localeCompare(a[0].year);
      // best placement first; unplaced events sink to the bottom of the year
      const pa = a[0].place ?? Number.MAX_SAFE_INTEGER;
      const pb = b[0].place ?? Number.MAX_SAFE_INTEGER;
      if (pa !== pb) return pa - pb;
      return a[0].event.localeCompare(b[0].event);
    })
    .map(
      ([event, items]) =>
        [event, items.sort((x, y) => x.title.localeCompare(y.title))] as [
          string,
          Writeup[],
        ],
    );
}

export const AUTHORED = WRITEUPS.filter((w) => w.role === "Author").length;
