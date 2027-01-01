import Head from "next/head";
import WatchLaterContent from "@/components/WatchLaterContent";

export default function WatchLaterPage() {
  return (
    <>
      <Head>
        <title>Watch later - YourTube</title>
      </Head>
      <main className="p-4 md:p-6 min-w-0">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold mb-6">Watch later</h1>
          <WatchLaterContent />
        </div>
      </main>
    </>
  );
}
