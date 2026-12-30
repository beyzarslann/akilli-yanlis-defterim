"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

type ScrollRowProps = {
  /** Id of the selected item. When it changes, that item is scrolled into view. */
  selected: string;
  className?: string;
  children: ReactNode;
};

// A list that scrolls sideways on phones. The selected item may start outside
// the screen, so bring it into view.
export function ScrollRow({ selected, className = "", children }: ScrollRowProps) {
  const list = useRef<HTMLUListElement>(null);

  useLayoutEffect(() => {
    const row = list.current;
    const item = row?.querySelector("[aria-current]");
    if (!row || !item) return;
    // Not scrollIntoView: that would also scroll the page.
    const rowBox = row.getBoundingClientRect();
    const itemBox = item.getBoundingClientRect();
    row.scrollLeft += itemBox.left - rowBox.left - (rowBox.width - itemBox.width) / 2;
  }, [selected]);

  return (
    // The padding keeps the focus outline from being cut off.
    <ul ref={list} className={`-m-1 flex gap-2 overflow-x-auto p-1 [scrollbar-width:thin] ${className}`.trim()}>
      {children}
    </ul>
  );
}
