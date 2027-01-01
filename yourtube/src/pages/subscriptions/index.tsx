import React, { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { PlaySquare } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import Videocard, { VideoCardSkeleton } from "@/components/videocard";
import { useUser } from "@/lib/AuthContext";
import { useUI } from "@/lib/UIContext";
import axiosInstance from "@/lib/axiosinstance";

export default function SubscriptionsPage() {
  const { user, authReady } = useUser();
  const { subscriptionsVersion, setAuthModalOpen } = useUI();

  const [channels, setChannels] = useState<any[]>([]);
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authReady) return;
    if (!user?._id) {
      setChannels([]);
      setVideos([]);
      setLoading(false);
      return;
    }

    let active = true;
    const loadFeed = async () => {
      setLoading(true);
      try {
        const [subsRes, feedRes] = await Promise.all([
          axiosInstance.get(`/subscription/user/${user._id}`),
          axiosInstance.get(`/subscription/feed/${user._id}`),
        ]);
        if (active) {
          setChannels(Array.isArray(subsRes.data) ? subsRes.data : []);
          setVideos(Array.isArray(feedRes.data) ? feedRes.data : []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadFeed();
    return () => {
      active = false;
    };
  }, [user?._id, authReady, subscriptionsVersion]);

  return (
    <>
      <Head>
        <title>Subscriptions - YourTube</title>
      </Head>
      <main className="p-4 md:p-6 min-w-0">
        <h1 className="text-2xl font-bold mb-6">Subscriptions</h1>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <VideoCardSkeleton key={i} />
            ))}
          </div>
        ) : !user ? (
          <div className="text-center py-16 px-4">
            <PlaySquare className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">
              Don&apos;t miss new videos
            </h2>
            <p className="text-sm text-muted-foreground mb-5">
              Sign in to see updates from your favorite channels.
            </p>
            <Button className="rounded-full" onClick={() => setAuthModalOpen(true)}>
              Sign in
            </Button>
          </div>
        ) : channels.length === 0 ? (
          <div className="text-center py-16 px-4">
            <PlaySquare className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">
              No subscriptions yet
            </h2>
            <p className="text-sm text-muted-foreground mb-5">
              Subscribe to channels while watching videos to build your feed.
            </p>
            <Link href="/">
              <Button variant="outline" className="rounded-full">
                Browse videos
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
              {channels.map((sub) => {
                const name =
                  sub.channelId?.channelname ||
                  sub.channelId?.name ||
                  sub.channelName ||
                  "Channel";
                return (
                  <Link
                    key={sub._id}
                    href={`/channel/${encodeURIComponent(sub.channelKey)}`}
                    className="flex flex-col items-center gap-1.5 shrink-0 w-20 group"
                  >
                    <Avatar className="w-14 h-14 group-hover:ring-2 ring-primary transition-all">
                      <AvatarImage src={sub.channelId?.image || undefined} />
                      <AvatarFallback>
                        {name[0]?.toUpperCase() || "C"}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-xs text-center truncate w-full">
                      {name}
                    </span>
                  </Link>
                );
              })}
            </div>

            {videos.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Your subscribed channels haven&apos;t uploaded any videos yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
                {videos.map((video) => (
                  <Videocard key={video._id} video={video} />
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </>
  );
}
