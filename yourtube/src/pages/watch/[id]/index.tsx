import React, { useEffect, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Comments from "@/components/Comments";
import RelatedVideos from "@/components/RelatedVideos";
import VideoInfo from "@/components/VideoInfo";
import Videopplayer from "@/components/Videopplayer";
import axiosInstance from "@/lib/axiosinstance";
import { useUser } from "@/lib/AuthContext";
import { useUI } from "@/lib/UIContext";
import { getMediaUrl } from "@/lib/format";

const WatchPage = () => {
  const router = useRouter();
  const { id, list } = router.query;
  const { user } = useUser();
  const { setSidebarExpanded } = useUI();

  const [video, setVideo] = useState<any>(null);
  const [relatedVideos, setRelatedVideos] = useState<any[]>([]);
  const [isTheater, setIsTheater] = useState(false);
  const [loading, setLoading] = useState(true);

  const listParam = typeof list === "string" ? list : undefined;

  // Auto-collapse sidebar on desktop for wider watch layout
  useEffect(() => {
    setSidebarExpanded(false);
    return () => setSidebarExpanded(true);
  }, [setSidebarExpanded]);

  useEffect(() => {
    if (!id || typeof id !== "string") return;

    let active = true;
    const fetchData = async () => {
      setLoading(true);
      try {
        const isCustomPlaylist =
          Boolean(listParam) &&
          listParam !== "liked" &&
          listParam !== "watch-later";

        const [videoRes, allRes] = await Promise.all([
          axiosInstance.get(`/video/${id}`),
          isCustomPlaylist
            ? axiosInstance.get(`/playlist/${listParam}`)
            : listParam && user?._id
            ? listParam === "liked"
              ? axiosInstance.get(`/like/${user._id}`)
              : listParam === "watch-later"
              ? axiosInstance.get(`/watch/${user._id}`)
              : axiosInstance.get("/video/getall")
            : axiosInstance.get("/video/getall"),
        ]);

        if (!active) return;
        setVideo(videoRes.data);

        if (isCustomPlaylist) {
          setRelatedVideos(
            Array.isArray(allRes.data?.videos) ? allRes.data.videos : []
          );
        } else {
          const rawList = Array.isArray(allRes.data) ? allRes.data : [];
          const normalized =
            listParam &&
            user?._id &&
            (listParam === "liked" || listParam === "watch-later")
              ? rawList.map((entry: any) => entry.videoid).filter(Boolean)
              : rawList;
          setRelatedVideos(normalized);
        }
      } catch (error) {
        console.error(error);
        if (active) setVideo(null);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchData();
    return () => {
      active = false;
    };
  }, [id, listParam, user?._id]);

  const handleVideoEnded = () => {
    if (!video?._id || relatedVideos.length === 0) return;
    const currentIdx = relatedVideos.findIndex((v) => v._id === video._id);
    const nextVideo =
      currentIdx >= 0 && currentIdx < relatedVideos.length - 1
        ? relatedVideos[currentIdx + 1]
        : relatedVideos.find((v) => v._id !== video._id);
    if (nextVideo && listParam) {
      router.push(`/watch/${nextVideo._id}?list=${encodeURIComponent(listParam)}`);
    }
  };

  if (loading) {
    return (
      <main className="max-w-[1600px] mx-auto p-4 md:p-6 animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="aspect-video bg-muted rounded-xl" />
            <div className="h-6 bg-muted rounded w-3/4" />
            <div className="h-12 bg-muted rounded w-full" />
          </div>
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex gap-2">
                <div className="w-40 aspect-video bg-muted rounded-lg shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-full" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (!video) {
    return (
      <main className="p-10 text-center">
        <h1 className="text-xl font-semibold mb-2">Video not found</h1>
        <p className="text-sm text-muted-foreground">
          This video may have been removed or does not exist.
        </p>
      </main>
    );
  }

  const ogImage = getMediaUrl(video.thumbnail);

  return (
    <>
      <Head>
        <title>{video.videotitle} - YourTube</title>
        <meta property="og:title" content={video.videotitle} />
        <meta
          property="og:description"
          content={video.description || `Watch on YourTube by ${video.videochanel}`}
        />
        {ogImage && <meta property="og:image" content={ogImage} />}
      </Head>

      <main className="min-w-0">
        {isTheater && (
          <div className="w-full bg-black">
            <Videopplayer
              video={video}
              autoPlay={Boolean(listParam)}
              isTheater={true}
              onToggleTheater={() => setIsTheater(false)}
              onEnded={handleVideoEnded}
            />
          </div>
        )}

        <div className="max-w-[1600px] mx-auto p-4 md:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-w-0">
            <div className="lg:col-span-2 space-y-4 min-w-0">
              {!isTheater && (
                <Videopplayer
                  video={video}
                  autoPlay={Boolean(listParam)}
                  isTheater={false}
                  onToggleTheater={() => setIsTheater(true)}
                  onEnded={handleVideoEnded}
                />
              )}
              <VideoInfo video={video} />
              <Comments videoId={String(id)} />
            </div>
            <div className="min-w-0">
              <RelatedVideos
                videos={relatedVideos}
                currentVideoId={video._id}
                listParam={listParam}
              />
            </div>
          </div>
        </div>
      </main>
    </>
  );
};

export default WatchPage;
