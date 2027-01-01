import Head from "next/head";
import { ThemeProvider } from "next-themes";
import type { AppProps } from "next/app";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import UploadModal from "@/components/UploadModal";
import AuthModal from "@/components/AuthModal";
import MobileBottomNav from "@/components/MobileBottomNav";
import ErrorBoundary from "@/components/ErrorBoundary";
import { Toaster } from "@/components/ui/sonner";
import { UserProvider } from "@/lib/AuthContext";
import { UIProvider } from "@/lib/UIContext";
import "@/styles/globals.css";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <UserProvider>
        <UIProvider>
          <Head>
            <title>YourTube</title>
            <meta name="viewport" content="width=device-width, initial-scale=1" />
          </Head>
          <div className="font-sans min-h-screen bg-background text-foreground flex flex-col">
            <Header />
            <Toaster position="bottom-left" richColors />
            <AuthModal />
            <UploadModal />
            <div className="flex flex-1 min-w-0">
              <Sidebar />
              <div className="flex-1 min-w-0 pb-16 lg:pb-0">
                <ErrorBoundary>
                  <Component {...pageProps} />
                </ErrorBoundary>
              </div>
            </div>
            <MobileBottomNav />
          </div>
        </UIProvider>
      </UserProvider>
    </ThemeProvider>
  );
}
