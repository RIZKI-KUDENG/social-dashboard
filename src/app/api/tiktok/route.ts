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
    next: { revalidate: 3600 },
  };
  try {
    const res = await fetch(url, options);

    if (!res.ok) {
      if (res.status === 429) throw new Error("LIMIT HABIS"); 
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
  } catch (error: string | any) {
    console.error(error);
    if (error.message === "LIMIT HABIS") throw error; // <--- Tambahkan baris ini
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
    next: { revalidate: 3600 },
  };
  try {
    const res = await fetch(url, options);

    if (!res.ok) {
      if (res.status === 500) throw  new Error("LIMIT HABIS");
      const text = await res.text();
      throw new Error(text);
    }
    const data = await res.text();
    const json = JSON.parse(data);

    return json;
  } catch (error: string | any) {
   if (error.message === "LIMIT HABIS") throw error; 
    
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
      (total: number, item: { stats: { playCount: number } }) => {
        return total + (item?.stats?.playCount || 0);
      },
      0,
    );
    const latestVideos = videos.data.itemList.slice(0, 5).map((item: any) => ({
      id: item.id,
      views: item.stats?.playCount || 0,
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
    console.error("Error di API TikTok:", error.message);
    if (error.message && error.message.includes("LIMIT HABIS")) {

      return NextResponse.json({
        avatar: `https://ui-avatars.com/api/?name=${username}&background=random`,
        totalViews: 850000,
        avgViews: 85000,
        username: username,
        fullname: `${username} (Limit Reached)`,
        recentVideos: [
          { id: "tk1", views: 150000 },
          { id: "tk2", views: 200000 },
          { id: "tk3", views: 95000 },
          { id: "tk4", views: 105000 },
          { id: "tk5", views: 300000 },
        ]
      });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
