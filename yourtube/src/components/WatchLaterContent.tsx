"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { MoreVertical, X, Clock, Play } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import axiosInstance from "@/lib/axiosinstance";
import { useUser } from "@/lib/AuthContext";
import { useUI } from "@/lib/UIContext";
import { formatViews, getMediaUrl } from "@/lib/format";

export default function WatchLaterContent() {
  const [watchLater, setWatchLater] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, authReady } = useUser();
  const { setAuthModalOpen } = useUI();

  useEffect(() => {
    if (!authReady) return;
    if (!user?._id) {
      setWatchLater([]);
      setLoading(false);
      return;
    }

    let active = true;
    const loadWatchLater = async () => {
      setLoading(true);
      try {
        const res = await axiosInstance.get(`/watch/${user._id}`);
        if (active) {
          setWatchLater(
            Array.isArray(res.data)
              ? res.data.filter((item) => item?.videoid)
              : []
          );
        }
      } catch (error) {
        console.error("Error loading watch later:", error);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadWatchLater();
    return () => {
      active = false;
    };
  }, [user?._id, authReady]);

  const handleRemoveFromWatchLater = async (watchLaterId: string) => {
    try {
      await axiosInstance.delete(`/watch/remove/${watchLaterId}`);
      setWatchLater((prev) => prev.filter((item) => item._id !== watchLaterId));
      toast.success("Removed from Watch later");
    } catch {
      toast.error("Failed to remove from Watch later.");
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex gap-4">
            <div className="w-40 aspect-video bg-muted rounded-lg shrink-0" />
            <div className="flex-1 space-y-2 py-1">
              <div className="h-4 bg-muted rounded w-1/2" />
              <div className="h-3 bg-muted rounded w-1/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-16 px-4">
        <Clock className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold mb-2">Save videos for later</h2>
        <p className="text-sm text-muted-foreground mb-5">
          Sign in to access your Watch later playlist.
        </p>
        <Button className="rounded-full" onClick={() => setAuthModalOpen(true)}>
          Sign in
        </Button>
      </div>
    );
  }

  if (watchLater.length === 0) {
    return (
      <div className="text-center py-16 px-4">
        <Clock className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold mb-2">No videos saved</h2>
        <p className="text-sm text-muted-foreground">
          Videos you save for later will appear here.
        </p>
      </div>
    );
  }

  const firstId = watchLater[0]?.videoid?._id;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <p className="text-sm text-muted-foreground">
          {watchLater.length} {watchLater.length === 1 ? "video" : "videos"}
        </p>
        {firstId && (
          <Link href={`/watch/${firstId}?list=watch-later`}>
            <Button className="rounded-full flex items-center gap-2" size="sm">
              <Play className="w-4 h-4 fill-current" />
              Play all
            </Button>
          </Link>
        )}
      </div>

      <div className="space-y-4">
        {watchLater.map((item) => {
          const thumbSrc = getMediaUrl(item.videoid?.thumbnail);
          const videoSrc = getMediaUrl(item.videoid?.filepath);
          return (
            <div key={item._id} className="flex gap-3 sm:gap-4 group min-w-0">
              <Link
                href={`/watch/${item.videoid._id}?list=watch-later`}
                className="shrink-0 w-36 sm:w-44 aspect-video bg-muted rounded-lg overflow-hidden block"
              >
                {thumbSrc ? (
                  <img
                    src={thumbSrc}
                    alt={item.videoid.videotitle}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <video
                    src={videoSrc}
                    muted
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover"
                  />
                )}
              </Link>

              <div className="flex-1 min-w-0">
                <Link href={`/watch/${item.videoid._id}?list=watch-later`}>
                  <h3 className="font-medium text-sm sm:text-base line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 mb-1">
                    {item.videoid.videotitle}
                  </h3>
                </Link>
                <p className="text-xs text-muted-foreground">
                  {item.videoid.videochanel} • {formatViews(item.videoid.views)}{" "}
                  views
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Saved{" "}
                  {item.createdAt
                    ? `${formatDistanceToNow(new Date(item.createdAt))} ago`
                    : "recently"}
                </p>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full shrink-0 opacity-100 md:opacity-0 md:group-hover:opacity-100"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={() => handleRemoveFromWatchLater(item._id)}
                  >
                    <X className="w-4 h-4 mr-2" />
                    Remove from Watch later
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        })}
      </div>
    </div>
  );
}
