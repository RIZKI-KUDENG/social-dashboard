"use client";
import { useState } from "react";
import { InstagramData } from "../types/social";
import RecentVideoList from "./RecentVideoList";
import { useSocialFetch } from "../hooks/useSocialHook";

export default function InstagramCard() {
  const [usernameInput, setUsernameInput] = useState("");

  const { data, loading, error, fetchData } =
    useSocialFetch<InstagramData>("instagram");

  const fetchInstagramData = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!usernameInput.trim()) return;

    fetchData(usernameInput);
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border-t-4 border-pink-500">
      <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center gap-2">
        <span className="text-transparent bg-clip-text bg-linear-to-r from-purple-500 to-pink-500 text-2xl font-black">
          IG
        </span>{" "}
        Instagram Stats
      </h2>

      <form onSubmit={fetchInstagramData} className="flex gap-2 mb-6">
        <input
          type="text"
          placeholder="Username (tanpa @)"
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-500 text-gray-800"
          value={usernameInput}
          onChange={(e) => setUsernameInput(e.target.value)}
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-linear-to-r from-purple-500 to-pink-500 text-white px-5 py-2 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 font-medium"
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
            {data.profilePic ? (
              <img
                src={data.profilePic}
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
              {data.fullName || data.username}
            </h3>
            <p className="text-gray-500 text-sm mb-6">@{data.username}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 p-4 rounded-xl text-center border border-gray-100">
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">
                Total Views (12 Reels)
              </p>
              <p className="text-lg font-bold text-gray-800">
                {data.totalViews?.toLocaleString("id-ID") || 0}
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-xl text-center border border-gray-100">
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">
                Average Views (12 Reels)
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
            className="w-full mt-6 bg-pink-50 text-pink-600 font-semibold py-2.5 rounded-lg hover:bg-pink-100 transition-colors flex justify-center items-center gap-2"
          >
            Refresh Instagram
          </button>
        </div>
      )}
    </div>
  );
}
