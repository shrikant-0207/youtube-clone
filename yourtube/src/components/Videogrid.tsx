import React, { useEffect, useState } from "react";
import { Film } from "lucide-react";
import { Button } from "./ui/button";
import Videocard, { VideoCardSkeleton } from "./videocard";
import axiosInstance from "@/lib/axiosinstance";
import { useUI } from "@/lib/UIContext";

interface VideogridProps {
  category?: string;
  sort?: "newest" | "views";
}

const PAGE_SIZE = 12;

const Videogrid = ({ category = "All", sort = "newest" }: VideogridProps) => {
  const [videos, setVideos] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const { videosVersion } = useUI();

  useEffect(() => {
    let active = true;
    const fetchVideos = async () => {
      setLoading(true);
      setError("");
      setPage(1);
      try {
        const params: Record<string, string | number> = {
          page: 1,
          limit: PAGE_SIZE,
          sort,
        };
        if (category && category !== "All") params.category = category;
        const res = await axiosInstance.get("/video/getall", { params });
        if (!active) return;

        if (Array.isArray(res.data)) {
          setVideos(res.data);
          setHasMore(false);
        } else {
          setVideos(Array.isArray(res.data?.videos) ? res.data.videos : []);
          setHasMore(Boolean(res.data?.hasMore));
        }
      } catch (err) {
        console.error(err);
        if (active) {
          setError(
            "Could not load videos. Check that the backend server is running."
          );
          setVideos([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchVideos();
    return () => {
      active = false;
    };
  }, [category, sort, videosVersion]);

  const loadMore = async () => {
    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const params: Record<string, string | number> = {
        page: nextPage,
        limit: PAGE_SIZE,
        sort,
      };
      if (category && category !== "All") params.category = category;
      const res = await axiosInstance.get("/video/getall", { params });
      const incoming = Array.isArray(res.data?.videos) ? res.data.videos : [];
      setVideos((prev) => [...prev, ...incoming]);
      setHasMore(Boolean(res.data?.hasMore));
      setPage(nextPage);
    } catch {
      // keep existing videos
    } finally {
      setLoadingMore(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
        {Array.from({ length: 8 }).map((_, i) => (
          <VideoCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-16 px-4">
        <Film className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
        <p className="text-base font-medium mb-1">Unable to load videos</p>
        <p className="text-sm text-muted-foreground">{error}</p>
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <div className="text-center py-16 px-4">
        <Film className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
        <p className="text-base font-medium mb-1">
          {category !== "All"
            ? `No videos in "${category}" yet`
            : "No videos uploaded yet"}
        </p>
        <p className="text-sm text-muted-foreground">
          {category !== "All"
            ? "Try another category or upload a new video."
            : "Sign in and click Create to upload your first video."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
        {videos.map((video) => (
          <Videocard key={video._id} video={video} />
        ))}
      </div>

      {hasMore && (
        <div className="flex justify-center pb-4">
          <Button
            variant="outline"
            className="rounded-full px-6"
            onClick={loadMore}
            disabled={loadingMore}
          >
            {loadingMore ? "Loading..." : "Load more videos"}
          </Button>
        </div>
      )}
    </div>
  );
};

export default Videogrid;
