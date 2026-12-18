import React from 'react';

export function CardSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="saas-card p-6 space-y-3" aria-busy="true" aria-label="Loading content">
      <div className="app-skeleton h-4 w-1/3" />
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className={`app-skeleton h-3 ${idx === lines - 1 ? 'w-2/3' : 'w-full'}`}
        />
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="saas-card p-6 space-y-3" aria-busy="true" aria-label="Loading table">
      <div className="app-skeleton h-4 w-48 mb-4" />
      <div className="space-y-2.5">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div
            key={rIdx}
            className="grid gap-4 py-2 border-b border-[#E2E8F0]/60"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: cols }).map((__, cIdx) => (
              <div key={cIdx} className="app-skeleton h-3.5" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
