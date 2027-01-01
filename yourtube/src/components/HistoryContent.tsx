"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { MoreVertical, Trash2, X, Clock } from "lucide-react";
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

export default function HistoryContent() {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, authReady } = useUser();
  const { setAuthModalOpen } = useUI();

  useEffect(() => {
    if (!authReady) return;
    if (!user?._id) {
      setHistory([]);
      setLoading(false);
      return;
    }

    let active = true;
    const loadHistory = async () => {
      setLoading(true);
      try {
        const res = await axiosInstance.get(`/history/${user._id}`);
        if (active) {
          setHistory(
            Array.isArray(res.data)
              ? res.data.filter((item) => item?.videoid)
              : []
          );
        }
      } catch (error) {
        console.error("Error loading history:", error);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadHistory();
    return () => {
      active = false;
    };
  }, [user?._id, authReady]);

  const handleRemoveFromHistory = async (historyId: string) => {
    try {
      await axiosInstance.delete(`/history/remove/${historyId}`);
      setHistory((prev) => prev.filter((item) => item._id !== historyId));
      toast.success("Removed from watch history");
    } catch {
      toast.error("Failed to remove item.");
    }
  };

  const handleClearAll = async () => {
    if (!user?._id) return;
    try {
      await axiosInstance.delete(`/history/clear/${user._id}`);
      setHistory([]);
      toast.success("Watch history cleared");
    } catch {
      toast.error("Failed to clear watch history.");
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
        <h2 className="text-xl font-semibold mb-2">
          Keep track of what you watch
        </h2>
        <p className="text-sm text-muted-foreground mb-5">
          Watch history isn&apos;t viewable when signed out.
        </p>
        <Button className="rounded-full" onClick={() => setAuthModalOpen(true)}>
          Sign in
        </Button>
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="text-center py-16 px-4">
        <Clock className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold mb-2">No watch history yet</h2>
        <p className="text-sm text-muted-foreground">
          Videos you watch will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <p className="text-sm text-muted-foreground">
          {history.length} {history.length === 1 ? "video" : "videos"}
        </p>
        <Button
          variant="outline"
          size="sm"
          className="rounded-full gap-1.5"
          onClick={handleClearAll}
        >
          <Trash2 className="w-4 h-4" />
          Clear all watch history
        </Button>
      </div>

      <div className="space-y-4">
        {history.map((item) => {
          const thumbSrc = getMediaUrl(item.videoid?.thumbnail);
          const videoSrc = getMediaUrl(item.videoid?.filepath);
          return (
            <div key={item._id} className="flex gap-3 sm:gap-4 group min-w-0">
              <Link
                href={`/watch/${item.videoid._id}`}
                className="shrink-0 w-36 sm:w-44 aspect-video bg-muted rounded-lg overflow-hidden relative block"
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
                <Link href={`/watch/${item.videoid._id}`}>
                  <h3 className="font-medium text-sm sm:text-base line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 mb-1">
                    {item.videoid.videotitle}
                  </h3>
                </Link>
                <p className="text-xs text-muted-foreground">
                  {item.videoid.videochanel} • {formatViews(item.videoid.views)}{" "}
                  views
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Watched{" "}
                  {item.updatedAt
                    ? `${formatDistanceToNow(new Date(item.updatedAt))} ago`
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
                    onClick={() => handleRemoveFromHistory(item._id)}
                  >
                    <X className="w-4 h-4 mr-2" />
                    Remove from watch history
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
