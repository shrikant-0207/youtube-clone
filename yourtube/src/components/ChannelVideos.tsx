import { Film } from "lucide-react";
import VideoCard from "./videocard";

interface ChannelVideosProps {
  videos: any[];
  isOwner?: boolean;
  onDelete?: (videoId: string) => void;
  onEdit?: (video: any) => void;
}

export default function ChannelVideos({
  videos,
  isOwner = false,
  onDelete,
  onEdit,
}: ChannelVideosProps) {
  if (!videos || videos.length === 0) {
    return (
      <div className="text-center py-14 px-4">
        <Film className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
        <p className="font-medium mb-1">No videos uploaded yet</p>
        <p className="text-sm text-muted-foreground">
          {isOwner
            ? "Upload your first video above to start building your channel."
            : "This channel hasn't posted any videos yet."}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
      {videos.map((video) => (
        <VideoCard
          key={video._id}
          video={video}
          onDelete={isOwner ? onDelete : undefined}
          onEdit={isOwner ? onEdit : undefined}
        />
      ))}
    </div>
  );
}
