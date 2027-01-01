"use client";

import React, { useEffect, useRef } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import { getMediaUrl } from "@/lib/format";

interface VideoPlayerProps {
  video: {
    _id: string;
    videotitle: string;
    filepath: string;
    thumbnail?: string;
    filetype?: string;
  };
  autoPlay?: boolean;
  isTheater?: boolean;
  onToggleTheater?: () => void;
  onEnded?: () => void;
}

export default function VideoPlayer({
  video,
  autoPlay = false,
  isTheater = false,
  onToggleTheater,
  onEnded,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const src = getMediaUrl(video?.filepath);
  const poster = getMediaUrl(video?.thumbnail);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) ||
          target.isContentEditable)
      ) {
        return;
      }

      const el = videoRef.current;
      if (!el) return;

      switch (e.key.toLowerCase()) {
        case " ":
        case "k":
          e.preventDefault();
          if (el.paused) el.play().catch(() => {});
          else el.pause();
          break;
        case "m":
          e.preventDefault();
          el.muted = !el.muted;
          break;
        case "f":
          e.preventDefault();
          if (document.fullscreenElement) {
            document.exitFullscreen().catch(() => {});
          } else {
            el.requestFullscreen?.().catch(() => {});
          }
          break;
        case "t":
          if (onToggleTheater) {
            e.preventDefault();
            onToggleTheater();
          }
          break;
        case "arrowleft":
          e.preventDefault();
          el.currentTime = Math.max(0, el.currentTime - 5);
          break;
        case "arrowright":
          e.preventDefault();
          el.currentTime = Math.min(el.duration || 0, el.currentTime + 5);
          break;
        case "j":
          e.preventDefault();
          el.currentTime = Math.max(0, el.currentTime - 10);
          break;
        case "l":
          e.preventDefault();
          el.currentTime = Math.min(el.duration || 0, el.currentTime + 10);
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onToggleTheater]);

  return (
    <div
      className={`relative group w-full bg-black overflow-hidden shadow-sm ${
        isTheater ? "aspect-[21/9] max-h-[75vh] rounded-none" : "aspect-video rounded-xl"
      }`}
    >
      <video
        key={video._id}
        ref={videoRef}
        src={src}
        poster={poster || undefined}
        controls
        autoPlay={autoPlay}
        playsInline
        onEnded={onEnded}
        className="w-full h-full object-contain bg-black"
      >
        Your browser does not support the video tag.
      </video>

      {onToggleTheater && (
        <button
          type="button"
          onClick={onToggleTheater}
          title={isTheater ? "Default view (t)" : "Theater mode (t)"}
          aria-label={isTheater ? "Exit theater mode" : "Enter theater mode"}
          className="hidden lg:inline-flex absolute top-3 right-3 p-2 rounded-full bg-black/60 hover:bg-black/80 text-white opacity-0 group-hover:opacity-100 transition-opacity"
        >
          {isTheater ? (
            <Minimize2 className="w-4 h-4" />
          ) : (
            <Maximize2 className="w-4 h-4" />
          )}
        </button>
      )}
    </div>
  );
}
