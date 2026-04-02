"use client";
import { useState, useEffect } from "react";
export default function Home() {
  const [username, setUsername] = useState("");
  const [channelData, setChannelData] = useState(null);

  useEffect(() => {
    const fetchChannelData = async () => {
      const response = await fetch(`/api/youtube?chanel=${username}`);
      const data = await response.json();
      setChannelData(data);
    };

    if (username) {
      fetchChannelData();
    }
  }, [username]);
  return (
    <div>
      <input
        type="text"
        placeholder="Enter YouTube username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
    </div>
  );
}
