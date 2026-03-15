import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Film, ListVideo, LogIn, LogOut, Search, Settings } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useIsAdmin } from "../hooks/useQueries";

type View = "browse" | "bundle-detail" | "my-bundles" | "management";

interface HeaderProps {
  currentView: View;
  onNavigate: (view: View) => void;
  onSearch: (query: string) => void;
}

export function Header({ currentView, onNavigate, onSearch }: HeaderProps) {
  const [inputValue, setInputValue] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { login, clear, isLoggingIn, isLoginSuccess } = useInternetIdentity();
  const { data: isAdmin } = useIsAdmin();

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      onSearch(inputValue);
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [inputValue, onSearch]);

  const handleSearchChange = (v: string) => {
    setInputValue(v);
    if (currentView !== "browse") onNavigate("browse");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-16 gap-4">
          <button
            type="button"
            onClick={() => onNavigate("browse")}
            className="flex items-center gap-2.5 shrink-0 group"
          >
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
              <Film className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-lg hidden sm:block tracking-tight">
              VIDEO <span className="text-gradient-amber">BUNDELLS</span>
            </span>
          </button>

          <div className="flex-1 max-w-md relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              data-ocid="header.search_input"
              placeholder="Search bundles..."
              value={inputValue}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-9 bg-card border-border focus-visible:ring-primary h-9 text-sm"
            />
          </div>

          <nav className="flex items-center gap-1 ml-auto">
            {isLoginSuccess && (
              <Button
                data-ocid="header.my_bundles_link"
                variant={currentView === "my-bundles" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => onNavigate("my-bundles")}
                className="gap-2 hidden sm:flex"
              >
                <ListVideo className="w-4 h-4" />
                My Bundles
              </Button>
            )}

            {isAdmin && isLoginSuccess && (
              <Button
                data-ocid="header.management_panel_link"
                variant={currentView === "management" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => onNavigate("management")}
                className="gap-2 hidden sm:flex"
              >
                <Settings className="w-4 h-4" />
                Admin
              </Button>
            )}

            {isLoginSuccess ? (
              <Button
                data-ocid="header.login_button"
                variant="outline"
                size="sm"
                onClick={() => clear()}
                className="gap-2 border-border"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Sign Out</span>
              </Button>
            ) : (
              <Button
                data-ocid="header.login_button"
                size="sm"
                onClick={() => login()}
                disabled={isLoggingIn}
                className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <LogIn className="w-4 h-4" />
                <span className="hidden sm:inline">
                  {isLoggingIn ? "Signing in..." : "Sign In"}
                </span>
              </Button>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
