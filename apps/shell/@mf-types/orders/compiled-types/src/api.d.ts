export declare const api: import("openapi-fetch").Client<import("@jawagsac/api").paths, `${string}/${string}`>;
export interface QueryState<T> {
    data: T | undefined;
    error: string | undefined;
    loading: boolean;
    retry: () => void;
}
/**
 * Runs `load` whenever `key` changes and keeps the latest result. Requests
 * for an outdated key are aborted, so a slow response never overwrites a newer
 * one. It is loading until the result for the current key arrives.
 */
export declare function useQuery<T>(key: string, load: (signal: AbortSignal) => Promise<T>): QueryState<T>;
