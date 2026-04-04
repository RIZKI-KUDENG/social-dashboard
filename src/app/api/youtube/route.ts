import { NextResponse } from "next/server";

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get("username");

    if (!username) {
        return NextResponse.json({ error: "Username is required" }, { status: 400 });
    }

    const apiKey = process.env.YOUTUBE_API_KEY;

    try {
        let channelApiUrl = "";
        if (username.startsWith("@")) {
            channelApiUrl = `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,contentDetails&forHandle=${username.substring(1)}&key=${apiKey}`;
        } else {
            channelApiUrl = `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,contentDetails&forUsername=${username}&key=${apiKey}`;
        }

        const channelResponse = await fetch(channelApiUrl);
        const channelData = await channelResponse.json();

        if (!channelData.items || channelData.items.length === 0) {
            return NextResponse.json({ error: "Channel tidak ditemukan" }, { status: 404 });
        }

        const channel = channelData.items[0];
        

        const uploadsPlaylistId = channel.contentDetails?.relatedPlaylists?.uploads;

        let recentVideos = [];


        if (uploadsPlaylistId) {
            const playlistApiUrl = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${uploadsPlaylistId}&maxResults=5&key=${apiKey}`;
            const playlistResponse = await fetch(playlistApiUrl);
            const playlistData = await playlistResponse.json();

            const videoIds = playlistData.items?.map((item: any) => item.snippet.resourceId.videoId).join(',');

            if (videoIds) {
                const videoApiUrl = `https://www.googleapis.com/youtube/v3/videos?part=statistics&id=${videoIds}&key=${apiKey}`;
                const videoResponse = await fetch(videoApiUrl);
                const videoData = await videoResponse.json();

                // Map data agar rapi dan mudah diolah di frontend
                recentVideos = videoData.items?.map((item: any, index: number) => ({
                    id: item.id,
                    title: playlistData.items[index]?.snippet?.title || "Video", // Opsional, untuk kemudahan UI
                    views: parseInt(item.statistics?.viewCount || "0", 10)
                })) || [];
            }
        }

        const totalViews = parseInt(channel.statistics?.viewCount || "0", 10);
        const videoCount = parseInt(channel.statistics?.videoCount || "1", 10);
        const avgViews = videoCount > 0 ? totalViews / videoCount : 0; 

        return NextResponse.json({
            platform: "YouTube",
            username: username,
            fullname: channel.snippet?.title || username,
            avatar: channel.snippet?.thumbnails?.high?.url || channel.snippet?.thumbnails?.default?.url,
            totalViews: totalViews,
            avgViews: avgViews,
            recentVideos: recentVideos
        });

    } catch (error: any) {
        return NextResponse.json({ error: "Failed to fetch channel data: " + error.message }, { status: 500 });
    }
}