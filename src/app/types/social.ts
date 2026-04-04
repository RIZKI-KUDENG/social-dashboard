export interface RecentVideo {
  id: string;
  views: number;
  title?: string; 
}


export interface BaseSocialData {
  username: string;
  totalViews: number;
  avgViews: number;
  recentVideos: RecentVideo[];
}

export interface YouTubeData extends BaseSocialData {
  platform: string;
  fullname: string;
  avatar: string;
}

export interface TikTokData extends BaseSocialData {
  fullname: string;
  avatar: string;
}

export interface InstagramData extends BaseSocialData {
  platform: string;
  fullName: string | null;
  profilePic: string | null;
}