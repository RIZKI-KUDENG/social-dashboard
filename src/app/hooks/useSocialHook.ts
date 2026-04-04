import { useState } from "react";

export function useSocialFetch<T>(
  platformEndpoint: "youtube" | "tiktok" | "instagram",
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastFetchTime, setLastFetchTime] = useState<number>(0);

  const fetchData = async (username: string) => {
    if (!username.trim()) return;

    const now = Date.now();
    if (now - lastFetchTime < 60000) {
        setError("Harap tunggu 1 menit sebelum me-refresh atau mencari data kembali.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/${platformEndpoint}?username=${username}`,
      );
      const result = await response.json();

      if (!response.ok) {
        setError(result.error || `Gagal mengambil data ${platformEndpoint}`);
        setData(null);
      } else {
        setData(result);
      }
    setLastFetchTime(now);
    } catch (err) {
      setError("Terjadi kesalahan jaringan.");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, fetchData };
}
