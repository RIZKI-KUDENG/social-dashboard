"use client";
import { useState } from "react";

interface TikTokData {
  avatar: string;
  totalViews: number;
  avgViews: number;
  username: string;
  fullname: string;
  recentVideos: { id: string; views: number }[];
}

export default function TikTokCard() {
  const [tkUsername, setTkUsername] = useState("");
  const [tkData, setTkData] = useState<TikTokData | null>(null);
  const [tkLoading, setTkLoading] = useState(false);
  const [tkError, setTkError] = useState("");

  const fetchTikTokData = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!tkUsername.trim()) return;

    setTkLoading(true);
    setTkError("");

    try {
      const response = await fetch(`/api/tiktok?username=${tkUsername}`);
      const data = await response.json();

      if (!response.ok) {
        setTkError(data.error || "Gagal mengambil data TikTok");
        setTkData(null);
      } else {
        setTkData(data);
      }
    } catch (err) {
      setTkError("Terjadi kesalahan jaringan.");
    } finally {
      setTkLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border-t-4 border-black">
      <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center gap-2">
        <span className="text-black text-2xl font-black">🎵</span> TikTok Stats
      </h2>

      <form onSubmit={fetchTikTokData} className="flex gap-2 mb-6">
        <input
          type="text"
          placeholder="Username (tanpa @)"
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black text-gray-800"
          value={tkUsername}
          onChange={(e) => setTkUsername(e.target.value)}
        />
        <button
          type="submit"
          disabled={tkLoading}
          className="bg-black text-white px-5 py-2 rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50 font-medium"
        >
          {tkLoading ? "Cari..." : "Cari"}
        </button>
      </form>

      {tkError && <p className="text-red-500 text-sm text-center mb-4">{tkError}</p>}

      {tkData && (
        <div className="border-t border-gray-200 pt-6 mt-2">
          <div className="flex flex-col items-center text-gray-800">
            {tkData.avatar ? (
              <img
                src={tkData.avatar}
                alt={tkData.username}
                referrerPolicy="no-referrer"
                className="w-24 h-24 rounded-full border-4 border-gray-100 shadow-sm mb-3 object-cover"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center mb-3">
                <span className="text-gray-500">No Image</span>
              </div>
            )}
            <h3 className="text-xl font-bold">{tkData.fullname || tkData.username}</h3>
            <p className="text-gray-500 text-sm mb-6">@{tkData.username}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 p-4 rounded-xl text-center border border-gray-100">
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">
                Total Views (10 Videos)
              </p>
              <p className="text-lg font-bold text-gray-800">
                {tkData.totalViews?.toLocaleString("id-ID") || 0}
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-xl text-center border border-gray-100">
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">
                Average Views (10 Videos)
              </p>
              <p className="text-lg font-bold text-gray-800">
                {Math.round(tkData.avgViews || 0).toLocaleString("id-ID")}
              </p>
            </div>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3 border-b pb-2">
              5 Konten Terbaru
            </h3>
            <ul className="space-y-2">
              {tkData.recentVideos?.map((video, index) => (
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
            onClick={() => fetchTikTokData()}
            disabled={tkLoading}
            className="w-full mt-6 bg-gray-100 text-black font-semibold py-2.5 rounded-lg hover:bg-gray-200 transition-colors flex justify-center items-center gap-2"
          >
            Refresh TikTok
          </button>
        </div>
      )}
    </div>
  );
}