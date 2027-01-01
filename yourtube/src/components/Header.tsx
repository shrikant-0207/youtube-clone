import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useTheme } from "next-themes";
import {
  Bell,
  Menu,
  Mic,
  MicOff,
  Moon,
  Plus,
  Search,
  Sun,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import Channeldialogue from "./channeldialogue";
import { useUser } from "@/lib/AuthContext";
import { useUI } from "@/lib/UIContext";
import axiosInstance from "@/lib/axiosinstance";

interface Suggestion {
  _id: string;
  title: string;
  channel: string;
}

const Header = () => {
  const { user, logout } = useUser();
  const { toggleSidebar, setUploadModalOpen, setAuthModalOpen } = useUI();
  const { resolvedTheme, setTheme } = useTheme();
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await axiosInstance.get("/video/suggestions", {
          params: { q: trimmed },
        });
        setSuggestions(Array.isArray(res.data) ? res.data : []);
      } catch {
        setSuggestions([]);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setShowSuggestions(false);
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleSelectSuggestion = (title: string) => {
    setSearchQuery(title);
    setShowSuggestions(false);
    router.push(`/search?q=${encodeURIComponent(title)}`);
  };

  const handleVoiceSearch = () => {
    const win = window as any;
    const SpeechRecognition =
      win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.info("Voice search is not supported in this browser.");
      return;
    }
    try {
      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      setIsListening(true);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setSearchQuery(transcript);
        setIsListening(false);
        if (transcript.trim()) {
          router.push(`/search?q=${encodeURIComponent(transcript.trim())}`);
        }
      };
      recognition.onerror = () => {
        setIsListening(false);
        toast.error("Could not hear anything. Please try again.");
      };
      recognition.onend = () => setIsListening(false);
      recognition.start();
    } catch {
      setIsListening(false);
      toast.error("Unable to start voice search.");
    }
  };

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-2 bg-background/95 backdrop-blur px-3 md:px-4 border-b border-border/60">
      {/* Left: Menu + Brand */}
      <div className="flex items-center gap-2 md:gap-4 shrink-0">
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full"
          aria-label="Toggle navigation menu"
          onClick={toggleSidebar}
        >
          <Menu className="w-5 h-5" />
        </Button>
        <Link href="/" className="flex items-center gap-1.5">
          <div className="bg-[#ff0000] px-1.5 py-0.5 rounded-md flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
            </svg>
          </div>
          <span className="text-lg md:text-xl font-bold tracking-tight hidden sm:inline">
            YourTube
          </span>
          <span className="text-[10px] text-muted-foreground -mt-2 hidden sm:inline">
            IN
          </span>
        </Link>
      </div>

      {/* Center: Search with live autocomplete */}
      <div
        ref={searchBoxRef}
        className="relative flex-1 max-w-xl mx-1 md:mx-4 min-w-0"
      >
        <form onSubmit={handleSearch} className="flex items-center gap-2 min-w-0">
          <div className="flex flex-1 min-w-0 relative">
            <div className="relative flex-1 min-w-0">
              <Input
                type="text"
                placeholder="Search"
                value={searchQuery}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                className="rounded-l-full rounded-r-none border-input bg-background pl-4 pr-8 h-9 md:h-10 focus-visible:ring-1 focus-visible:ring-ring"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchQuery("");
                    setSuggestions([]);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-muted text-muted-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <Button
              type="submit"
              variant="secondary"
              aria-label="Search"
              className="rounded-r-full rounded-l-none px-4 md:px-5 h-9 md:h-10 border border-l-0 border-input bg-secondary hover:bg-accent text-foreground"
            >
              <Search className="w-4 h-4 md:w-5 md:h-5" />
            </Button>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="icon"
            aria-label="Search with your voice"
            onClick={handleVoiceSearch}
            className={`rounded-full shrink-0 hidden sm:inline-flex ${
              isListening
                ? "bg-red-600 text-white hover:bg-red-700 animate-pulse"
                : ""
            }`}
          >
            {isListening ? (
              <MicOff className="w-4 h-4" />
            ) : (
              <Mic className="w-4 h-4" />
            )}
          </Button>
        </form>

        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute left-0 right-0 sm:right-12 top-11 z-50 bg-popover border border-border rounded-xl shadow-lg py-1.5 overflow-hidden">
            {suggestions.map((s) => (
              <button
                key={s._id}
                type="button"
                onClick={() => handleSelectSuggestion(s.title)}
                className="w-full px-4 py-2 text-left text-sm flex items-center gap-3 hover:bg-secondary transition-colors"
              >
                <Search className="w-4 h-4 text-muted-foreground shrink-0" />
                <span className="truncate font-medium">{s.title}</span>
                <span className="text-xs text-muted-foreground ml-auto shrink-0 hidden sm:inline">
                  {s.channel}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-1 md:gap-2 shrink-0">
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full"
          aria-label="Toggle theme"
          onClick={toggleTheme}
        >
          {resolvedTheme === "dark" ? (
            <Sun className="w-5 h-5" />
          ) : (
            <Moon className="w-5 h-5" />
          )}
        </Button>

        {user ? (
          <>
            <Button
              variant="secondary"
              size="sm"
              className="rounded-full gap-1.5 px-3 hidden sm:inline-flex"
              onClick={() => setUploadModalOpen(true)}
            >
              <Plus className="w-4 h-4" />
              <span className="hidden md:inline">Create</span>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full hidden sm:inline-flex"
                  aria-label="Notifications"
                >
                  <Bell className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-72" align="end">
                <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="px-3 py-6 text-center text-sm text-muted-foreground">
                  No new notifications right now.
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-8 w-8 rounded-full p-0 ml-1"
                  aria-label="Account menu"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.image || undefined} alt={user.name} />
                    <AvatarFallback>
                      {user.name?.[0]?.toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-60" align="end" forceMount>
                <div className="flex items-center gap-3 px-2 py-2">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={user.image || undefined} alt={user.name} />
                    <AvatarFallback>
                      {user.name?.[0]?.toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">
                      {user.channelname || user.name}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {user.email}
                    </p>
                  </div>
                </div>
                <DropdownMenuSeparator />
                {user?.channelname ? (
                  <DropdownMenuItem asChild>
                    <Link href={`/channel/${user._id}`}>Your channel</Link>
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem onClick={() => setIsDialogOpen(true)}>
                    Create channel
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => setUploadModalOpen(true)}>
                  Upload video
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/history">History</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/playlists">Playlists</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/liked">Liked videos</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/watch-later">Watch later</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={toggleTheme}>
                  Appearance: {resolvedTheme === "dark" ? "Dark" : "Light"}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={logout}>Sign out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        ) : (
          <Button
            variant="outline"
            size="sm"
            className="rounded-full gap-1.5 text-blue-600 dark:text-blue-400 border-border hover:bg-blue-500/10 hover:text-blue-600 dark:hover:text-blue-400"
            onClick={() => setAuthModalOpen(true)}
          >
            <User className="w-4 h-4" />
            <span>Sign in</span>
          </Button>
        )}
      </div>

      <Channeldialogue
        isopen={isDialogOpen}
        onclose={() => setIsDialogOpen(false)}
        mode="create"
      />
    </header>
  );
};

export default Header;
