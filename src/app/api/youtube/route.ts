import { NextResponse } from "next/server";

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get("username");

    if (!username) {
        return NextResponse.json({ error: "Username is required" }, { status: 400 });
    }

    const apiKey = process.env.YOUTUBE_API_KEY;
    

    let apiUrl = "";
    if (username.startsWith("@")) {
        apiUrl = `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&forHandle=${username.substring(1)}&key=${apiKey}`;
    } else {
        apiUrl = `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&forUsername=${username}&key=${apiKey}`;
    }

    try {
        const response = await fetch(apiUrl);
        const data = await response.json();

        if (!data.items || data.items.length === 0) {
            return NextResponse.json({ error: "Channel tidak ditemukan" }, { status: 404 });
        }

        return NextResponse.json(data.items[0]);
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch channel data" }, { status: 500 });
    }
}