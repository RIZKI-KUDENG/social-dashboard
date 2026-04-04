import { RecentVideo } from "../types/social";

interface Props {
  videos: RecentVideo[];
}

export default function RecentVideosList({ videos }: Props) {
  if (!videos || videos.length === 0) return null;

  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-700 mb-3 border-b pb-2 mt-6">
        5 Konten Terbaru
      </h3>
      <ul className="space-y-2">
        {videos.map((video, index) => (
          <li
            key={video.id || index}
            className="flex justify-between items-center bg-gray-50 p-2 px-3 rounded text-sm"
          >
            <span className="text-gray-600">Video {index + 1}</span>
            <span className="font-semibold text-gray-800">
              {video.views.toLocaleString("id-ID")}{" "}
              <span className="text-xs font-normal text-gray-500">views</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
