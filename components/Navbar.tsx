"use client";

import { useAuthStore } from "@/store/useAuthStore";
import Link from "next/link";
import { Button } from "./ui/Button";
import { LogOut, Film, Ticket } from "lucide-react";
import { useRouter } from "next/navigation";

export function Navbar() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  if (!user) return null;

  return (
    <nav className="border-b border-border bg-background px-4 py-3 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        <Link href="/movies" className="flex items-center gap-2 text-primary hover:opacity-80 transition-opacity">
          <Film className="h-6 w-6" />
          <span className="text-xl font-semibold tracking-tight text-foreground">CinemaBooking</span>
        </Link>
        <div className="flex items-center gap-4 sm:gap-6">
          <Link href="/bookings/my" className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            <Ticket className="h-4 w-4" />
            <span className="hidden sm:inline">My Bookings</span>
          </Link>
          <div className="flex items-center gap-3 border-l border-border pl-4 sm:pl-6">
            <span className="text-sm font-medium text-foreground">Hi, {user.name.split(" ")[0]}</span>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2 text-muted-foreground hover:text-destructive">
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
