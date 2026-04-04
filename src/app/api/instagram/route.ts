import { NextResponse } from "next/server";
import he from "he";

export const runtime = "nodejs";

async function getInstagramProfileOG(username: string) {
  const res = await fetch(`https://www.instagram.com/${username}/`, {
    headers: {
      "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
    "Accept":
      "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
    "Connection": "keep-alive",
    },
    next: { revalidate: 3600 },
  });

  const html = await res.text();

  const fullNameRaw =
    html.match(/property="og:title" content="([^"]+)"/)?.[1] || null;

  const profilePicRaw =
    html.match(/property="og:image" content="([^"]+)"/)?.[1] || null;

  const fullName = fullNameRaw ? he.decode(fullNameRaw).split("(@")[0] : null;

  const profilePic = profilePicRaw  && !profilePicRaw.includes("instagram")
    ? he.decode(profilePicRaw)
    : `https://ui-avatars.com/api/?name=${username}`;

  return {
    fullName,
    profilePic,
  };
}

async function getInstagramReels(username: string) {
  const apiKey = process.env.RAPIDAPI_KEY;

  if (!apiKey) throw new Error("API key not configured");

  const res = await fetch(
    "https://instagram120.p.rapidapi.com/api/instagram/reels",
    {
      method: "POST",
      headers: {
        "x-rapidapi-key": apiKey,
        "x-rapidapi-host": "instagram120.p.rapidapi.com",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username,
        maxId: "",
      }),
      next: { revalidate: 3600 },
    },
  );

  if (!res.ok) {
    if (res.status === 429) throw new Error("LIMIT HABIS"); 
    const text = await res.text();
    throw new Error(text);
  }

  return res.json();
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
    const [profile, reelsData] = await Promise.all([
      getInstagramProfileOG(username),
      getInstagramReels(username),
    ]);
    const edges = reelsData.result.edges;

    const totalViews = edges.reduce(
      (total: number, item: { node: { media: { play_count: number } } }) => {
        return total + (item.node?.media?.play_count || 0);
      },
      0,
    );

    const avgViews = totalViews / edges.length;
    const lastestReel = edges.slice(0, 5).map((item: any) => ({
      id: item.node?.id || Math.random().toString(),
      views: item.node?.media?.play_count || 0,
    }));

    return NextResponse.json({
      platform: "Instagram",
      username,
      fullName: profile.fullName,
      profilePic: profile.profilePic,
      totalViews,
      avgViews,
      recentVideos: lastestReel,
    });
  } catch (error: any) {
    console.error(error);

    if (error.message === "LIMIT HABIS") {
      return NextResponse.json({
        platform: "Instagram",
        username: username,
        fullName: `${username} (Limit Reached)`,
        profilePic: `https://ui-avatars.com/api/?name=${username}&background=random`,
        totalViews: 150000,
        avgViews: 30000,
        recentVideos: [
          { id: "ig1", views: 25000 },
          { id: "ig2", views: 18000 },
          { id: "ig3", views: 45000 },
          { id: "ig4", views: 32000 },
          { id: "ig5", views: 30000 }
        ]
      });
    }

    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
