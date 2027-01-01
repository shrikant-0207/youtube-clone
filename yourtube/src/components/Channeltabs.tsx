import React from "react";

const tabs = [
  { id: "home", label: "Home" },
  { id: "videos", label: "Videos" },
  { id: "about", label: "About" },
];

interface ChanneltabsProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const Channeltabs = ({ activeTab, onTabChange }: ChanneltabsProps) => {
  return (
    <div className="border-b border-border px-4">
      <div className="flex gap-6 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`px-1 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? "border-foreground text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
            onClick={() => onTabChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Channeltabs;
