import { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Timeline from './components/Timeline';
import { useNews } from './lib/dataHooks';
import { formatDate } from './lib/helpers';
import './app/globals.css';

const DEFAULT_BASE_URL = import.meta.env.VITE_TL_API_URL;
const DEFAULT_START_YEAR = Number(import.meta.env.VITE_TL_START_Y);

function TimelineApp({ startYear }) {
    const [baseUrl, setBaseUrl] = useState(DEFAULT_BASE_URL);
    const [currentYear, setCurrentYear] = useState(() => new Date().getFullYear());
    const [selectedYear, setSelectedYear] = useState(() => new Date().getFullYear());

    useEffect(() => {
        const year = new Date().getFullYear();
        setCurrentYear(year);
        setSelectedYear(year);

        const configuredUrl = window.DIMB_TIMELINE_API_URL?.trim();
        if (configuredUrl) {
          setBaseUrl(configuredUrl.endsWith('/') ? configuredUrl : `${configuredUrl}/`);
        }
    }, []);

    const fetchURI = useMemo(
        () => `${baseUrl}${selectedYear}`,
        [baseUrl, selectedYear]
    );

    const { news, isLoading } = useNews(fetchURI);

    const items = news?.data?.dates
      ? news.data.dates.map((item) => ({
          id: item.DDATES_ID,
          date: formatDate(item.DDate),
          category: item.TDate,
          isImportant: parseInt(item.Importance, 10) >= 2,
          persons: item.Persons,
          hours: item.DWHours,
          content: (
            <>
              <h2 className="font-bold text-dimb-purple-400 text-sm md:text-base">
                {item.Title}
              </h2>
              <p>{item.ShortText}</p>
            </>
          ),
        }))
      : [];

    return (
      <Timeline
        items={items}
        isLoading={isLoading}
        selectedYear={selectedYear}
        onYearChange={setSelectedYear}
        startYear={startYear}
        currentYear={currentYear}
      />
    );
  }

  const mountEl = document.getElementById('dimb-timeline-root');
  if (mountEl) {
    const startYear = Number(mountEl.dataset.startYear) || DEFAULT_START_YEAR;
    createRoot(mountEl).render(<TimelineApp startYear={startYear} />);
  }
