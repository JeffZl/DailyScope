import Link from "next/link";
import { Suspense } from "react";
import {
  AVAILABLE_TOPICS,
  type ArticleListItem,
  formatTime,
  getDayPeriod,
  groupByDay,
  parseTopic,
  TOPIC_LABELS,
} from "@/lib/news/article-list";
import { getLatestArticles } from "@/lib/news/queries";
import type { Topic } from "@/lib/news/types";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-24 pt-10 sm:pt-16">
      <header>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">DailyScope</h1>
        <p className="mt-2 text-muted">The latest from your news sources, in Jakarta time.</p>
      </header>
      <main>
        {/* The header is sent immediately; the articles stream in once the query finishes. */}
        <Suspense fallback={<LoadingArticles />}>
          <Articles searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}

async function Articles({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const topic = parseTopic((await searchParams).topic);
  const days = groupByDay(await getLatestArticles(topic));

  return (
    <>
      <TopicNav current={topic} />
      {days.length === 0 && (
        <p className="mt-12 text-muted">
          No articles saved yet. Run <code>npm run fetch-news</code> to collect some.
        </p>
      )}
      {days.map((day) => (
        <section key={day.date} aria-labelledby={`day-${day.date}`} className="mt-12">
          <h2 id={`day-${day.date}`} className="text-2xl font-bold tracking-tight">
            <time dateTime={day.date}>{day.label}</time>
          </h2>
          <ol className="mt-4">
            {day.articles.map((article) => (
              <ArticleRow key={article.id} article={article} />
            ))}
          </ol>
        </section>
      ))}
    </>
  );
}

function ArticleRow({ article }: { article: ArticleListItem }) {
  return (
    // data-period colours the bar on the left by time of day (see globals.css).
    <li data-period={getDayPeriod(article.publishedAt)} className="article-row">
      <p className="text-sm text-muted">
        <time dateTime={article.publishedAt} className="font-semibold text-foreground">
          {formatTime(article.publishedAt)}
        </time>{" "}
        {article.publisher}
      </p>
      <div lang={article.language}>
        <h3 className="mt-1 text-lg font-semibold leading-snug">
          <a href={article.url} className="hover:underline">
            {article.title}
          </a>
        </h3>
        {article.summary && (
          <p className="mt-1 line-clamp-2 leading-relaxed text-muted">{article.summary}</p>
        )}
      </div>
    </li>
  );
}

function TopicNav({ current }: { current?: Topic | null }) {
  const options = [
    { topic: null, label: "All", href: "/" },
    ...AVAILABLE_TOPICS.map((topic) => ({
      topic,
      label: TOPIC_LABELS[topic],
      href: `/?topic=${topic}`,
    })),
  ];
  return (
    <nav aria-label="Topics" className="mt-8 flex flex-wrap gap-x-6 gap-y-1">
      {options.map(({ topic, label, href }) => (
        <Link
          key={href}
          href={href}
          aria-current={topic === current ? "page" : undefined}
          className="border-b-2 border-transparent py-2 text-muted hover:text-foreground aria-[current=page]:border-foreground aria-[current=page]:font-semibold aria-[current=page]:text-foreground"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

function LoadingArticles() {
  return (
    <>
      <TopicNav />
      <p role="status" className="mt-12 text-muted">
        Loading articles…
      </p>
    </>
  );
}
