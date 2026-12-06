-- Migration: create the articles table.
-- Stores normalized articles collected from RSS sources (see lib/news/types.ts → Article).
-- Applied manually in the Supabase SQL editor for now; the Supabase CLI will apply migrations later.

create table public.articles (
  -- Short numeric id. Other tables (e.g. AI summaries) will reference this instead of the long URL.
  id bigint generated always as identity primary key,

  -- Canonical URL from canonicalizeUrl(). UNIQUE is what lets the database reject duplicate articles.
  url text not null unique
    check (url ~ '^https?://'),

  title text not null
    check (title <> ''),

  -- Empty string when the feed has no description, matching `summary: string` in TypeScript.
  summary text not null default '',

  publisher text not null,
  source_id text not null,

  -- Must stay in sync with the Language type in lib/news/types.ts.
  language text not null
    check (language in ('en', 'id')),

  -- Must stay in sync with the Topic type in lib/news/types.ts.
  topic_hint text not null
    check (topic_hint in (
      'ai-ml', 'technology', 'business', 'finance', 'world', 'science', 'indonesian-politics'
    )),

  published_at timestamptz not null,

  -- When DailyScope stored the article (not when the publisher published it).
  created_at timestamptz not null default now()
);

-- Briefings will ask for "the newest articles" constantly; this index makes that fast.
create index articles_published_at_idx on public.articles (published_at desc);

-- Deny all access through the public Data API until we add explicit policies.
-- The secret key (used only by backend scripts) bypasses RLS.
alter table public.articles enable row level security;
