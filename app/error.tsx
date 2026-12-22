"use client"; // Error boundaries must be Client Components.

import { useEffect } from "react";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-16">
      <h1 className="text-3xl font-bold tracking-tight">Articles couldn’t be loaded</h1>
      <p className="mt-2 text-muted">
        The database didn’t respond. If this keeps happening, check that the Supabase project isn’t
        paused.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-6 rounded-md bg-foreground px-4 py-2 font-semibold text-background"
      >
        Try again
      </button>
    </main>
  );
}
