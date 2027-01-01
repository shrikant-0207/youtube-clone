import React, { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { ListVideo, Lock, Play, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import axiosInstance from "@/lib/axiosinstance";
import { useUser } from "@/lib/AuthContext";
import { useUI } from "@/lib/UIContext";
import { getMediaUrl } from "@/lib/format";

function PlaylistCard({ playlist }: { playlist: any }) {
  const firstVid = playlist.videos?.[0];
  const coverThumb = getMediaUrl(firstVid?.thumbnail);
  const coverVideo = getMediaUrl(firstVid?.filepath);
  const count = playlist.videos?.length || 0;
  const ownerName =
    playlist.owner?.channelname || playlist.owner?.name || "Channel";

  return (
    <Link href={`/playlists/${playlist._id}`} className="group block min-w-0">
      <div className="relative aspect-video rounded-xl overflow-hidden bg-muted mb-2.5">
        {coverThumb ? (
          <img
            src={coverThumb}
            alt={playlist.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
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
            <ListVideo className="w-10 h-10" />
          </div>
        )}
        <div className="absolute inset-y-0 right-0 w-2/5 bg-black/70 backdrop-blur-[2px] flex flex-col items-center justify-center text-white">
          <span className="text-lg font-bold">{count}</span>
          <ListVideo className="w-5 h-5 mt-0.5" />
        </div>
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 text-white text-sm font-medium">
          <Play className="w-4 h-4 fill-white" />
          View playlist
        </div>
      </div>

      <h3 className="font-semibold text-sm line-clamp-2 flex items-center gap-1.5">
        {!playlist.isPublic && (
          <Lock className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
        )}
        <span className="truncate">{playlist.name}</span>
      </h3>
      <p className="text-xs text-muted-foreground mt-0.5 truncate">
        {ownerName} • {count} {count === 1 ? "video" : "videos"}
      </p>
    </Link>
  );
}

export default function PlaylistsPage() {
  const { user } = useUser();
  const { setAuthModalOpen } = useUI();

  const [myPlaylists, setMyPlaylists] = useState<any[]>([]);
  const [publicPlaylists, setPublicPlaylists] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadPlaylists = async () => {
    setLoading(true);
    try {
      const [pubRes, mineRes] = await Promise.all([
        axiosInstance.get("/playlist/all"),
        user?._id
          ? axiosInstance.get(`/playlist/user/${user._id}`)
          : Promise.resolve({ data: [] }),
      ]);
      setPublicPlaylists(Array.isArray(pubRes.data) ? pubRes.data : []);
      setMyPlaylists(Array.isArray(mineRes.data) ? mineRes.data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlaylists();
  }, [user?._id]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const res = await axiosInstance.post("/playlist", {
        name: name.trim(),
        description: description.trim(),
        isPublic,
      });
      setMyPlaylists((prev) => [res.data, ...prev]);
      if (isPublic) setPublicPlaylists((prev) => [res.data, ...prev]);
      setName("");
      setDescription("");
      setCreateOpen(false);
      toast.success("Playlist created!");
    } catch {
      toast.error("Failed to create playlist.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Head>
        <title>Playlists - YourTube</title>
      </Head>
      <main className="p-4 md:p-6 min-w-0 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Playlists</h1>
            <p className="text-xs text-muted-foreground">
              Curated collections and custom video queues
            </p>
          </div>
          <Button
            className="rounded-full gap-1.5"
            onClick={() => (user ? setCreateOpen(true) : setAuthModalOpen(true))}
          >
            <Plus className="w-4 h-4" />
            New playlist
          </Button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-2">
                <div className="aspect-video bg-muted rounded-xl" />
                <div className="h-4 bg-muted rounded w-3/4" />
                <div className="h-3 bg-muted rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <>
            {user && myPlaylists.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-lg font-semibold">Your playlists</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {myPlaylists.map((pl) => (
                    <PlaylistCard key={pl._id} playlist={pl} />
                  ))}
                </div>
              </section>
            )}

            <section className="space-y-4">
              <h2 className="text-lg font-semibold">Community playlists</h2>
              {publicPlaylists.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No playlists available yet. Create the first one!
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {publicPlaylists.map((pl) => (
                    <PlaylistCard key={pl._id} playlist={pl} />
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Create playlist</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="new-pl-name">Name</Label>
                <Input
                  id="new-pl-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="My Awesome Playlist"
                  maxLength={100}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="new-pl-desc">Description</Label>
                <Textarea
                  id="new-pl-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="What is this playlist about?"
                  maxLength={1000}
                />
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                />
                Public (visible to everyone)
              </label>
              <DialogFooter className="gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-full"
                  onClick={() => setCreateOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" className="rounded-full" disabled={saving}>
                  {saving ? "Creating..." : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </main>
    </>
  );
}
