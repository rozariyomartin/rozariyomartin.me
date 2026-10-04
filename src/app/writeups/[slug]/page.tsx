import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { WRITEUPS, getWriteup } from "@/lib/writeups";
import s from "../writeups.module.css";

/** Every writeup is prerendered — there is no dynamic content here. */
export function generateStaticParams() {
  return WRITEUPS.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const w = getWriteup(slug);
  if (!w) return { title: "Writeup not found" };
  return {
    title: w.title,
    description: `${w.title} — ${w.event} ${w.year}. ${
      w.role === "Author" ? "Challenge authored" : "Challenge solved"
    } by Martin Rozariyo.`,
  };
}

export default async function WriteupPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const w = getWriteup(slug);
  if (!w) notFound();

  const idx = WRITEUPS.findIndex((x) => x.slug === slug);
  const prev = WRITEUPS[idx - 1];
  const next = WRITEUPS[idx + 1];

  const toc = (w.headings ?? []).filter((h) => h.text.length > 1).slice(0, 40);

  return (
    <main className={s.page}>
      <div className={s.bar}>
        <div className={s.bar__inner}>
          <Link className={s.back} href="/writeups">
            <span className={s.backMark} aria-hidden="true">
              ←
            </span>
            <span>All writeups</span>
          </Link>
          <span className={s.barCount}>
            {w.event} · {w.year}
          </span>
        </div>
      </div>

      <div className={s.shell}>
        <div className={s.article}>
          {/* min-width:0 matters — without it a wide <pre> inside .prose
              stretches this grid item and the page scrolls sideways. */}
          <div className={s.articleBody}>
            <header className={s.articleHead}>
              <nav className={s.crumb} aria-label="Breadcrumb">
                <Link href="/writeups">Writeups</Link>
                <span aria-hidden="true">/</span>
                <span>{w.event}</span>
              </nav>

              <h1 className={s.articleTitle}>{w.title}</h1>

              <div className={s.cardTop}>
                <span
                  className={`${s.chip} ${w.role === "Author" ? s.chipAuthor : ""}`}
                >
                  {w.role === "Author" ? "Authored" : "Solved"}
                </span>
                <span className={s.chip}>{w.category}</span>
                <span className={s.chip}>{w.year}</span>
              </div>

              <div className={s.provenance}>
                {/* The source stays one click away, but nothing sends you
                    there to read the writeup. */}
                <a href={w.repo} target="_blank" rel="noreferrer noopener">
                  Source on GitHub <span aria-hidden="true">↗</span>
                </a>
              </div>
            </header>

            {w.external ? (
              <div className={s.notice}>
                <p className={s.noticeP}>{w.summary}</p>
                <a
                  className={s.noticeLink}
                  href={w.repo}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  Open the Notion writeup <span aria-hidden="true">↗</span>
                </a>
              </div>
            ) : (
              <article
                className={s.prose}
                // Sanitised at build time by scripts/generate-writeups.mjs:
                // no script, iframe, style, form, inline handler or
                // javascript: URL survives.
                dangerouslySetInnerHTML={{ __html: w.html ?? "" }}
              />
            )}

            <div className={s.end}>
              <div className={s.endNav}>
                {prev ? (
                  <Link className={s.endLink} href={`/writeups/${prev.slug}`}>
                    ← {prev.title}
                  </Link>
                ) : null}
                {next ? (
                  <Link className={s.endLink} href={`/writeups/${next.slug}`}>
                    {next.title} →
                  </Link>
                ) : null}
              </div>
              <Link className={s.endBack} href="/writeups">
                All writeups
              </Link>
            </div>
          </div>

          {toc.length > 3 ? (
            <aside className={s.toc} aria-label="On this page">
              <p className={s.tocTitle}>On this page</p>
              <ol className={s.tocList}>
                {toc.map((h) => (
                  <li key={h.id} data-level={h.level}>
                    <a href={`#${h.id}`}>{h.text}</a>
                  </li>
                ))}
              </ol>
            </aside>
          ) : null}
        </div>
      </div>
    </main>
  );
}
