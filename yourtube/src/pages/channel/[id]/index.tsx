import React, { useCallback, useEffect, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { format } from "date-fns";
import { toast } from "sonner";
import ChannelHeader from "@/components/ChannelHeader";
import Channeltabs from "@/components/Channeltabs";
import ChannelVideos from "@/components/ChannelVideos";
import VideoUploader from "@/components/VideoUploader";
import EditVideoModal from "@/components/EditVideoModal";
import { useUser } from "@/lib/AuthContext";
import { useUI } from "@/lib/UIContext";
import axiosInstance from "@/lib/axiosinstance";
import { formatViews } from "@/lib/format";

const ChannelPage = () => {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useUser();
  const { refreshVideos } = useUI();

  const [channel, setChannel] = useState<any>(null);
  const [videos, setVideos] = useState<any[]>([]);
  const [editingVideo, setEditingVideo] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("videos");
  const [loading, setLoading] = useState(true);

  const channelId = typeof id === "string" ? id : "";
  const isOwner = Boolean(
    user?._id && channelId && String(user._id) === String(channelId)
  );

  const loadChannel = useCallback(async () => {
    if (!channelId) return;
    setLoading(true);
    try {
      const [profileRes, videosRes] = await Promise.all([
        axiosInstance.get(`/user/${encodeURIComponent(channelId)}`),
        axiosInstance.get(`/video/channel/${encodeURIComponent(channelId)}`),
      ]);
      setChannel(profileRes.data);
      setVideos(Array.isArray(videosRes.data) ? videosRes.data : []);
    } catch (err) {
      console.error("Error fetching channel:", err);
      setChannel(null);
      setVideos([]);
    } finally {
      setLoading(false);
    }
  }, [channelId]);

  useEffect(() => {
    loadChannel();
  }, [loadChannel]);

  const handleDeleteVideo = async (videoId: string) => {
    if (!confirm("Delete this video permanently?")) return;
    try {
      await axiosInstance.delete(`/video/${videoId}`);
      setVideos((prev) => prev.filter((v) => v._id !== videoId));
      refreshVideos();
      toast.success("Video deleted");
    } catch {
      toast.error("Failed to delete video.");
    }
  };

  if (loading) {
    return (
      <main className="p-6 animate-pulse space-y-6">
        <div className="h-44 bg-muted rounded-xl" />
        <div className="flex gap-4 items-center">
          <div className="w-24 h-24 rounded-full bg-muted" />
          <div className="space-y-2 flex-1">
            <div className="h-6 bg-muted rounded w-48" />
            <div className="h-4 bg-muted rounded w-64" />
          </div>
        </div>
      </main>
    );
  }

  if (!channel) {
    return (
      <main className="p-10 text-center">
        <h1 className="text-xl font-semibold mb-2">Channel not found</h1>
        <p className="text-sm text-muted-foreground">
          This channel does not exist or has no videos yet.
        </p>
      </main>
    );
  }

  const channelName = channel.channelname || channel.name || "Channel";

  return (
    <>
      <Head>
        <title>{channelName} - YourTube</title>
      </Head>
      <main className="min-h-screen min-w-0">
        <div className="max-w-7xl mx-auto">
          <ChannelHeader
            channel={channel}
            user={user}
            isOwner={isOwner}
            onChannelUpdated={loadChannel}
          />
          <Channeltabs activeTab={activeTab} onTabChange={setActiveTab} />

          <div className="p-4 md:p-6 space-y-8">
            {isOwner && (activeTab === "home" || activeTab === "videos") && (
              <div>
                <h2 className="text-lg font-semibold mb-3">Upload a video</h2>
                <VideoUploader
                  channelId={user._id}
                  channelName={channelName}
                  onUploadSuccess={() => {
                    loadChannel();
                    refreshVideos();
                  }}
                />
              </div>
            )}

            {(activeTab === "home" || activeTab === "videos") && (
              <section>
                <h2 className="text-lg font-semibold mb-4">
                  {activeTab === "home" ? "Latest videos" : "Videos"}
                </h2>
                <ChannelVideos
                  videos={videos}
                  isOwner={isOwner}
                  onDelete={handleDeleteVideo}
                  onEdit={(vid) => setEditingVideo(vid)}
                />
              </section>
            )}

            {activeTab === "about" && (
              <section className="max-w-2xl space-y-6">
                <div>
                  <h2 className="text-lg font-semibold mb-2">Description</h2>
                  <p className="text-sm text-foreground/90 whitespace-pre-wrap">
                    {channel.description?.trim()
                      ? channel.description
                      : "This channel has not added a description yet."}
                  </p>
                </div>
                <div className="border-t border-border pt-4 space-y-2 text-sm">
                  <h3 className="font-semibold mb-2">Stats</h3>
                  <p className="text-muted-foreground">
                    Joined{" "}
                    {channel.joinedon
                      ? format(new Date(channel.joinedon), "PPP")
                      : "Recently"}
                  </p>
                  <p className="text-muted-foreground">
                    {formatViews(channel.totalViews || 0)} total views
                  </p>
                  <p className="text-muted-foreground">
                    {videos.length} {videos.length === 1 ? "video" : "videos"}
                  </p>
                </div>
              </section>
            )}
          </div>
        </div>

        <EditVideoModal
          video={editingVideo}
          onClose={() => setEditingVideo(null)}
          onSaved={(updated) => {
            setVideos((prev) =>
              prev.map((v) => (v._id === updated._id ? { ...v, ...updated } : v))
            );
            refreshVideos();
          }}
        />
      </main>
    </>
  );
};

export default ChannelPage;
