"use client";
import { useState } from "react";

interface YouTubeData {
    platform: string;
    username: string;
    fullname: string;
    avatar: string;
    totalViews: number;
    avgViews: number;
    recentVideos: { id: string; title: string; views: number }[];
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
              src={ytData.avatar}
              alt={ytData.fullname}
              referrerPolicy="no-referrer"
              className="w-24 h-24 rounded-full border-4 border-gray-100 shadow-sm mb-3 object-cover"
            />
            <h3 className="text-xl font-bold">{ytData.fullname}</h3>
            <p className="text-gray-500 text-sm mb-6">{ytData.username}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 p-4 rounded-xl text-center border border-gray-100">
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">
                Total Views
              </p>
              <p className="text-lg font-bold text-gray-800">
                {(ytData.totalViews).toLocaleString("id-ID")}
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-xl text-center border border-gray-100">
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">
                Views / Video
              </p>
              <p className="text-lg font-bold text-gray-800">
                {Math.round(ytData.avgViews).toLocaleString("id-ID")}
              </p>
            </div>
          </div>
            <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3 border-b pb-2">
              5 Konten Terbaru
            </h3>
            <ul className="space-y-2">
              {ytData.recentVideos?.map((video, index) => (
                <li 
                  key={video.id || index} 
                  className="flex justify-between items-center bg-gray-50 p-2 px-3 rounded text-sm"
                >
                  <span className="text-gray-600">Video {index + 1}</span>
                  <span className="font-semibold text-gray-800">
                    {video.views.toLocaleString('id-ID')} <span className="text-xs font-normal text-gray-500">views</span>
                  </span>
                </li>
              ))}
            </ul>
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