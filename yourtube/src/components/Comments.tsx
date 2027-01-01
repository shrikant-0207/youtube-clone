import React, { useEffect, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import {
  MoreVertical,
  Pencil,
  SlidersHorizontal,
  ThumbsUp,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Textarea } from "./ui/textarea";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { useUser } from "@/lib/AuthContext";
import axiosInstance from "@/lib/axiosinstance";

interface CommentUser {
  _id?: string;
  name?: string;
  channelname?: string;
  image?: string;
}

interface CommentItem {
  _id: string;
  videoid: string;
  userid: string | CommentUser;
  commentbody: string;
  usercommented: string;
  userimage?: string;
  likes?: number;
  likedBy?: string[];
  commentedon: string;
}

const Comments = ({ videoId }: { videoId: string }) => {
  const { user } = useUser();
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "top">("newest");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadComments = async () => {
      if (!videoId) return;
      try {
        const res = await axiosInstance.get(`/comment/${videoId}`, {
          params: { sort: sortBy },
        });
        if (active) {
          setComments(Array.isArray(res.data) ? res.data : []);
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadComments();
    return () => {
      active = false;
    };
  }, [videoId, sortBy]);

  const handleSubmitComment = async () => {
    if (!user || !newComment.trim()) return;
    setIsSubmitting(true);
    try {
      const res = await axiosInstance.post("/comment/postcomment", {
        videoid: videoId,
        userid: user._id,
        commentbody: newComment.trim(),
        usercommented: user.channelname || user.name || "User",
        userimage: user.image || "",
      });
      if (res.data?.comment && res.data?.data) {
        setComments((prev) => [res.data.data, ...prev]);
        setNewComment("");
        toast.success("Comment posted");
      }
    } catch (error) {
      console.error("Error adding comment:", error);
      toast.error("Failed to post comment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (comment: CommentItem) => {
    setEditingCommentId(comment._id);
    setEditText(comment.commentbody);
  };

  const handleUpdateComment = async () => {
    if (!editText.trim() || !editingCommentId) return;
    try {
      const res = await axiosInstance.post(
        `/comment/editcomment/${editingCommentId}`,
        { commentbody: editText.trim() }
      );
      if (res.data) {
        setComments((prev) =>
          prev.map((c) =>
            c._id === editingCommentId
              ? { ...c, commentbody: editText.trim() }
              : c
          )
        );
        setEditingCommentId(null);
        setEditText("");
        toast.success("Comment updated");
      }
    } catch {
      toast.error("Failed to update comment.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await axiosInstance.delete(`/comment/deletecomment/${id}`);
      if (res.data?.comment) {
        setComments((prev) => prev.filter((c) => c._id !== id));
        toast.success("Comment deleted");
      }
    } catch {
      toast.error("Failed to delete comment.");
    }
  };

  const handleLikeComment = async (id: string) => {
    if (!user?._id) {
      toast.info("Sign in to like comments");
      return;
    }
    try {
      const res = await axiosInstance.post(`/comment/like/${id}`, {
        userId: user._id,
      });
      setComments((prev) =>
        prev.map((c) => {
          if (c._id !== id) return c;
          const liked = Boolean(res.data?.liked);
          const current = Array.isArray(c.likedBy) ? c.likedBy : [];
          const nextLikedBy = liked
            ? [...current, user._id]
            : current.filter((uid) => String(uid) !== String(user._id));
          return {
            ...c,
            likes: res.data?.likes ?? c.likes,
            likedBy: nextLikedBy,
          };
        })
      );
    } catch {
      toast.error("Failed to like comment.");
    }
  };

  return (
    <div className="space-y-5 pt-2">
      <div className="flex items-center gap-6">
        <h2 className="text-lg font-bold">
          {comments.length} {comments.length === 1 ? "Comment" : "Comments"}
        </h2>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-2 rounded-full">
              <SlidersHorizontal className="w-4 h-4" />
              <span>{sortBy === "top" ? "Top" : "Newest"}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem onClick={() => setSortBy("top")}>
              Top comments
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSortBy("newest")}>
              Newest first
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {user ? (
        <div className="flex gap-3">
          <Avatar className="w-10 h-10 shrink-0">
            <AvatarImage src={user.image || undefined} alt={user.name} />
            <AvatarFallback>
              {user.name?.[0]?.toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-2 min-w-0">
            <Textarea
              placeholder="Add a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              rows={2}
              className="min-h-[44px] resize-none bg-transparent border-0 border-b border-border rounded-none px-0 focus-visible:ring-0 focus-visible:border-foreground"
            />
            {newComment && (
              <div className="flex gap-2 justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  className="rounded-full"
                  onClick={() => setNewComment("")}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  className="rounded-full"
                  onClick={handleSubmitComment}
                  disabled={!newComment.trim() || isSubmitting}
                >
                  {isSubmitting ? "Posting..." : "Comment"}
                </Button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Sign in to leave a comment.
        </p>
      )}

      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2].map((i) => (
            <div key={i} className="flex gap-3">
              <div className="w-10 h-10 rounded-full bg-muted shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-32 bg-muted rounded" />
                <div className="h-3 w-3/4 bg-muted rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <p className="text-sm text-muted-foreground py-4">
          No comments yet. Be the first to comment!
        </p>
      ) : (
        <div className="space-y-5">
          {comments.map((comment) => {
            const authorObj =
              typeof comment.userid === "object" && comment.userid
                ? comment.userid
                : null;
            const authorId = authorObj?._id || String(comment.userid);
            const authorName =
              authorObj?.channelname ||
              authorObj?.name ||
              comment.usercommented ||
              "User";
            const authorImage = authorObj?.image || comment.userimage || "";
            const isOwner = Boolean(
              user?._id && String(user._id) === String(authorId)
            );
            const isLikedByMe = Boolean(
              user?._id &&
                comment.likedBy?.some(
                  (uid) => String(uid) === String(user._id)
                )
            );

            return (
              <div key={comment._id} className="flex gap-3 group">
                <Avatar className="w-9 h-9 shrink-0">
                  <AvatarImage src={authorImage || undefined} alt={authorName} />
                  <AvatarFallback>
                    {authorName[0]?.toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-medium text-xs text-foreground">
                      @{authorName.toLowerCase().replace(/\s+/g, "")}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {comment.commentedon
                        ? `${formatDistanceToNow(
                            new Date(comment.commentedon)
                          )} ago`
                        : ""}
                    </span>
                  </div>

                  {editingCommentId === comment._id ? (
                    <div className="space-y-2 mt-1">
                      <Textarea
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        rows={2}
                      />
                      <div className="flex gap-2 justify-end">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="rounded-full"
                          onClick={() => {
                            setEditingCommentId(null);
                            setEditText("");
                          }}
                        >
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          className="rounded-full"
                          onClick={handleUpdateComment}
                          disabled={!editText.trim()}
                        >
                          Save
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm whitespace-pre-wrap break-words">
                        {comment.commentbody}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2 rounded-full gap-1.5 text-muted-foreground hover:text-foreground"
                          onClick={() => handleLikeComment(comment._id)}
                        >
                          <ThumbsUp
                            className={`w-3.5 h-3.5 ${
                              isLikedByMe ? "fill-current text-foreground" : ""
                            }`}
                          />
                          {(comment.likes || 0) > 0 && (
                            <span className="text-xs">{comment.likes}</span>
                          )}
                        </Button>
                      </div>
                    </>
                  )}
                </div>

                {isOwner && editingCommentId !== comment._id && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-full opacity-100 md:opacity-0 md:group-hover:opacity-100 shrink-0"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEdit(comment)}>
                        <Pencil className="w-4 h-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={() => handleDelete(comment._id)}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Comments;
