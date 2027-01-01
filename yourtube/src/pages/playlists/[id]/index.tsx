import React, { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { formatDistanceToNow } from "date-fns";
import { ListVideo, Lock, Play, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import axiosInstance from "@/lib/axiosinstance";
import { useUser } from "@/lib/AuthContext";
import { formatViews, getMediaUrl } from "@/lib/format";

export default function PlaylistDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useUser();

  const [playlist, setPlaylist] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const playlistId = typeof id === "string" ? id : "";

  useEffect(() => {
    if (!playlistId) return;
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await axiosInstance.get(`/playlist/${playlistId}`);
        if (active) setPlaylist(res.data);
      } catch {
        if (active) setPlaylist(null);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [playlistId]);

  const isOwner = Boolean(
    user?._id &&
      playlist?.owner &&
      String(user._id) === String(playlist.owner._id || playlist.owner)
  );

  const handleDeletePlaylist = async () => {
    if (!confirm("Delete this playlist permanently?")) return;
    try {
      await axiosInstance.delete(`/playlist/${playlistId}`);
      toast.success("Playlist deleted");
      router.push("/playlists");
    } catch {
      toast.error("Failed to delete playlist.");
    }
  };

  const handleRemoveVideo = async (videoId: string) => {
    try {
      await axiosInstance.post(`/playlist/${playlistId}/video`, { videoId });
      setPlaylist((prev: any) => ({
        ...prev,
        videos: prev.videos.filter((v: any) => v._id !== videoId),
      }));
      toast.success("Removed from playlist");
    } catch {
      toast.error("Failed to remove video.");
    }
  };

  if (loading) {
    return <main className="p-6 text-sm text-muted-foreground">Loading playlist...</main>;
  }

  if (!playlist) {
    return (
      <main className="p-10 text-center">
        <ListVideo className="w-14 h-14 mx-auto text-muted-foreground mb-3" />
        <h1 className="text-xl font-bold mb-1">Playlist not found</h1>
        <p className="text-sm text-muted-foreground mb-4">
          This playlist may be private or deleted.
        </p>
        <Link href="/playlists">
          <Button className="rounded-full">Browse playlists</Button>
        </Link>
      </main>
    );
  }

  const videos = Array.isArray(playlist.videos) ? playlist.videos : [];
  const firstVid = videos[0];
  const coverThumb = getMediaUrl(firstVid?.thumbnail);
  const coverVideo = getMediaUrl(firstVid?.filepath);
  const ownerName =
    playlist.owner?.channelname || playlist.owner?.name || "Channel";

  return (
    <>
      <Head>
        <title>{playlist.name} - YourTube</title>
      </Head>
      <main className="p-4 md:p-6 min-w-0">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left summary panel */}
          <div className="rounded-2xl bg-gradient-to-b from-secondary to-background border border-border p-5 space-y-4 h-fit lg:sticky lg:top-20">
            <div className="aspect-video rounded-xl overflow-hidden bg-muted">
              {coverThumb ? (
                <img
                  src={coverThumb}
                  alt={playlist.name}
                  className="w-full h-full object-cover"
                />
              ) : coverVideo ? (
                <video
                  src={coverVideo}
                  muted
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  <ListVideo className="w-12 h-12" />
                </div>
              )}
            </div>

            <div>
              <h1 className="text-xl font-bold flex items-center gap-2">
                {!playlist.isPublic && (
                  <Lock className="w-4 h-4 text-muted-foreground shrink-0" />
                )}
                <span>{playlist.name}</span>
              </h1>
              <div className="flex items-center gap-2 mt-2">
                <Avatar className="w-6 h-6">
                  <AvatarImage src={playlist.owner?.image || undefined} />
                  <AvatarFallback className="text-[10px]">
                    {ownerName[0]?.toUpperCase() || "C"}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium">{ownerName}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {videos.length} {videos.length === 1 ? "video" : "videos"}
              </p>
              {playlist.description && (
                <p className="text-sm text-foreground/85 mt-3 whitespace-pre-wrap">
                  {playlist.description}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {firstVid && (
                <Link href={`/watch/${firstVid._id}?list=${playlist._id}`}>
                  <Button className="rounded-full gap-1.5">
                    <Play className="w-4 h-4 fill-current" />
                    Play all
                  </Button>
                </Link>
              )}
              {isOwner && (
                <Button
                  variant="outline"
                  className="rounded-full gap-1.5 text-destructive hover:text-destructive"
                  onClick={handleDeletePlaylist}
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </Button>
              )}
            </div>
          </div>

          {/* Right video list */}
          <div className="lg:col-span-2 space-y-3 min-w-0">
            {videos.length === 0 ? (
              <div className="text-center py-14 text-sm text-muted-foreground border border-dashed border-border rounded-xl">
                This playlist has no videos yet. Open any video and click Playlist to add one!
              </div>
            ) : (
              videos.map((video: any, idx: number) => {
                const thumbSrc = getMediaUrl(video.thumbnail);
                const videoSrc = getMediaUrl(video.filepath);
                return (
                  <div
                    key={video._id}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-secondary/70 transition-colors group"
                  >
                    <span className="w-6 text-center text-xs text-muted-foreground shrink-0">
                      {idx + 1}
                    </span>
                    <Link
                      href={`/watch/${video._id}?list=${playlist._id}`}
                      className="w-36 sm:w-44 aspect-video rounded-lg overflow-hidden bg-muted shrink-0 relative block"
                    >
                      {thumbSrc ? (
                        <img
                          src={thumbSrc}
                          alt={video.videotitle}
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
                      {video.duration && (
                        <span className="absolute bottom-1 right-1 bg-black/80 text-white text-[11px] px-1 rounded">
                          {video.duration}
                        </span>
                      )}
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link href={`/watch/${video._id}?list=${playlist._id}`}>
                        <h3 className="font-medium text-sm sm:text-base line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                          {video.videotitle}
                        </h3>
                      </Link>
                      <p className="text-xs text-muted-foreground mt-1">
                        {video.uploaderId?.channelname || video.videochanel} •{" "}
                        {formatViews(video.views)} views •{" "}
                        {video.createdAt
                          ? `${formatDistanceToNow(new Date(video.createdAt))} ago`
                          : ""}
                      </p>
                    </div>
                    {isOwner && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="rounded-full shrink-0"
                        onClick={() => handleRemoveVideo(video._id)}
                        title="Remove from playlist"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </main>
    </>
  );
}
