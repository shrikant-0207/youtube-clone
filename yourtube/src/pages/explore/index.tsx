import React, { useState } from "react";
import Head from "next/head";
import { Flame } from "lucide-react";
import CategoryTabs from "@/components/category-tabs";
import Videogrid from "@/components/Videogrid";

export default function ExplorePage() {
  const [activeCategory, setActiveCategory] = useState("All");

  return (
    <>
      <Head>
        <title>Explore - YourTube</title>
      </Head>
      <main className="p-4 md:p-6 min-w-0">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center text-white shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Explore</h1>
            <p className="text-xs text-muted-foreground">
              Trending videos ranked by views
            </p>
          </div>
        </div>
        <CategoryTabs
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
        />
        <Videogrid category={activeCategory} sort="views" />
      </main>
    </>
  );
}
