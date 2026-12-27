'use client';

const TimelineSkeleton = ({ count = 3, isTimelineView = true }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, idx) => (
        <li
          key={`timeline-skeleton-${idx}`}
          className={`${
            isTimelineView ? "flex-shrink-0 w-80 md:w-96" : "w-full"
          } my-1 md:my-0`}
        >
          <div className="min-h-[180px] p-4 md:p-5 border-2 border-dimb-dgrey-200 dark:border-dimb-dgrey-800 bg-white dark:bg-zinc-900 animate-pulse">
            {/* Kopfzeile: Datum & Badges */}
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="h-4 w-24 bg-zinc-200 dark:bg-zinc-800 rounded" />
              <div className="flex gap-2">
                <div className="h-5 w-14 bg-zinc-200 dark:bg-zinc-800 rounded-full" />
                <div className="h-5 w-16 bg-zinc-200 dark:bg-zinc-800 rounded-full" />
              </div>
            </div>
            {/* Inhalt: Titel & Beschreibung */}
            <div className="space-y-2.5">
              <div className="h-5 w-3/4 bg-zinc-200 dark:bg-zinc-800 rounded" />
              <div className="h-4 w-full bg-zinc-200 dark:bg-zinc-800 rounded" />
              <div className="h-4 w-5/6 bg-zinc-200 dark:bg-zinc-800 rounded" />
            </div>
          </div>
        </li>
      ))}
    </>
  );
};
export default TimelineSkeleton;
