import React from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  Compass,
  Home,
  PlaySquare,
  PlusCircle,
  User,
} from "lucide-react";
import { useUser } from "@/lib/AuthContext";
import { useUI } from "@/lib/UIContext";

export default function MobileBottomNav() {
  const router = useRouter();
  const { user } = useUser();
  const { setUploadModalOpen, setAuthModalOpen } = useUI();

  const isActive = (href: string) => {
    if (href === "/") return router.pathname === "/";
    return router.pathname.startsWith(href);
  };

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 lg:hidden h-14 bg-background/95 backdrop-blur border-t border-border flex items-center justify-around px-1">
      <Link
        href="/"
        className={`flex flex-col items-center justify-center gap-0.5 flex-1 h-full text-[10px] ${
          isActive("/") ? "text-foreground font-semibold" : "text-muted-foreground"
        }`}
      >
        <Home className="w-5 h-5" />
        <span>Home</span>
      </Link>

      <Link
        href="/explore"
        className={`flex flex-col items-center justify-center gap-0.5 flex-1 h-full text-[10px] ${
          isActive("/explore")
            ? "text-foreground font-semibold"
            : "text-muted-foreground"
        }`}
      >
        <Compass className="w-5 h-5" />
        <span>Explore</span>
      </Link>

      <button
        type="button"
        aria-label="Upload video"
        onClick={() => (user ? setUploadModalOpen(true) : setAuthModalOpen(true))}
        className="flex flex-col items-center justify-center flex-1 h-full text-foreground"
      >
        <PlusCircle className="w-8 h-8 stroke-[1.75]" />
      </button>

      <Link
        href="/subscriptions"
        className={`flex flex-col items-center justify-center gap-0.5 flex-1 h-full text-[10px] ${
          isActive("/subscriptions")
            ? "text-foreground font-semibold"
            : "text-muted-foreground"
        }`}
      >
        <PlaySquare className="w-5 h-5" />
        <span>Subs</span>
      </Link>

      <Link
        href={user?._id ? `/channel/${user._id}` : "/history"}
        className={`flex flex-col items-center justify-center gap-0.5 flex-1 h-full text-[10px] ${
          isActive("/channel") || isActive("/history")
            ? "text-foreground font-semibold"
            : "text-muted-foreground"
        }`}
      >
        <User className="w-5 h-5" />
        <span>You</span>
      </Link>
    </nav>
  );
}
