import React, { useState } from "react";
import Head from "next/head";
import CategoryTabs from "@/components/category-tabs";
import Videogrid from "@/components/Videogrid";

export default function Home() {
  const [activeCategory, setActiveCategory] = useState("All");

  return (
    <>
      <Head>
        <title>YourTube</title>
      </Head>
      <main className="p-4 md:p-6 min-w-0">
        <CategoryTabs
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
        />
        <Videogrid category={activeCategory} sort="newest" />
      </main>
    </>
  );
}
