import { NextResponse } from "next/server";

async function getTiktokProfile(username: string) {
  const url = `https://tiktok-scraper2.p.rapidapi.com/user/info?user_name=${username}`;

  const apiKey = process.env.RAPIDAPI_KEY;

  if (!apiKey) throw new Error("API key not configured");

  const options = {
    method: "GET",
    headers: {
      "x-rapidapi-key": apiKey,
      "x-rapidapi-host": "tiktok-scraper2.p.rapidapi.com",
      "Content-Type": "application/json",
    },
  };
  try {
    const res = await fetch(url, options);

    if (!res.ok) {
      const text = await res.text();
      throw new Error(text);
    }
    const data = await res.text();

    const json = JSON.parse(data);
    const user = json?.userInfo?.user;

    if (!user) {
      throw new Error("User not found in response");
    }

    return {
      avatar: user.avatarLarger || user.avatarMedium || user.avatarThumb,
      secUid: user.secUid,
    };
  } catch (error) {
    console.error(error)
    throw new Error("Failed to fetch TikTok profile data");
  }
}

async function getTiktokVideos(secUid: string) {
  const url = `https://tiktok-api23.p.rapidapi.com/api/user/posts?secUid=${secUid}&count=10&cursor=0`;

  const apiKey = process.env.RAPIDAPI_KEY;

  if (!apiKey) throw new Error("API key not configured");

  const options = {
    method: "GET",
    headers: {
      "x-rapidapi-key": apiKey,
      "x-rapidapi-host": "tiktok-api23.p.rapidapi.com",
      "Content-Type": "application/json",
    },
  };
  try {
    const res = await fetch(url, options);

    if (!res.ok) {
      const text = await res.text();
      throw new Error(text);
    }
    const data = await res.text();
    const json = JSON.parse(data);

    return json;
  } catch (error) {
    console.error(error);
    throw new Error("Failed to fetch TikTok videos");
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const username = searchParams.get("username");

  if (!username) {
    return NextResponse.json(
      { error: "Username is required" },
      { status: 400 },
    );
  }

  try {
    const profile = await getTiktokProfile(username);
    const videos = await getTiktokVideos(profile.secUid);

    const totalViews = videos.data.itemList.reduce(
  (total: number, item: { stats: { playCount: number; }; }) => {
    return total + (item?.stats?.playCount || 0);
  },
  0 
);
const latestVideos = videos.data.itemList.slice(0, 5).map((item: any) => ({
    id: item.id,
    views: item.stats?.playCount || 0
}));

const avgViews = videos.data.itemList.length
  ? totalViews / videos.data.itemList.length
  : 0;

const fullname = videos.data.itemList[0]?.author?.nickname || username;

    return NextResponse.json({
      avatar: profile.avatar,
      totalViews,
      avgViews,
      username,
      fullname,
        recentVideos: latestVideos,
    });
  } catch (error: string | any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
