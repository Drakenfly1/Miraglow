import { useState, useRef, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { read, save } from "../../models/office";

export function Pagination<T>({
  items,
  scope,
  children,
}: {
  items: T[];
  scope: string;
  children: (slice: T[]) => ReactNode;
}) {
  const top = useRef<HTMLDivElement>(null);
  const [size, resize] = useState(() => {
    const n = read<number>(scope, 8);
    return [8, 12, 24].includes(n) ? n : 8;
  });
  const [index, set] = useState(1);
  const pages = Math.ceil(items.length / size),
    page = Math.max(1, Math.min(index, pages));
  function go(n: number) {
    set(n);
    top.current?.scrollIntoView({ block: "start" });
  }
  return (
    <>
      <div className="pageSize" ref={top}>
        {items.length > 0 && (
          <select
            aria-label={
              scope === "orderPage" ? "Commandes par page" : "Produits par page"
            }
            value={size}
            onChange={(e) => {
              const n = Number(e.target.value);
              resize(n);
              set(1);
              try {
                save(scope, n);
              } catch {
                /* session only */
              }
            }}
          >
            {[8, 12, 24].map((n) => (
              <option key={n} value={n}>
                {n} par page
              </option>
            ))}
          </select>
        )}
      </div>
      {children(items.slice((page - 1) * size, page * size))}
      {pages > 1 && (
        <div
          className="pages"
          role="navigation"
          aria-label={
            scope === "orderPage" ? "Pages des commandes" : "Pages du catalogue"
          }
        >
          <button
            aria-label="Page précédente"
            disabled={page === 1}
            onClick={() => go(page - 1)}
          >
            <ChevronLeft />
          </button>
          {Array.from({ length: pages }, (_, i) => i + 1)
            .filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1)
            .map((n) => (
              <button
                key={n}
                aria-current={page === n ? "page" : undefined}
                onClick={() => go(n)}
              >
                {n}
              </button>
            ))}
          <button
            aria-label="Page suivante"
            disabled={page === pages}
            onClick={() => go(page + 1)}
          >
            <ChevronRight />
          </button>
        </div>
      )}
    </>
  );
}
