import React from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import SearchResult from "@/components/SearchResult";

const SearchPage = () => {
  const router = useRouter();
  const q = typeof router.query.q === "string" ? router.query.q : "";

  return (
    <>
      <Head>
        <title>{q ? `${q} - Search - YourTube` : "Search - YourTube"}</title>
      </Head>
      <main className="p-4 md:p-6 min-w-0">
        <div className="max-w-5xl mx-auto">
          {q && (
            <h1 className="text-lg font-semibold mb-5">
              Search results for &ldquo;{q}&rdquo;
            </h1>
          )}
          <SearchResult query={q} />
        </div>
      </main>
    </>
  );
};

export default SearchPage;
