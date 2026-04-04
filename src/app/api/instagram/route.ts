
import { NextResponse } from "next/server";
import he from "he";

export const runtime = "nodejs";

async function getInstagramProfileOG(username: string) {
  const res = await fetch(`https://www.instagram.com/${username}/`, {
    headers: {
      "User-Agent": "Mozilla/5.0",
    },
    cache: "no-store",
  });

  const html = await res.text();

  const fullNameRaw =
    html.match(/property="og:title" content="([^"]+)"/)?.[1] || null;

  const profilePicRaw =
    html.match(/property="og:image" content="([^"]+)"/)?.[1] || null;

  const fullName = fullNameRaw
    ? he.decode(fullNameRaw).split("(@")[0]
    : null;

  const profilePic = profilePicRaw
    ? he.decode(profilePicRaw)
    : null;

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
      next: { revalidate: 60 }, 
    }
  );

  if (!res.ok) {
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
      { status: 400 }
    );
  }

  try {
    const [profile, reelsData] = await Promise.all([
      getInstagramProfileOG(username),
      getInstagramReels(username),
    ]);
    const edges = reelsData.result.edges;


const totalViews = edges.reduce((total: number, item : { node: { media: { play_count: number; }; }; }) => {
  return total + (item.node?.media?.play_count || 0);
}, 0);



const avgViews = totalViews / edges.length;
const lastestReel = edges.slice(0, 5).map((item: any) => ({
    id: item.node?.id || Math.random().toString(),
    views: item.node?.media?.play_count || 0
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

    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}