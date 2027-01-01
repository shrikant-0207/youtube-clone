import React, { useEffect, useState } from "react";
import { Bell, Pencil } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import Channeldialogue from "./channeldialogue";
import { useUI } from "@/lib/UIContext";
import axiosInstance from "@/lib/axiosinstance";
import { formatSubscribers, formatViews } from "@/lib/format";

interface ChannelHeaderProps {
  channel: any;
  user: any;
  isOwner: boolean;
  onChannelUpdated?: () => void;
}

const ChannelHeader = ({
  channel,
  user,
  isOwner,
  onChannelUpdated,
}: ChannelHeaderProps) => {
  const { refreshSubscriptions } = useUI();
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscriberCount, setSubscriberCount] = useState<number>(
    channel?.subscriberCount || 0
  );
  const [isEditOpen, setIsEditOpen] = useState(false);

  const channelName = channel?.channelname || channel?.name || "Channel";
  const channelKey = String(channel?._id || channelName);
  const handle = `@${channelName.toLowerCase().replace(/[^a-z0-9]/g, "")}`;

  useEffect(() => {
    setSubscriberCount(channel?.subscriberCount || 0);
    const loadSubStatus = async () => {
      try {
        const res = await axiosInstance.get(
          `/subscription/status/${encodeURIComponent(channelKey)}`,
          { params: user?._id ? { userId: user._id } : {} }
        );
        setIsSubscribed(Boolean(res.data?.subscribed));
        setSubscriberCount(res.data?.subscriberCount || 0);
      } catch {
        // ignore
      }
    };
    if (channelKey) loadSubStatus();
  }, [channelKey, user?._id, channel?.subscriberCount]);

  const handleSubscribe = async () => {
    if (!user?._id) {
      toast.info("Sign in to subscribe to channels");
      return;
    }
    try {
      const res = await axiosInstance.post(
        `/subscription/${encodeURIComponent(channelKey)}`,
        {
          userId: user._id,
          channelName,
        }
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

  return (
    <div className="w-full">
      {/* Banner */}
      <div className="h-32 sm:h-44 md:h-52 bg-gradient-to-r from-red-500 via-rose-500 to-amber-500 rounded-b-none sm:rounded-xl sm:mx-4 sm:mt-3" />

      {/* Channel Info */}
      <div className="px-4 py-6">
        <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
          <Avatar className="w-20 h-20 md:w-28 md:h-28 border-2 border-background shrink-0">
            <AvatarImage src={channel?.image || undefined} alt={channelName} />
            <AvatarFallback className="text-2xl md:text-3xl">
              {channelName[0]?.toUpperCase() || "C"}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 min-w-0 space-y-1.5">
            <h1 className="text-2xl md:text-3xl font-bold truncate">
              {channelName}
            </h1>
            <div className="flex flex-wrap gap-x-2 gap-y-1 text-sm text-muted-foreground">
              <span>{handle}</span>
              <span>•</span>
              <span>{formatSubscribers(subscriberCount)}</span>
              <span>•</span>
              <span>
                {channel?.videoCount || 0}{" "}
                {(channel?.videoCount || 0) === 1 ? "video" : "videos"}
              </span>
              {typeof channel?.totalViews === "number" && (
                <>
                  <span>•</span>
                  <span>{formatViews(channel.totalViews)} views</span>
                </>
              )}
            </div>
            {channel?.description && (
              <p className="text-sm text-muted-foreground max-w-2xl line-clamp-2">
                {channel.description}
              </p>
            )}
          </div>

          <div className="flex gap-2 shrink-0">
            {isOwner ? (
              <Button
                variant="secondary"
                className="rounded-full gap-2"
                onClick={() => setIsEditOpen(true)}
              >
                <Pencil className="w-4 h-4" />
                Customize channel
              </Button>
            ) : (
              <Button
                onClick={handleSubscribe}
                variant={isSubscribed ? "secondary" : "default"}
                className="rounded-full px-5 gap-1.5"
              >
                {isSubscribed && <Bell className="w-4 h-4" />}
                {isSubscribed ? "Subscribed" : "Subscribe"}
              </Button>
            )}
          </div>
        </div>
      </div>

      {isOwner && (
        <Channeldialogue
          isopen={isEditOpen}
          onclose={() => {
            setIsEditOpen(false);
            onChannelUpdated?.();
          }}
          channeldata={{
            name: channelName,
            description: channel?.description || "",
          }}
          mode="edit"
        />
      )}
    </div>
  );
};

export default ChannelHeader;
