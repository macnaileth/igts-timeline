import useSWR from 'swr';

export const defaultFetcher = async (...args) => {
    const res = await fetch(...args);
    if (!res.ok) {
        throw new Error(`HTTP-Fehler ${res.status} beim Laden von ${res.url}`);
    }
    return res.json();
};

export const useNews = (apiUrl, fetcher = defaultFetcher) => {
    const { data, error, isLoading } = useSWR(apiUrl ? apiUrl : null, fetcher);

    return {
        news: data,
        isLoading,
        isError: error
    };
};