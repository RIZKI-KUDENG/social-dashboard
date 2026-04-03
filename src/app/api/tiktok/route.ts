import { NextResponse } from "next/server";

async function getTiktokProfile(username: string){
    const url = `https://tiktok-scraper2.p.rapidapi.com/user/info?user_name=${username}`;

    const apiKey = process.env.RAPIDAPI_KEY;

    if (!apiKey) throw new Error("API key not configured");

    const options = {
        method: "GET",
        headers: {
            "x-rapidapi-key": apiKey,
            "x-rapidapi-host": "tiktok-scraper2.p.rapidapi.com",
            "Content-Type": "application/json",
        }
    }
    try{
        const res = await fetch(url, options);
        
        if (!res.ok) {
            const text = await res.text();
            throw new Error(text);
        }
        const data = await res.json();

        return {
            avatar: data.user.avatarLarger,
            secUid: data.user.secUid,
        };
    }catch(error){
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
        }
    }
    try{
        const res = await fetch(url, options);
        
        if (!res.ok) {
            const text = await res.text();
            throw new Error(text);
        }
        const data = await res.json();

        return data.items.map((item: any) => ({
            id: item.id,
            videoUrl: item.videoUrl,
            playCount: item.playCount,
        }));
    }catch(error){
        throw new Error("Failed to fetch TikTok videos");
    }
}

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get("username");

    if (!username) {
        return NextResponse.json({ error: "Username is required" }, { status: 400 });
    }

    try {
        const profile = await getTiktokProfile(username);
        const videos = await getTiktokVideos(profile.secUid);

        const totalViews = videos.data.itemList.reduce((total: number, item: { stats: { playCont: number; }; }) => {
            return total + item?.stats.playCont, 0
        })
        const avgViews = totalViews / videos.data.itemList.length;
        const fullname = videos.data.itemList[0].author.nickname;

        return NextResponse.json({
            avatar: profile.avatar,
            totalViews,
            avgViews,
            username,
            fullname,

        });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}


