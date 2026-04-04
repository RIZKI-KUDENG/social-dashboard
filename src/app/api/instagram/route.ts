import { NextResponse } from "next/server";


export const runtime = "nodejs";

async function getInstagramProfileOG(username: string) {
  const url = 'https://instagram120.p.rapidapi.com/api/instagram/userInfo';
  const apiKey = process.env.RAPIDAPI_KEY;

  if (!apiKey) throw new Error("API key not configured");
  const options = {
    method: 'POST',
    headers: {
      'x-rapidapi-key': apiKey,
      'x-rapidapi-host': 'instagram120.p.rapidapi.com',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ username }),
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
    
    const user = json.result[0].user;
    

    const picUrl = user.hd_profile_pic_versions && user.hd_profile_pic_versions.length > 0 
      ? user.hd_profile_pic_versions[0].url 
      : user.profile_pic_url;

    let finalProfilePic = picUrl;
    try {
      const imgRes = await fetch(picUrl);
      if (imgRes.ok) {
        const arrayBuffer = await imgRes.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const base64 = buffer.toString('base64');
        const mimeType = imgRes.headers.get('content-type') || 'image/jpeg';
        
        finalProfilePic = `data:${mimeType};base64,${base64}`;
      }
    } catch (imgError) {
      console.error("Gagal mendownload gambar untuk base64:", imgError);
    }

    return {
      fullName: user.full_name,
      profilePic: finalProfilePic,
    }

  } catch(error: any) {
    console.error(error);
    if (error.message === "LIMIT HABIS") throw error; 
    throw new Error("Failed to fetch Instagram profile data");
  }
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
