import React, { ChangeEvent, DragEvent, useRef, useState } from "react";
import { Check, FileVideo, ImagePlus, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Progress } from "./ui/progress";
import axiosInstance from "@/lib/axiosinstance";
import { formatDuration, VIDEO_CATEGORIES } from "@/lib/format";

interface VideoUploaderProps {
  channelId?: string | string[];
  channelName?: string;
  onUploadSuccess?: (video?: any) => void;
}

const VideoUploader = ({
  channelId,
  channelName,
  onUploadSuccess,
}: VideoUploaderProps) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string>("");
  const [videoTitle, setVideoTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Technology");
  const [duration, setDuration] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const thumbInputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const captureVideoMetadataAndThumbnail = (file: File) => {
    const url = URL.createObjectURL(file);
    const vid = document.createElement("video");
    vid.preload = "metadata";
    vid.muted = true;
    vid.playsInline = true;

    vid.onloadedmetadata = () => {
      setDuration(formatDuration(vid.duration));
      // Seek to ~1s (or halfway if short) to capture a clean auto-thumbnail
      vid.currentTime = Math.min(1, (vid.duration || 1) / 2);
    };

    vid.onseeked = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = Math.min(vid.videoWidth || 640, 1280);
        canvas.height = Math.round(
          (canvas.width * (vid.videoHeight || 360)) / (vid.videoWidth || 640)
        );
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
          canvas.toBlob(
            (blob) => {
              if (blob) {
                const autoThumb = new File([blob], "thumbnail.jpg", {
                  type: "image/jpeg",
                });
                setThumbnailFile((prev) => {
                  if (prev) return prev;
                  setThumbnailPreview(URL.createObjectURL(autoThumb));
                  return autoThumb;
                });
              }
              URL.revokeObjectURL(url);
            },
            "image/jpeg",
            0.85
          );
          return;
        }
      } catch {
        // ignore canvas capture failure
      }
      URL.revokeObjectURL(url);
    };

    vid.onerror = () => URL.revokeObjectURL(url);
    vid.src = url;
  };

  const applyVideoFile = (file: File) => {
    if (!file.type.startsWith("video/")) {
      toast.error("Please upload a valid video file.");
      return;
    }
    if (file.size > 100 * 1024 * 1024) {
      toast.error("File size exceeds 100MB limit.");
      return;
    }
    setVideoFile(file);
    captureVideoMetadataAndThumbnail(file);
    if (!videoTitle) {
      setVideoTitle(file.name.replace(/\.[^/.]+$/, ""));
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) applyVideoFile(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) applyVideoFile(file);
  };

  const handleThumbnailChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file for the thumbnail.");
      return;
    }
    if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview);
    setThumbnailFile(file);
    setThumbnailPreview(URL.createObjectURL(file));
  };

  const resetForm = () => {
    if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview);
    setVideoFile(null);
    setThumbnailFile(null);
    setThumbnailPreview("");
    setVideoTitle("");
    setDescription("");
    setCategory("Technology");
    setDuration("");
    setIsUploading(false);
    setUploadProgress(0);
    setUploadComplete(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (thumbInputRef.current) thumbInputRef.current.value = "";
  };

  const cancelUpload = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      toast.info("Video upload cancelled.");
    }
    resetForm();
  };

  const handleUpload = async () => {
    if (!videoFile || !videoTitle.trim()) {
      toast.error("Please provide a video file and title.");
      return;
    }

    const formData = new FormData();
    formData.append("file", videoFile);
    if (thumbnailFile) formData.append("thumbnail", thumbnailFile);
    formData.append("videotitle", videoTitle.trim());
    formData.append("description", description.trim());
    formData.append("category", category);
    formData.append("duration", duration);
    formData.append("videochanel", channelName || "Channel");
    formData.append("uploader", String(channelId || ""));

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      setIsUploading(true);
      setUploadProgress(0);
      const res = await axiosInstance.post("/video/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        signal: controller.signal,
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const pct = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setUploadProgress(pct);
          }
        },
      });
      setUploadComplete(true);
      toast.success("Video uploaded successfully!");
      const uploaded = res.data?.video;
      resetForm();
      onUploadSuccess?.(uploaded);
    } catch (error: any) {
      if (error?.name === "CanceledError" || error?.code === "ERR_CANCELED") {
        return;
      }
      console.error("Error uploading video:", error);
      toast.error("There was an error uploading your video.");
    } finally {
      abortControllerRef.current = null;
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-secondary/50 border border-border rounded-xl p-5 space-y-4">
      {!videoFile ? (
        <div
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
            isDragging
              ? "border-blue-500 bg-blue-500/5"
              : "border-border hover:bg-secondary/80"
          }`}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <Upload className="w-10 h-10 mx-auto text-muted-foreground mb-2" />
          <p className="text-base font-medium">
            Drag and drop video files to upload
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            or click to select files
          </p>
          <p className="text-xs text-muted-foreground mt-3">
            MP4, WebM, MOV • Up to 100MB
          </p>
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="video/*"
            onChange={handleFileChange}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-background rounded-lg border border-border">
            <div className="bg-blue-500/10 p-2 rounded-md">
              <FileVideo className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">{videoFile.name}</p>
              <p className="text-xs text-muted-foreground">
                {(videoFile.size / (1024 * 1024)).toFixed(2)} MB
                {duration ? ` • ${duration}` : ""}
              </p>
            </div>
            {uploadComplete ? (
              <div className="bg-green-500/10 p-1 rounded-full">
                <Check className="w-5 h-5 text-green-600" />
              </div>
            ) : (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="rounded-full"
                onClick={cancelUpload}
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>

          <div className="space-y-3">
            <div>
              <Label htmlFor="video-title">Title (required)</Label>
              <Input
                id="video-title"
                value={videoTitle}
                onChange={(e) => setVideoTitle(e.target.value)}
                placeholder="Add a title that describes your video"
                disabled={isUploading}
                className="mt-1 bg-background"
              />
            </div>

            <div>
              <Label htmlFor="video-description">Description</Label>
              <Textarea
                id="video-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tell viewers about your video"
                rows={3}
                disabled={isUploading}
                className="mt-1 bg-background"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label htmlFor="video-category">Category</Label>
                <select
                  id="video-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  disabled={isUploading}
                  className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                >
                  {VIDEO_CATEGORIES.filter((c) => c !== "All").map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label>Thumbnail (optional)</Label>
                <div className="mt-1 flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isUploading}
                    className="gap-1.5"
                    onClick={() => thumbInputRef.current?.click()}
                  >
                    <ImagePlus className="w-4 h-4" />
                    {thumbnailFile ? "Change" : "Upload image"}
                  </Button>
                  {thumbnailPreview && (
                    <img
                      src={thumbnailPreview}
                      alt="Thumbnail preview"
                      className="h-9 w-16 object-cover rounded border border-border"
                    />
                  )}
                  <input
                    ref={thumbInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleThumbnailChange}
                  />
                </div>
              </div>
            </div>
          </div>

          {isUploading && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Uploading...</span>
                <span>{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} className="h-2" />
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={cancelUpload}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="rounded-full"
              onClick={handleUpload}
              disabled={isUploading || !videoTitle.trim()}
            >
              {isUploading ? "Uploading..." : "Upload video"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoUploader;
