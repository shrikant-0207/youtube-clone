import Head from "next/head";
import HistoryContent from "@/components/HistoryContent";

export default function HistoryPage() {
  return (
    <>
      <Head>
        <title>Watch history - YourTube</title>
      </Head>
      <main className="p-4 md:p-6 min-w-0">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold mb-6">Watch history</h1>
          <HistoryContent />
        </div>
      </main>
    </>
  );
}
