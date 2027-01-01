export const BACKEND_URL = (
  process.env.BACKEND_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export function getMediaUrl(filePath?: string | null): string {
  if (!filePath) return "";
  if (filePath.startsWith("http://") || filePath.startsWith("https://")) {
    return filePath;
  }
  const normalized = filePath.replace(/\\/g, "/").replace(/^\/+/, "");
  return `${BACKEND_URL}/${normalized}`;
}

export function formatViews(count?: number | null): string {
  const n = Number(count) || 0;
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1).replace(/\.0$/, "")}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(n);
}

export function formatSubscribers(count?: number | null): string {
  const n = Number(count) || 0;
  if (n === 1) return "1 subscriber";
  return `${formatViews(n)} subscribers`;
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "";
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function getChannelKey(video: any): string {
  if (video?.uploaderId?._id) return String(video.uploaderId._id);
  if (typeof video?.uploaderId === "string" && video.uploaderId) {
    return video.uploaderId;
  }
  if (video?.uploader) return String(video.uploader);
  return String(video?.videochanel || "channel");
}

export function getChannelAvatar(video: any): string {
  if (video?.uploaderId?.image) return video.uploaderId.image;
  return "";
}

export const VIDEO_CATEGORIES = [
  "All",
  "Music",
  "Gaming",
  "Movies",
  "News",
  "Sports",
  "Technology",
  "Comedy",
  "Education",
  "Science",
  "Travel",
  "Food",
  "Fashion",
];
