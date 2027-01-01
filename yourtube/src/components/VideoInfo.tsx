import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import {
  Bell,
  Bookmark,
  BookmarkCheck,
  Download,
  ListPlus,
  Share2,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import SaveToPlaylistModal from "./SaveToPlaylistModal";
import { useUser } from "@/lib/AuthContext";
import { useUI } from "@/lib/UIContext";
import axiosInstance from "@/lib/axiosinstance";
import {
  formatSubscribers,
  formatViews,
  getChannelAvatar,
  getChannelKey,
  getMediaUrl,
} from "@/lib/format";

const VideoInfo = ({ video }: { video: any }) => {
  const { user } = useUser();
  const { refreshSubscriptions, setAuthModalOpen } = useUI();

  const [likes, setLikes] = useState<number>(video.Like || 0);
  const [dislikes, setDislikes] = useState<number>(video.dislikes || 0);
  const [views, setViews] = useState<number>(video.views || 0);
  const [isLiked, setIsLiked] = useState(false);
  const [isDisliked, setIsDisliked] = useState(false);
  const [isWatchLater, setIsWatchLater] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscriberCount, setSubscriberCount] = useState<number>(
    video.subscriberCount || 0
  );
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [playlistModalOpen, setPlaylistModalOpen] = useState(false);

  const viewedVideoRef = useRef<string | null>(null);

  const channelKey = video.channelKey || getChannelKey(video);
  const channelName =
    video?.uploaderId?.channelname || video?.videochanel || "Channel";
  const channelAvatar = getChannelAvatar(video);
  const isOwnVideo = Boolean(user?._id && String(user._id) === String(channelKey));

  useEffect(() => {
    setLikes(video.Like || 0);
    setDislikes(video.dislikes || 0);
    setViews(video.views || 0);
    setSubscriberCount(video.subscriberCount || 0);
    setIsLiked(false);
    setIsDisliked(false);
    setIsWatchLater(false);
    setIsSubscribed(false);
  }, [video._id, video.Like, video.dislikes, video.views, video.subscriberCount]);

  useEffect(() => {
    if (!video?._id || viewedVideoRef.current === video._id) return;
    viewedVideoRef.current = video._id;

    const recordView = async () => {
      try {
        if (user?._id) {
          const res = await axiosInstance.post(`/history/${video._id}`, {});
          if (typeof res.data?.views === "number") setViews(res.data.views);
        } else {
          const res = await axiosInstance.post(`/history/views/${video._id}`);
          if (typeof res.data?.views === "number") setViews(res.data.views);
        }
      } catch (err) {
        console.error("Failed to record view:", err);
      }
    };
    recordView();
  }, [video?._id, user?._id]);

  useEffect(() => {
    const loadStatuses = async () => {
      try {
        const subRes = await axiosInstance.get(
          `/subscription/status/${encodeURIComponent(channelKey)}`
        );
        setSubscriberCount(subRes.data?.subscriberCount || 0);
        setIsSubscribed(Boolean(subRes.data?.subscribed));

        if (!user?._id) return;
        const [likeRes, watchRes] = await Promise.all([
          axiosInstance.get(`/like/status/${video._id}`),
          axiosInstance.get(`/watch/status/${video._id}`),
        ]);
        setIsLiked(Boolean(likeRes.data?.liked));
        setIsDisliked(Boolean(likeRes.data?.disliked));
        setIsWatchLater(Boolean(watchRes.data?.watchlater));
      } catch (err) {
        console.error("Status fetch error:", err);
      }
    };
    if (video?._id) loadStatuses();
  }, [video?._id, user?._id, channelKey]);

  const requireAuth = (action: string) => {
    if (!user) {
      toast.info(`Sign in to ${action}`, {
        action: {
          label: "Sign in",
          onClick: () => setAuthModalOpen(true),
        },
      });
      return false;
    }
    return true;
  };

  const handleLike = async () => {
    if (!requireAuth("like this video")) return;
    try {
      const res = await axiosInstance.post(`/like/${video._id}`, {});
      setIsLiked(Boolean(res.data?.liked));
      setIsDisliked(Boolean(res.data?.disliked));
      setLikes(res.data?.likes ?? likes);
      setDislikes(res.data?.dislikes ?? dislikes);
    } catch {
      toast.error("Could not update like.");
    }
  };

  const handleDislike = async () => {
    if (!requireAuth("dislike this video")) return;
    try {
      const res = await axiosInstance.post(`/like/dislike/${video._id}`, {});
      setIsLiked(Boolean(res.data?.liked));
      setIsDisliked(Boolean(res.data?.disliked));
      setLikes(res.data?.likes ?? likes);
      setDislikes(res.data?.dislikes ?? dislikes);
    } catch {
      toast.error("Could not update dislike.");
    }
  };

  const handleWatchLater = async () => {
    if (!requireAuth("save videos to Watch later")) return;
    try {
      const res = await axiosInstance.post(`/watch/${video._id}`, {});
      const saved = Boolean(res.data?.watchlater);
      setIsWatchLater(saved);
      toast.success(saved ? "Saved to Watch later" : "Removed from Watch later");
    } catch {
      toast.error("Could not update Watch later.");
    }
  };

  const handleSubscribe = async () => {
    if (!requireAuth("subscribe to channels")) return;
    try {
      const res = await axiosInstance.post(
        `/subscription/${encodeURIComponent(channelKey)}`,
        { channelName }
      );
      setIsSubscribed(Boolean(res.data?.subscribed));
      setSubscriberCount(res.data?.subscriberCount ?? subscriberCount);
      refreshSubscriptions();
      toast.success(
        res.data?.subscribed
          ? `Subscribed to ${channelName}`
          : `Unsubscribed from ${channelName}`
      );
    } catch {
      toast.error("Could not update subscription.");
    }
  };

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard");
    } catch {
      toast.info(url);
    }
  };

  const handleDownload = () => {
    const src = getMediaUrl(video?.filepath);
    if (!src) return;
    const link = document.createElement("a");
    link.href = src;
    link.download = video?.filename || `${video?.videotitle || "video"}.mp4`;
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    link.remove();
    toast.success("Download started");
  };

  return (
    <div className="space-y-3 min-w-0">
      <h1 className="text-lg md:text-xl font-bold leading-snug break-words">
        {video.videotitle}
      </h1>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Channel + Subscribe */}
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href={`/channel/${encodeURIComponent(channelKey)}`}
            className="shrink-0"
          >
            <Avatar className="w-10 h-10">
              <AvatarImage src={channelAvatar || undefined} alt={channelName} />
              <AvatarFallback>
                {channelName[0]?.toUpperCase() || "C"}
              </AvatarFallback>
            </Avatar>
          </Link>
          <div className="min-w-0">
            <Link
              href={`/channel/${encodeURIComponent(channelKey)}`}
              className="font-semibold text-sm hover:text-blue-600 dark:hover:text-blue-400 whitespace-nowrap block"
            >
              {channelName}
            </Link>
            <p className="text-xs text-muted-foreground whitespace-nowrap">
              {formatSubscribers(subscriberCount)}
            </p>
          </div>
          {!isOwnVideo && (
            <Button
              size="sm"
              onClick={handleSubscribe}
              variant={isSubscribed ? "secondary" : "default"}
              className="ml-2 rounded-full px-4 gap-1.5 shrink-0"
            >
              {isSubscribed && <Bell className="w-3.5 h-3.5" />}
              {isSubscribed ? "Subscribed" : "Subscribe"}
            </Button>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 max-w-full">
          <div className="flex items-center bg-secondary rounded-full shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLike}
              className="rounded-l-full rounded-r-none px-3.5 h-9 hover:bg-accent gap-1.5"
            >
              <ThumbsUp
                className={`w-4 h-4 ${isLiked ? "fill-current" : ""}`}
              />
              <span className="text-sm font-medium">{formatViews(likes)}</span>
            </Button>
            <div className="w-px h-5 bg-border" />
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDislike}
              className="rounded-r-full rounded-l-none px-3.5 h-9 hover:bg-accent gap-1.5"
            >
              <ThumbsDown
                className={`w-4 h-4 ${isDisliked ? "fill-current" : ""}`}
              />
              {dislikes > 0 && (
                <span className="text-sm font-medium">
                  {formatViews(dislikes)}
                </span>
              )}
            </Button>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleShare}
            className="rounded-full h-9 px-3.5 gap-1.5 shrink-0 hover:bg-accent"
          >
            <Share2 className="w-4 h-4" />
            <span>Share</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleWatchLater}
            className="rounded-full h-9 px-3.5 gap-1.5 shrink-0 hover:bg-accent"
          >
            {isWatchLater ? (
              <BookmarkCheck className="w-4 h-4" />
            ) : (
              <Bookmark className="w-4 h-4" />
            )}
            <span>{isWatchLater ? "Saved" : "Save"}</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              if (!requireAuth("save videos to a playlist")) return;
              setPlaylistModalOpen(true);
            }}
            className="rounded-full h-9 px-3.5 gap-1.5 shrink-0 hover:bg-accent"
          >
            <ListPlus className="w-4 h-4" />
            <span>Playlist</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleDownload}
            className="rounded-full h-9 px-3.5 gap-1.5 shrink-0 hover:bg-accent"
          >
            <Download className="w-4 h-4" />
            <span>Download</span>
          </Button>
        </div>
      </div>

      {/* Description Box */}
      <div className="bg-secondary/80 rounded-xl p-3.5 text-sm">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-medium mb-1.5">
          <span>{views.toLocaleString()} views</span>
          <span>
            {video.createdAt
              ? `${formatDistanceToNow(new Date(video.createdAt))} ago`
              : "Recently"}
          </span>
          {video.category && video.category !== "All" && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-background/80 text-muted-foreground">
              #{video.category}
            </span>
          )}
        </div>

        <p
          className={`whitespace-pre-wrap text-foreground/90 leading-relaxed ${
            showFullDescription ? "" : "line-clamp-3"
          }`}
        >
          {video.description?.trim()
            ? video.description
            : "No description provided for this video."}
        </p>

        {video.description && video.description.length > 140 && (
          <button
            type="button"
            className="mt-1.5 font-semibold text-foreground hover:opacity-80"
            onClick={() => setShowFullDescription((prev) => !prev)}
          >
            {showFullDescription ? "Show less" : "...more"}
          </button>
        )}
      </div>

      <SaveToPlaylistModal
        videoId={video._id}
        open={playlistModalOpen}
        onOpenChange={setPlaylistModalOpen}
      />
    </div>
  );
};

export default VideoInfo;
