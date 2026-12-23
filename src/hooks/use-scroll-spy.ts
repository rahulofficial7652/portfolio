'use client';

import { useState, useEffect } from 'react';

const DEFAULT_ROOT_MARGIN = '0% 0% -50% 0%';

export function useScrollSpy(
  ids: readonly string[],
  rootMargin: string = DEFAULT_ROOT_MARGIN
) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const idsKey = ids.join('|');

  useEffect(() => {
    const idList = idsKey.split('|').filter(Boolean);
    if (idList.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin }
    );

    const elements = idList
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    elements.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
    };
  }, [idsKey, rootMargin]);

  return activeId;
}
