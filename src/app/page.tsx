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


interface InstagramData {
  platform: string;
  username: string;
  fullName: string | null;
  profilePic: string | null;
  totalViews: number;
  avgViews: number;
}

export default function Home() {

  const [ytUsername, setYtUsername] = useState("");
  const [ytData, setYtData] = useState<YouTubeData | null>(null);
  const [ytLoading, setYtLoading] = useState(false);
  const [ytError, setYtError] = useState("");


  const [igUsername, setIgUsername] = useState("");
  const [igData, setIgData] = useState<InstagramData | null>(null);
  const [igLoading, setIgLoading] = useState(false);
  const [igError, setIgError] = useState("");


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
      console.log("Data Instagram:", data);
    } catch (err) {
      setIgError("Terjadi kesalahan jaringan.");
    } finally {
      setIgLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-10 text-gray-800">
          Social Media Dashboard
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* card yt */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border-t-4 border-red-600">
            <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center gap-2">
              <span className="text-red-600 text-2xl">▶</span> YouTube Stats
            </h2>

            <form onSubmit={fetchYouTubeData} className="flex gap-2 mb-6">
              <input
                type="text"
                placeholder="Username (contoh: @MrBeast)"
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

          {/* card Instagram */}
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
        </div>
      </div>
    </div>
  );
}