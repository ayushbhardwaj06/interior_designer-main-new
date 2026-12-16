import { QueryClient } from "@tanstack/react-query";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly body?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const shouldRetry = (failCount: number, error: Error): boolean => {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
    return false;
  }

  if (error instanceof ApiError && error.status === 429) {
    return failCount < 2;
  }

  return failCount < 3;
};

const retryDelay = (attemptIndex: number): number => {
  const base = 1000 * 2 ** attemptIndex;
  const jitter = Math.random() * 250;
  return Math.min(base + jitter, 30_000);
};

export function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Data is fresh for 30s → no refetch on every mount
        staleTime: 30_000,
        // Unused queries are garbage collected after 30 min
        gcTime: 30 * 60_000,
        retry: shouldRetry,
        retryDelay,
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
        refetchOnMount: "always",
        networkMode: "online",
        throwOnError: false,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}
