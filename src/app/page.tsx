import YouTubeCard from "./components/YoutubeCard";
import InstagramCard from "./components/InstagramCard";
import TikTokCard from "./components/TikTokCard";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-10 text-gray-800">
          Social Media Dashboard
        </h1>


        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <YouTubeCard />
          <InstagramCard />
          <TikTokCard />
        </div>
      </div>
    </div>
  );
}