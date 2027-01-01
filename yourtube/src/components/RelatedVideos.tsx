import React, { useState } from "react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { formatDuration, formatViews, getMediaUrl } from "@/lib/format";

interface RelatedVideosProps {
  videos: any[];
  currentVideoId?: string;
  listParam?: string;
}

function RelatedVideoItem({
  video,
  listParam,
}: {
  video: any;
  listParam?: string;
}) {
  const [duration, setDuration] = useState<string>(video?.duration || "");
  const thumbSrc = getMediaUrl(video?.thumbnail);
  const videoSrc = getMediaUrl(video?.filepath);
  const href = listParam
    ? `/watch/${video._id}?list=${encodeURIComponent(listParam)}`
    : `/watch/${video._id}`;

  return (
    <Link href={href} className="flex gap-2.5 group min-w-0">
      <div className="relative w-40 aspect-video bg-muted rounded-lg overflow-hidden shrink-0">
        {thumbSrc ? (
          <img
            src={thumbSrc}
            alt={video.videotitle}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
          />
        ) : (
          <video
            src={videoSrc}
            muted
            playsInline
            preload="metadata"
            onLoadedMetadata={(e) => {
              if (!duration && e.currentTarget.duration) {
                setDuration(formatDuration(e.currentTarget.duration));
              }
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
          />
        )}
        {duration && (
          <span className="absolute bottom-1 right-1 bg-black/80 text-white text-[11px] font-medium px-1 rounded">
            {duration}
          </span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-sm leading-snug line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400">
          {video.videotitle}
        </h3>
        <p className="text-xs text-muted-foreground mt-1 truncate">
          {video?.uploaderId?.channelname || video.videochanel}
        </p>
        <p className="text-xs text-muted-foreground">
          {formatViews(video.views)} views •{" "}
          {video.createdAt
            ? `${formatDistanceToNow(new Date(video.createdAt))} ago`
            : "Recently"}
        </p>
      </div>
    </Link>
  );
}

export default function RelatedVideos({
  videos,
  currentVideoId,
  listParam,
}: RelatedVideosProps) {
  const list = Array.isArray(videos)
    ? videos.filter((v) => v && v._id !== currentVideoId)
    : [];

  if (list.length === 0) {
    return (
      <div className="rounded-xl border border-border p-4 text-sm text-muted-foreground">
        No more videos to show yet. Upload another video to see recommendations here.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold text-foreground px-0.5">
        {listParam ? "Up next in playlist" : "Up next"}
      </h2>
      {list.map((video) => (
        <RelatedVideoItem key={video._id} video={video} listParam={listParam} />
      ))}
    </div>
  );
}
