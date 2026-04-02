import { NextResponse } from "next/server";

export async function GET(request: Request){
    const { searchParams} = new URL(request.url);
    const username = searchParams.get("username");

    if(!username) return NextResponse.json({ error: "Username is required"}, { status: 400 });

    const apiKey = process.env.YOUTUBE_API_KEY;
    const apiUrl = `https://www.googleapis.com/youtube/v3/channels?part=snippet&forUsername=${username}&key=${apiKey}`;

    try {
        const response = await fetch(apiUrl);
        const data = await response.json();
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch channel data"}, { status: 500 });
    }
}