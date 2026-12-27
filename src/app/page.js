'use client';

import { useEffect, useState, useMemo } from 'react';
import Timeline from '../components/Timeline';
import { useNews } from "../lib/dataHooks";
import { formatDate } from "../lib/helpers";

const DEFAULT_BASE_URL = process.env.NEXT_PUBLIC_TL_API_URL;
const START_YEAR = process.env.NEXT_PUBLIC_TL_START_Y;
const FALLBACK_YEAR = 2026; // Placeholder fpr prerenderer/SSR

export default function Home() {
  const [baseUrl, setBaseUrl] = useState(DEFAULT_BASE_URL);
  const [currentYear, setCurrentYear] = useState(FALLBACK_YEAR);
  const [selectedYear, setSelectedYear] = useState(FALLBACK_YEAR);

  useEffect(() => {
    const actualYear = new Date().getFullYear();
    setCurrentYear(actualYear);
    setSelectedYear(actualYear);

    const windowUrl = window.DIMB_TIMELINE_API_URL?.trim();
    if (windowUrl) {
        console.log('%cLoaded timeline data from user defined API URL.', 'color: #22c55e; font-weight: bold;');
        setBaseUrl(windowUrl.endsWith('/') ? windowUrl : `${windowUrl}/`);
    } else {
        console.log('%cLoaded timeline data from default API URL.', 'color: #b45309; font-weight: bold;');
    }
  }, []);

  const fetchURI = useMemo(() => {
    return selectedYear === currentYear ? baseUrl : `${baseUrl}${selectedYear}`;
  }, [baseUrl, selectedYear, currentYear]);

  const { news, isLoading, isError } = useNews(fetchURI);

  const dateItems = news?.data?.dates
    ? news.data.dates.map((item) => ({
        id: item.DDATES_ID,
        date: formatDate(item.DDate),
        category: item.TDate,
        isImportant: parseInt(item.Importance, 10) >= 2,
        persons: item.Persons,
        hours: item.DWHours,
        content: (
          <>
            <h2 className="font-bold text-dimb-purple-400 dark:text-dimb-purple-100 text-sm md:text-base">
              {item.Title}
            </h2>
            <p>{item.ShortText}</p>
          </>
        ),
      }))
    : [];

  return (
    <div>
      <Timeline
        items={dateItems}
        isLoading={isLoading}
        selectedYear={selectedYear}
        onYearChange={setSelectedYear}
        startYear={START_YEAR}
        currentYear={currentYear}
      />
    </div>
  );
}