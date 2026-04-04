import { useState } from "react";

export function useSocialFetch<T>(platformEndpoint: "youtube" | "tiktok" | "instagram") {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchData = async (username: string) => {
    if (!username.trim()) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/${platformEndpoint}?username=${username}`);
      const result = await response.json();

      if (!response.ok) {
        setError(result.error || `Gagal mengambil data ${platformEndpoint}`);
        setData(null);
      } else {
        setData(result);
      }
    } catch (err) {
      setError("Terjadi kesalahan jaringan.");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, fetchData };
}