import React, { useEffect, useState } from "react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { SearchX } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import axiosInstance from "@/lib/axiosinstance";
import {
  formatDuration,
  formatViews,
  getChannelAvatar,
  getChannelKey,
  getMediaUrl,
} from "@/lib/format";

function SearchResultCard({ video }: { video: any }) {
  const [duration, setDuration] = useState<string>(video?.duration || "");
  const thumbSrc = getMediaUrl(video?.thumbnail);
  const videoSrc = getMediaUrl(video?.filepath);
  const channelKey = getChannelKey(video);
  const channelName =
    video?.uploaderId?.channelname || video?.videochanel || "Channel";
  const channelAvatar = getChannelAvatar(video);

  return (
    <div className="flex flex-col sm:flex-row gap-4 group min-w-0">
      <Link
        href={`/watch/${video._id}`}
        className="shrink-0 w-full sm:w-80 aspect-video bg-muted rounded-xl overflow-hidden relative block"
      >
        {thumbSrc ? (
          <img
            src={thumbSrc}
            alt={video.videotitle}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
          />
        ) : (
          <video
            src={videoSrc}
            muted
            playsInline
            preload="metadata"
            onLoadedMetadata={(e) => {
              if (!duration && e.currentTarget.duration) {
                setDuration(formatDuration(e.currentTarget.duration));
              }
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
          />
        )}
        {duration && (
          <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs font-medium px-1.5 py-0.5 rounded">
            {duration}
          </span>
        )}
      </Link>

      <div className="flex-1 min-w-0 py-0.5">
        <Link href={`/watch/${video._id}`}>
          <h3 className="font-medium text-lg leading-snug line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 mb-1">
            {video.videotitle}
          </h3>
        </Link>

        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2.5">
          <span>{formatViews(video.views)} views</span>
          <span>•</span>
          <span>
            {video.createdAt
              ? `${formatDistanceToNow(new Date(video.createdAt))} ago`
              : "Recently"}
          </span>
        </div>

        <Link
          href={`/channel/${encodeURIComponent(channelKey)}`}
          className="inline-flex items-center gap-2 mb-2.5 hover:text-foreground text-muted-foreground"
        >
          <Avatar className="w-6 h-6">
            <AvatarImage src={channelAvatar || undefined} alt={channelName} />
            <AvatarFallback className="text-[10px]">
              {channelName[0]?.toUpperCase() || "C"}
            </AvatarFallback>
          </Avatar>
          <span className="text-xs font-medium">{channelName}</span>
        </Link>

        {video.description && (
          <p className="text-xs text-muted-foreground line-clamp-2">
            {video.description}
          </p>
        )}
      </div>
    </div>
  );
}

const SearchResult = ({ query }: { query: string }) => {
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }

    let active = true;
    const runSearch = async () => {
      setLoading(true);
      try {
        const res = await axiosInstance.get("/video/search", {
          params: { q: trimmed },
        });
        if (active) {
          setResults(Array.isArray(res.data) ? res.data : []);
        }
      } catch (err) {
        console.error(err);
        if (active) setResults([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    runSearch();
    return () => {
      active = false;
    };
  }, [query]);

  if (!query.trim()) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">
          Enter a search term to find videos and channels.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex flex-col sm:flex-row gap-4">
            <div className="w-full sm:w-80 aspect-video bg-muted rounded-xl shrink-0" />
            <div className="flex-1 space-y-2 py-2">
              <div className="h-5 bg-muted rounded w-2/3" />
              <div className="h-3 bg-muted rounded w-1/3" />
              <div className="h-3 bg-muted rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="text-center py-16 px-4">
        <SearchX className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
        <h2 className="text-lg font-semibold mb-1">No results found</h2>
        <p className="text-sm text-muted-foreground">
          Try different keywords or check the spelling.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {results.map((video) => (
        <SearchResultCard key={video._id} video={video} />
      ))}
      <p className="text-center text-xs text-muted-foreground pt-4">
        Showing {results.length} {results.length === 1 ? "result" : "results"}{" "}
        for &ldquo;{query}&rdquo;
      </p>
    </div>
  );
};

export default SearchResult;
