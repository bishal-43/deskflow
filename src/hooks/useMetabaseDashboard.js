import { useCallback, useEffect, useState } from "react";
import { getSupportOperationsEmbedUrl } from "@/services/dashboardService";

/**
 * useMetabaseDashboard
 *
 * Fetches a signed Metabase embed URL from the backend and provides
 * helpers for refreshing the token when it expires.
 *
 * The backend issues short-lived JWTs, so callers can call `refresh()`
 * (or simply remount the component) to obtain a fresh URL.
 *
 * @returns {{
 *   embedUrl: string | null,
 *   isLoading: boolean,
 *   error: string | null,
 *   refresh: () => void,
 * }}
 */
export function useMetabaseDashboard() {
  const [embedUrl, setEmbedUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchEmbedUrl = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { embedUrl: url } = await getSupportOperationsEmbedUrl();
      setEmbedUrl(url);
    } catch (err) {
      const message =
        err?.message || "Unable to generate dashboard embed URL.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmbedUrl();
  }, [fetchEmbedUrl]);

  return {
    embedUrl,
    isLoading,
    error,
    /** Re-requests a fresh signed URL from the backend. */
    refresh: fetchEmbedUrl,
  };
}
