import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  Clock,
  Compass,
  History,
  Home,
  ListVideo,
  PlaySquare,
  ThumbsUp,
  User,
  X,
} from "lucide-react";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import Channeldialogue from "./channeldialogue";
import { useUser } from "@/lib/AuthContext";
import { useUI } from "@/lib/UIContext";
import axiosInstance from "@/lib/axiosinstance";

interface SubItem {
  _id: string;
  channelKey: string;
  channelName: string;
  channelId?: {
    _id: string;
    name?: string;
    channelname?: string;
    image?: string;
  };
}

const Sidebar = () => {
  const { user } = useUser();
  const {
    isSidebarExpanded,
    isMobileMenuOpen,
    setMobileMenuOpen,
    subscriptionsVersion,
  } = useUI();
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [subscriptions, setSubscriptions] = useState<SubItem[]>([]);

  useEffect(() => {
    const loadSubs = async () => {
      if (!user?._id) {
        setSubscriptions([]);
        return;
      }
      try {
        const res = await axiosInstance.get(`/subscription/user/${user._id}`);
        setSubscriptions(Array.isArray(res.data) ? res.data : []);
      } catch {
        setSubscriptions([]);
      }
    };
    loadSubs();
  }, [user?._id, subscriptionsVersion]);

  const isActive = (href: string) => {
    if (href === "/") return router.pathname === "/";
    return router.pathname.startsWith(href);
  };

  const navItems = [
    { href: "/", label: "Home", icon: Home },
    { href: "/explore", label: "Explore", icon: Compass },
    { href: "/subscriptions", label: "Subscriptions", icon: PlaySquare },
  ];

  const userItems = [
    { href: "/history", label: "History", icon: History },
    { href: "/playlists", label: "Playlists", icon: ListVideo },
    { href: "/liked", label: "Liked videos", icon: ThumbsUp },
    { href: "/watch-later", label: "Watch later", icon: Clock },
  ];

  const renderLinks = (compact: boolean, onNavigate?: () => void) => (
    <nav className={compact ? "space-y-1 px-1" : "space-y-1 px-3"}>
      {navItems.map(({ href, label, icon: Icon }) => {
        const active = isActive(href);
        return (
          <Link key={href} href={href} onClick={onNavigate}>
            <div
              className={`flex items-center rounded-xl transition-colors ${
                compact
                  ? "flex-col justify-center gap-1 py-3 px-1 text-[10px]"
                  : "gap-5 px-3 py-2.5 text-sm"
              } ${
                active
                  ? "bg-secondary font-medium text-foreground"
                  : "text-foreground/90 hover:bg-secondary/70"
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="truncate">{label}</span>
            </div>
          </Link>
        );
      })}

      {!compact && (
        <>
          <div className="my-3 border-t border-border" />
          <p className="px-3 pb-1 text-sm font-semibold">You</p>
          {userItems.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link key={href} href={href} onClick={onNavigate}>
                <div
                  className={`flex items-center gap-5 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                    active
                      ? "bg-secondary font-medium text-foreground"
                      : "text-foreground/90 hover:bg-secondary/70"
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span className="truncate">{label}</span>
                </div>
              </Link>
            );
          })}

          {user && (
            <>
              {user.channelname ? (
                <Link
                  href={`/channel/${user._id}`}
                  onClick={onNavigate}
                >
                  <div
                    className={`flex items-center gap-5 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                      router.asPath === `/channel/${user._id}`
                        ? "bg-secondary font-medium text-foreground"
                        : "text-foreground/90 hover:bg-secondary/70"
                    }`}
                  >
                    <User className="w-5 h-5 shrink-0" />
                    <span className="truncate">Your channel</span>
                  </div>
                </Link>
              ) : (
                <div className="px-3 py-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full rounded-full"
                    onClick={() => setIsDialogOpen(true)}
                  >
                    Create channel
                  </Button>
                </div>
              )}

              {subscriptions.length > 0 && (
                <>
                  <div className="my-3 border-t border-border" />
                  <p className="px-3 pb-1 text-sm font-semibold">
                    Subscriptions
                  </p>
                  <div className="space-y-0.5">
                    {subscriptions.slice(0, 8).map((sub) => {
                      const label =
                        sub.channelId?.channelname ||
                        sub.channelId?.name ||
                        sub.channelName ||
                        "Channel";
                      return (
                        <Link
                          key={sub._id}
                          href={`/channel/${encodeURIComponent(sub.channelKey)}`}
                          onClick={onNavigate}
                        >
                          <div className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm hover:bg-secondary/70 transition-colors">
                            <Avatar className="w-6 h-6 shrink-0">
                              <AvatarImage
                                src={sub.channelId?.image || undefined}
                              />
                              <AvatarFallback className="text-[10px]">
                                {label[0]?.toUpperCase() || "C"}
                              </AvatarFallback>
                            </Avatar>
                            <span className="truncate">{label}</span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </>
              )}
            </>
          )}
        </>
      )}
    </nav>
  );

  return (
    <>
      {/* Desktop sticky sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto bg-background py-3 transition-all duration-200 ${
          isSidebarExpanded ? "w-60" : "w-[74px]"
        }`}
      >
        {renderLinks(!isSidebarExpanded)}
      </aside>

      {/* Mobile slide-over drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full bg-background border-r border-border overflow-y-auto py-3">
            <div className="flex items-center justify-between px-4 pb-3 mb-2 border-b border-border">
              <span className="text-lg font-bold">YourTube</span>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full"
                onClick={() => setMobileMenuOpen(false)}
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
            {renderLinks(false, () => setMobileMenuOpen(false))}
          </aside>
        </div>
      )}

      <Channeldialogue
        isopen={isDialogOpen}
        onclose={() => setIsDialogOpen(false)}
        mode="create"
      />
    </>
  );
};

export default Sidebar;
