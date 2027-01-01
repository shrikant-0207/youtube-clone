import React from "react";
import { useRouter } from "next/router";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import VideoUploader from "./VideoUploader";
import { useUser } from "@/lib/AuthContext";
import { useUI } from "@/lib/UIContext";

const UploadModal = () => {
  const { user } = useUser();
  const { isUploadModalOpen, setUploadModalOpen, refreshVideos } = useUI();
  const router = useRouter();

  if (!user) return null;

  return (
    <Dialog open={isUploadModalOpen} onOpenChange={setUploadModalOpen}>
      <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Upload video</DialogTitle>
        </DialogHeader>
        <VideoUploader
          channelId={user._id}
          channelName={user.channelname || user.name || "Channel"}
          onUploadSuccess={(uploadedVideo) => {
            refreshVideos();
            setUploadModalOpen(false);
            if (uploadedVideo?._id) {
              router.push(`/watch/${uploadedVideo._id}`);
            }
          }}
        />
      </DialogContent>
    </Dialog>
  );
};

export default UploadModal;
