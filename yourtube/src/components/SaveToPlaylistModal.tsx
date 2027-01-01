import React, { useEffect, useState } from "react";
import { Check, ListPlus, Lock, Globe } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import axiosInstance from "@/lib/axiosinstance";
import { useUser } from "@/lib/AuthContext";

interface SaveToPlaylistModalProps {
  videoId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function SaveToPlaylistModal({
  videoId,
  open,
  onOpenChange,
}: SaveToPlaylistModalProps) {
  const { user } = useUser();
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!open || !user?._id) return;
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await axiosInstance.get(`/playlist/user/${user._id}`);
        if (active) setPlaylists(Array.isArray(res.data) ? res.data : []);
      } catch {
        if (active) setPlaylists([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [open, user?._id]);

  const handleToggle = async (pl: any) => {
    try {
      const res = await axiosInstance.post(`/playlist/${pl._id}/video`, {
        videoId,
      });
      const added = Boolean(res.data?.added);
      setPlaylists((prev) =>
        prev.map((item) => {
          if (item._id !== pl._id) return item;
          const current = Array.isArray(item.videos) ? item.videos : [];
          return {
            ...item,
            videos: added
              ? [...current, { _id: videoId }]
              : current.filter((v: any) => String(v._id || v) !== String(videoId)),
          };
        })
      );
      toast.success(added ? `Added to "${pl.name}"` : `Removed from "${pl.name}"`);
    } catch {
      toast.error("Could not update playlist.");
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const res = await axiosInstance.post("/playlist", {
        name: newName.trim(),
        isPublic,
        videoId,
      });
      setPlaylists((prev) => [res.data, ...prev]);
      setNewName("");
      setShowCreate(false);
      toast.success(`Created "${res.data.name}" and added video`);
    } catch {
      toast.error("Could not create playlist.");
    } finally {
      setCreating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Save video to...</DialogTitle>
        </DialogHeader>

        <div className="space-y-3 py-1">
          {loading ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              Loading playlists...
            </p>
          ) : playlists.length === 0 ? (
            <p className="text-sm text-muted-foreground py-2">
              You don&apos;t have any playlists yet.
            </p>
          ) : (
            <div className="max-h-60 overflow-y-auto space-y-1">
              {playlists.map((pl) => {
                const included = (pl.videos || []).some(
                  (v: any) => String(v._id || v) === String(videoId)
                );
                return (
                  <button
                    key={pl._id}
                    type="button"
                    onClick={() => handleToggle(pl)}
                    className="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-secondary text-left transition-colors"
                  >
                    <div
                      className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 ${
                        included
                          ? "bg-primary border-primary text-primary-foreground"
                          : "border-input"
                      }`}
                    >
                      {included && <Check className="w-3.5 h-3.5" />}
                    </div>
                    <span className="text-sm flex-1 truncate">{pl.name}</span>
                    {pl.isPublic ? (
                      <Globe className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {!showCreate ? (
            <Button
              type="button"
              variant="outline"
              className="w-full rounded-full gap-2"
              onClick={() => setShowCreate(true)}
            >
              <ListPlus className="w-4 h-4" />
              Create new playlist
            </Button>
          ) : (
            <form onSubmit={handleCreate} className="space-y-3 border-t border-border pt-3">
              <div className="space-y-1">
                <Label htmlFor="pl-name">Name</Label>
                <Input
                  id="pl-name"
                  placeholder="Enter playlist name..."
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  maxLength={100}
                  required
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                />
                Public playlist
              </label>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="rounded-full"
                  onClick={() => setShowCreate(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="rounded-full"
                  disabled={creating || !newName.trim()}
                >
                  {creating ? "Creating..." : "Create"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
