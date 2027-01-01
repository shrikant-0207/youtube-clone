import React, { createContext, useContext, useState, useCallback } from "react";

interface UIContextType {
  isSidebarExpanded: boolean;
  setSidebarExpanded: (expanded: boolean) => void;
  toggleSidebar: () => void;
  isMobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  isUploadModalOpen: boolean;
  setUploadModalOpen: (open: boolean) => void;
  isAuthModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  subscriptionsVersion: number;
  refreshSubscriptions: () => void;
  videosVersion: number;
  refreshVideos: () => void;
}

const UIContext = createContext<UIContextType>({
  isSidebarExpanded: true,
  setSidebarExpanded: () => {},
  toggleSidebar: () => {},
  isMobileMenuOpen: false,
  setMobileMenuOpen: () => {},
  isUploadModalOpen: false,
  setUploadModalOpen: () => {},
  isAuthModalOpen: false,
  setAuthModalOpen: () => {},
  subscriptionsVersion: 0,
  refreshSubscriptions: () => {},
  videosVersion: 0,
  refreshVideos: () => {},
});

export const UIProvider = ({ children }: { children: React.ReactNode }) => {
  const [isSidebarExpanded, setSidebarExpanded] = useState(true);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isUploadModalOpen, setUploadModalOpen] = useState(false);
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);
  const [subscriptionsVersion, setSubscriptionsVersion] = useState(0);
  const [videosVersion, setVideosVersion] = useState(0);

  const toggleSidebar = useCallback(() => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setMobileMenuOpen((prev) => !prev);
    } else {
      setSidebarExpanded((prev) => !prev);
    }
  }, []);

  const refreshSubscriptions = useCallback(() => {
    setSubscriptionsVersion((v) => v + 1);
  }, []);

  const refreshVideos = useCallback(() => {
    setVideosVersion((v) => v + 1);
  }, []);

  return (
    <UIContext.Provider
      value={{
        isSidebarExpanded,
        setSidebarExpanded,
        toggleSidebar,
        isMobileMenuOpen,
        setMobileMenuOpen,
        isUploadModalOpen,
        setUploadModalOpen,
        isAuthModalOpen,
        setAuthModalOpen,
        subscriptionsVersion,
        refreshSubscriptions,
        videosVersion,
        refreshVideos,
      }}
    >
      {children}
    </UIContext.Provider>
  );
};

export const useUI = () => useContext(UIContext);
