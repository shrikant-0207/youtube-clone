import Head from "next/head";
import Link from "next/link";
import { Film } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <>
      <Head>
        <title>404 - Page not found - YourTube</title>
      </Head>
      <main className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <Film className="w-16 h-16 text-muted-foreground mb-4" />
        <h1 className="text-3xl font-bold mb-2">404</h1>
        <p className="text-muted-foreground mb-6 max-w-md">
          This page isn&apos;t available. Try searching for something else or return home.
        </p>
        <Link href="/">
          <Button className="rounded-full">Back to Home</Button>
        </Link>
      </main>
    </>
  );
}
