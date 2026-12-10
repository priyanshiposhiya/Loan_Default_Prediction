import { useEffect, useState } from "react";
import staticMetrics from "../data/modelMetrics.json";
import { API_BASE_URL, LOCAL_API_BASE_URL } from "../config/api";

export function useModelMetrics() {
  const [metrics, setMetrics] = useState(staticMetrics);
  const [source, setSource] = useState("snapshot");

  useEffect(() => {
    let cancelled = false;

    const endpoints = [];
    if (
      typeof window !== "undefined" &&
      (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
    ) {
      endpoints.push(`${LOCAL_API_BASE_URL}/api/models`);
    }
    endpoints.push(`${API_BASE_URL}/api/models`);

    async function fetchLiveMetrics() {
      for (const url of endpoints) {
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 2000);
          const res = await fetch(url, { signal: controller.signal });
          clearTimeout(timeoutId);

          if (!res.ok) continue;
          const data = await res.json();
          if (!cancelled && data && Array.isArray(data.models) && data.selected_model) {
            setMetrics(data);
            setSource("live");
            return;
          }
        } catch {
          // Try next endpoint or retain bundled snapshot
        }
      }
    }

    fetchLiveMetrics();
    return () => {
      cancelled = true;
    };
  }, []);

  return { metrics, source };
}
