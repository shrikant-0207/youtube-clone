"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { Pencil, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import {
  formatDuration,
  formatViews,
  getChannelAvatar,
  getChannelKey,
  getMediaUrl,
} from "@/lib/format";

interface VideoCardProps {
  video: any;
  onDelete?: (videoId: string) => void;
  onEdit?: (video: any) => void;
}

export function VideoCardSkeleton() {
  return (
    <div className="space-y-3 animate-pulse">
      <div className="aspect-video rounded-xl bg-muted" />
      <div className="flex gap-3">
        <div className="w-9 h-9 rounded-full bg-muted shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-muted rounded w-5/6" />
          <div className="h-3 bg-muted rounded w-1/2" />
          <div className="h-3 bg-muted rounded w-2/5" />
        </div>
      </div>
    </div>
  );
}

export default function VideoCard({ video, onDelete, onEdit }: VideoCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [detectedDuration, setDetectedDuration] = useState<string>(
    video?.duration || ""
  );
  const [isHovering, setIsHovering] = useState(false);

  const videoSrc = getMediaUrl(video?.filepath);
  const thumbSrc = getMediaUrl(video?.thumbnail);
  const channelKey = getChannelKey(video);
  const channelAvatar = getChannelAvatar(video);
  const channelName =
    video?.uploaderId?.channelname || video?.videochanel || "Channel";

  const handleMouseEnter = () => {
    setIsHovering(true);
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  const handleLoadedMetadata = (
    e: React.SyntheticEvent<HTMLVideoElement>
  ) => {
    if (!detectedDuration && e.currentTarget.duration) {
      setDetectedDuration(formatDuration(e.currentTarget.duration));
    }
  };

  return (
    <div className="group flex flex-col gap-3 min-w-0">
      <Link
        href={`/watch/${video?._id}`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="relative aspect-video rounded-xl overflow-hidden bg-muted block"
      >
        {thumbSrc && !isHovering ? (
          <img
            src={thumbSrc}
            alt={video?.videotitle || "Video thumbnail"}
            className="w-full h-full object-cover"
          />
        ) : (
          <video
            ref={videoRef}
            src={videoSrc}
            muted
            loop
            playsInline
            preload="metadata"
            onLoadedMetadata={handleLoadedMetadata}
            className="w-full h-full object-cover"
          />
        )}
        {detectedDuration && (
          <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs font-medium px-1.5 py-0.5 rounded">
            {detectedDuration}
          </span>
        )}
      </Link>

      <div className="flex gap-3 min-w-0 items-start">
        <Link
          href={`/channel/${encodeURIComponent(channelKey)}`}
          className="shrink-0"
        >
          <Avatar className="w-9 h-9">
            <AvatarImage src={channelAvatar || undefined} alt={channelName} />
            <AvatarFallback>
              {channelName[0]?.toUpperCase() || "C"}
            </AvatarFallback>
          </Avatar>
        </Link>

        <div className="flex-1 min-w-0">
          <Link href={`/watch/${video?._id}`}>
            <h3 className="font-medium text-sm leading-snug line-clamp-2 text-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {video?.videotitle}
            </h3>
          </Link>
          <Link
            href={`/channel/${encodeURIComponent(channelKey)}`}
            className="text-xs text-muted-foreground hover:text-foreground mt-1 block truncate"
          >
            {channelName}
          </Link>
          <p className="text-xs text-muted-foreground">
            {formatViews(video?.views)} views •{" "}
            {video?.createdAt
              ? `${formatDistanceToNow(new Date(video.createdAt))} ago`
              : "Recently"}
          </p>
        </div>

        {(onEdit || onDelete) && (
          <div className="flex items-center shrink-0">
            {onEdit && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Edit video"
                className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground"
                onClick={(e) => {
                  e.preventDefault();
                  onEdit(video);
                }}
              >
                <Pencil className="w-4 h-4" />
              </Button>
            )}
            {onDelete && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Delete video"
                className="h-8 w-8 rounded-full text-muted-foreground hover:text-destructive"
                onClick={(e) => {
                  e.preventDefault();
                  onDelete(video._id);
                }}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
