import Head from "next/head";
import LikedContent from "@/components/LikedContent";

export default function LikedPage() {
  return (
    <>
      <Head>
        <title>Liked videos - YourTube</title>
      </Head>
      <main className="p-4 md:p-6 min-w-0">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold mb-6">Liked videos</h1>
          <LikedContent />
        </div>
      </main>
    </>
  );
}
