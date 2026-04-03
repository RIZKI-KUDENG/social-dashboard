"use client";
import { useState } from "react";

interface YouTubeData {
  snippet: {
    title: string;
    customUrl: string;
    thumbnails: { medium: { url: string } };
  };
  statistics: {
    viewCount: string;
    videoCount: string;
  };
}

export default function YouTubeCard() {
  const [ytUsername, setYtUsername] = useState("");
  const [ytData, setYtData] = useState<YouTubeData | null>(null);
  const [ytLoading, setYtLoading] = useState(false);
  const [ytError, setYtError] = useState("");

  const fetchYouTubeData = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!ytUsername.trim()) return;

    setYtLoading(true);
    setYtError("");

    try {
      const response = await fetch(`/api/youtube?username=${ytUsername}`);
      const data = await response.json();

      if (!response.ok) {
        setYtError(data.error || "Gagal mengambil data YouTube");
        setYtData(null);
      } else {
        setYtData(data);
      }
    } catch (err) {
      setYtError("Terjadi kesalahan jaringan.");
    } finally {
      setYtLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border-t-4 border-red-600">
      <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center gap-2">
        <span className="text-red-600 text-2xl">▶</span> YouTube Stats
      </h2>

      <form onSubmit={fetchYouTubeData} className="flex gap-2 mb-6">
        <input
          type="text"
          placeholder="Username (dengan @)"
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-500 text-gray-800"
          value={ytUsername}
          onChange={(e) => setYtUsername(e.target.value)}
        />
        <button
          type="submit"
          disabled={ytLoading}
          className="bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 font-medium"
        >
          {ytLoading ? "Cari..." : "Cari"}
        </button>
      </form>

      {ytError && <p className="text-red-500 text-sm text-center mb-4">{ytError}</p>}

      {ytData && (
        <div className="border-t border-gray-200 pt-6 mt-2">
          <div className="flex flex-col items-center text-gray-800">
            <img
              src={ytData.snippet.thumbnails.medium.url}
              alt={ytData.snippet.title}
              referrerPolicy="no-referrer"
              className="w-24 h-24 rounded-full border-4 border-gray-100 shadow-sm mb-3 object-cover"
            />
            <h3 className="text-xl font-bold">{ytData.snippet.title}</h3>
            <p className="text-gray-500 text-sm mb-6">{ytData.snippet.customUrl}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 p-4 rounded-xl text-center border border-gray-100">
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">
                Total Views
              </p>
              <p className="text-lg font-bold text-gray-800">
                {parseInt(ytData.statistics.viewCount).toLocaleString("id-ID")}
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-xl text-center border border-gray-100">
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">
                Views / Video
              </p>
              <p className="text-lg font-bold text-gray-800">
                {parseInt(ytData.statistics.videoCount) > 0
                  ? Math.round(
                      parseInt(ytData.statistics.viewCount) / parseInt(ytData.statistics.videoCount)
                    ).toLocaleString("id-ID")
                  : 0}
              </p>
            </div>
          </div>

          <button
            onClick={() => fetchYouTubeData()}
            disabled={ytLoading}
            className="w-full mt-6 bg-red-50 text-red-600 font-semibold py-2.5 rounded-lg hover:bg-red-100 transition-colors flex justify-center items-center gap-2"
          >
            Refresh YouTube
          </button>
        </div>
      )}
    </div>
  );
}