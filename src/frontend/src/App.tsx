import { Toaster } from "@/components/ui/sonner";
import { useCallback, useState } from "react";
import { BrowsePage } from "./components/BrowsePage";
import { BundleDetailPage } from "./components/BundleDetailPage";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { ManagementPanel } from "./components/ManagementPanel";
import { MyBundlesPage } from "./components/MyBundlesPage";
import { OffersModal } from "./components/OffersModal";

type View = "browse" | "bundle-detail" | "my-bundles" | "management";

export default function App() {
  const [view, setView] = useState<View>("browse");
  const [selectedBundleId, setSelectedBundleId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showOffers, setShowOffers] = useState(true);

  const handleNavigate = useCallback((v: View) => {
    setView(v);
    if (v !== "bundle-detail") setSelectedBundleId(null);
    if (v !== "browse") setSearchQuery("");
  }, []);

  const handleSelectBundle = useCallback((id: string) => {
    setSelectedBundleId(id);
    setView("bundle-detail");
  }, []);

  const handleSearch = useCallback((q: string) => {
    setSearchQuery(q);
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header
        currentView={view}
        onNavigate={handleNavigate}
        onSearch={handleSearch}
      />

      <div className="flex-1">
        {view === "browse" && (
          <BrowsePage
            searchQuery={searchQuery}
            onSelectBundle={handleSelectBundle}
          />
        )}

        {view === "bundle-detail" && selectedBundleId && (
          <BundleDetailPage
            bundleId={selectedBundleId}
            onBack={() => handleNavigate("browse")}
          />
        )}

        {view === "my-bundles" && (
          <MyBundlesPage onSelectBundle={handleSelectBundle} />
        )}

        {view === "management" && <ManagementPanel />}
      </div>

      <Footer />
      <Toaster richColors position="bottom-right" />

      {showOffers && <OffersModal onClose={() => setShowOffers(false)} />}
    </div>
  );
}
