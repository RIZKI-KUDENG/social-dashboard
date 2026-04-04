"use client";
import { useState } from "react";
import { TikTokData } from "../types/social";
import RecentVideoList from "./RecentVideoList";
import { useSocialFetch } from "../hooks/useSocialHook";

export default function TikTokCard() {
  const [usernameInput, setUsernameInput] = useState("");

  const { data, loading, error, fetchData } =
    useSocialFetch<TikTokData>("tiktok");

  const fetchTikTokData = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!usernameInput.trim()) return;

    fetchData(usernameInput);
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
          value={usernameInput}
          onChange={(e) => setUsernameInput(e.target.value)}
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-black text-white px-5 py-2 rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50 font-medium"
        >
          {loading ? "Cari..." : "Cari"}
        </button>
      </form>

      {error && (
        <p className="text-red-500 text-sm text-center mb-4">{error}</p>
      )}

      {data && (
        <div className="border-t border-gray-200 pt-6 mt-2">
          <div className="flex flex-col items-center text-gray-800">
            {data.avatar ? (
              <img
                src={data.avatar}
                alt={data.username}
                referrerPolicy="no-referrer"
                className="w-24 h-24 rounded-full border-4 border-gray-100 shadow-sm mb-3 object-cover"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center mb-3">
                <span className="text-gray-500">No Image</span>
              </div>
            )}
            <h3 className="text-xl font-bold">
              {data.fullname || data.username}
            </h3>
            <p className="text-gray-500 text-sm mb-6">@{data.username}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 p-4 rounded-xl text-center border border-gray-100">
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">
                Total Views (10 Videos)
              </p>
              <p className="text-lg font-bold text-gray-800">
                {data.totalViews?.toLocaleString("id-ID") || 0}
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-xl text-center border border-gray-100">
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">
                Average Views (10 Videos)
              </p>
              <p className="text-lg font-bold text-gray-800">
                {Math.round(data.avgViews || 0).toLocaleString("id-ID")}
              </p>
            </div>
          </div>
          <RecentVideoList videos={data.recentVideos} />

          <button
            onClick={() => fetchData(usernameInput)}
            disabled={loading}
            className="w-full mt-6 bg-gray-100 text-black font-semibold py-2.5 rounded-lg hover:bg-gray-200 transition-colors flex justify-center items-center gap-2"
          >
            Refresh TikTok
          </button>
        </div>
      )}
    </div>
  );
}
