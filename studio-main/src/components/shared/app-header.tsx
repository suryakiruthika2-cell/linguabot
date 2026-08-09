
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { languages } from "@/lib/languages";
import { Book } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type AppHeaderProps = {
  language: string;
  setLanguage: (language: string) => void;
  showLanguageSelector?: boolean;
  title?: string;
  titleIcon?: React.ReactNode;
};

export function AppHeader({
  language,
  setLanguage,
  showLanguageSelector = false,
  title,
  titleIcon,
}: AppHeaderProps) {

  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const authStatus = sessionStorage.getItem("authenticated");
    if (authStatus === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  const handleNoticeBoardClick = (e: React.MouseEvent) => {
    if (!isAuthenticated) {
      e.preventDefault();
      router.push('/login');
    }
  };


  return (
    <header className="bg-card border-b z-10 p-4">
      <div className="container mx-auto flex items-center justify-between">
        <div className="flex items-center gap-4">
            {title ? (
                 <h1 className="text-xl font-bold font-headline flex items-center gap-2">
                    {titleIcon}
                    {title}
                </h1>
            ) : (
                <>
                    <Button asChild variant="ghost">
                        <Link href="/">LINGUA WORLD</Link>
                    </Button>
                    <Button asChild variant="ghost">
                        <Link href="/notice-board" onClick={handleNoticeBoardClick}>Notice Board</Link>
                    </Button>
                </>
            )}
        </div>
        <div className="flex items-center gap-4">
          {showLanguageSelector && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground hidden sm:inline">
                Translate to:
              </span>
              <Combobox
                options={languages}
                value={language}
                onChange={setLanguage}
                placeholder="Select a language"
                searchPlaceholder="Search languages..."
                emptyPlaceholder="No language found."
              />
            </div>
          )}
           <Button asChild variant="outline">
                <Link href="/chat">Back to Chat</Link>
            </Button>
        </div>
      </div>
    </header>
  );
}
