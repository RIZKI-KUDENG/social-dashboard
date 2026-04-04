"use client";
import { useState } from "react";

interface InstagramData {
  platform: string;
  username: string;
  fullName: string | null;
  profilePic: string | null;
  totalViews: number;
  avgViews: number;
    recentVideos: { id: string; views: number }[];
}

export default function InstagramCard() {
  const [igUsername, setIgUsername] = useState("");
  const [igData, setIgData] = useState<InstagramData | null>(null);
  const [igLoading, setIgLoading] = useState(false);
  const [igError, setIgError] = useState("");

  const fetchInstagramData = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!igUsername.trim()) return;

    setIgLoading(true);
    setIgError("");

    try {
      const response = await fetch(`/api/instagram?username=${igUsername}`);
      const data = await response.json();

      if (!response.ok) {
        setIgError(data.error || "Gagal mengambil data Instagram");
        setIgData(null);
      } else {
        setIgData(data);
      }
    } catch (err) {
      setIgError("Terjadi kesalahan jaringan.");
    } finally {
      setIgLoading(false);
    }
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
          value={igUsername}
          onChange={(e) => setIgUsername(e.target.value)}
        />
        <button
          type="submit"
          disabled={igLoading}
          className="bg-linear-to-r from-purple-500 to-pink-500 text-white px-5 py-2 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 font-medium"
        >
          {igLoading ? "Cari..." : "Cari"}
        </button>
      </form>

      {igError && <p className="text-red-500 text-sm text-center mb-4">{igError}</p>}

      {igData && (
        <div className="border-t border-gray-200 pt-6 mt-2">
          <div className="flex flex-col items-center text-gray-800">
            {igData.profilePic ? (
              <img
                src={igData.profilePic}
                alt={igData.username}
                referrerPolicy="no-referrer"
                className="w-24 h-24 rounded-full border-4 border-gray-100 shadow-sm mb-3 object-cover"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center mb-3">
                <span className="text-gray-500">No Image</span>
              </div>
            )}
            <h3 className="text-xl font-bold">{igData.fullName || igData.username}</h3>
            <p className="text-gray-500 text-sm mb-6">@{igData.username}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 p-4 rounded-xl text-center border border-gray-100">
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">
                Total Views (12 Reels)
              </p>
              <p className="text-lg font-bold text-gray-800">
                {igData.totalViews?.toLocaleString("id-ID") || 0}
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-xl text-center border border-gray-100">
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">
                Average Views (12 Reels)
              </p>
              <p className="text-lg font-bold text-gray-800">
                {Math.round(igData.avgViews || 0).toLocaleString("id-ID")}
              </p>
            </div>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3 border-b pb-2">
              5 Konten Terbaru
            </h3>
            <ul className="space-y-2">
              {igData.recentVideos?.map((video, index) => (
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
            onClick={() => fetchInstagramData()}
            disabled={igLoading}
            className="w-full mt-6 bg-pink-50 text-pink-600 font-semibold py-2.5 rounded-lg hover:bg-pink-100 transition-colors flex justify-center items-center gap-2"
          >
            Refresh Instagram
          </button>
        </div>
      )}
    </div>
  );
}