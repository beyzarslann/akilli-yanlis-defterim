"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { notebookHref } from "@/lib/notebook";
import { matchesSearch } from "@/lib/search";
import { LinkLabel } from "./link-label";

export type SearchableTopic = { id: string; name: string; subject: string; count: number };

type TopicSearchProps = {
  topics: SearchableTopic[];
  /** URL of what the page shows now. Changes when a picked topic is ready. */
  current: string;
  header: ReactNode;
  children: ReactNode; // the notebook; the results take its place while searching
};

export function TopicSearch({ topics, current, header, children }: TopicSearchProps) {
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(current);
  const content = useRef<HTMLDivElement>(null);
  const picked = useRef(false);

  // The picked topic has arrived: leave the search. Until then the results
  // stay, so the old topic does not flash in between.
  if (shown !== current) {
    setShown(current);
    setQuery("");
  }

  const searching = query.trim() !== "";
  const results = searching ? topics.filter((topic) => matchesSearch(topic.name, query)) : [];

  // The clicked result is gone now. Without this, keyboard and screen reader
  // users would be thrown back to the top of the page.
  useLayoutEffect(() => {
    if (searching || !picked.current) return;
    picked.current = false;
    content.current?.querySelector<HTMLElement>("h2")?.focus();
  }, [searching]);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3.5">
        {header}
        <label className="flex min-h-11 w-full items-center gap-2 rounded-control border border-ln bg-sf px-3.5 text-mu has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ac sm:w-[260px]">
          <Search aria-hidden size={18} className="shrink-0" />
          <span className="sr-only">Konu ara</span>
          <input
            type="search" // Esc and the built-in × clear it
            value={query}
            onChange={(event) => {
              picked.current = false;
              setQuery(event.target.value);
            }}
            placeholder="Konu ara"
            autoComplete="off"
            enterKeyHint="search"
            className="min-h-11 min-w-0 grow bg-transparent text-base text-tx outline-none placeholder:text-mu"
          />
        </label>
      </div>

      <p role="status" className="sr-only">
        {searching ? `${results.length} konu bulundu` : ""}
      </p>

      {!searching ? (
        <div ref={content} className="flex flex-col gap-[22px]">
          {children}
        </div>
      ) : results.length === 0 ? (
        <p className="rounded-card border border-dashed border-ln p-5 wrap-anywhere text-mu">
          “{query.trim()}” ile eşleşen konu yok. Sadece soru eklediğin konularda aranır.
        </p>
      ) : (
        <ul aria-label="Bulunan konular" className="rounded-card border border-ln bg-sf p-2.5">
          {results.map((topic) => {
            const href = notebookHref({ topicId: topic.id });
            return (
              <li key={topic.id}>
                <Link
                  href={href}
                  // Not called for "open in a new tab".
                  onNavigate={() => {
                    picked.current = true;
                    if (href === current) setQuery(""); // already open, nothing will arrive
                  }}
                  className="flex min-h-11 items-center rounded-[10px] px-3 py-2 text-tx transition-colors hover:bg-sf2"
                >
                  <LinkLabel className="flex grow items-center justify-between gap-3">
                    <span>
                      <span className="block font-medium">{topic.name}</span>
                      <span className="block text-[13px] text-mu">{topic.subject}</span>
                    </span>
                    <span className="shrink-0 text-[13px] text-mu">{topic.count} soru</span>
                  </LinkLabel>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
