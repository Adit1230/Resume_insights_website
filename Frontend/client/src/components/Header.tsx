import { Button } from '@/components/ui/button';
import { Moon, Sun, FileText } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Link } from "wouter";

interface HeaderProps {
  onThemeToggle?: () => void;
  isDarkMode?: boolean;
  onHomeClick?: () => void;
}

export default function Header({ onThemeToggle, isDarkMode = false, onHomeClick }: HeaderProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  const handleHomeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onHomeClick?.();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo and Brand */}
          <a href="/" onClick={handleHomeClick} className="flex items-center gap-3 cursor-pointer">
            <div className="p-2 bg-primary/10 rounded-lg">
              <FileText className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold" data-testid="text-brand-name">
                Resume Insights
              </h1>
              <p className="text-xs text-muted-foreground hidden sm:block">
                AI-Powered Resume Analysis
              </p>
            </div>
          </a>

          {/* Right side controls */}
          <div className="flex items-center gap-4">
            {/* Navigation Links */}
            <nav className="hidden md:flex items-center gap-6">
              <a href="/" onClick={handleHomeClick} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                Home
              </a>
              <a 
                href="/#features" 
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-features"
              >
                Features
              </a>
              <Link href="/how-it-works">
                <a className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                  How It Works
                </a>
              </Link>
            </nav>

            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={onThemeToggle}
              data-testid="button-theme-toggle"
              className="hover-elevate"
            >
              {isDarkMode ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
