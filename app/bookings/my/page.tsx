"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Loader2, Ticket, Calendar, Clock, MapPin, Trash2, AlertCircle } from "lucide-react";
import { format, parseISO } from "date-fns";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface BookingInfo {
  id: string;
  movieId: string;
  movieTitle: string;
  showDate: string;
  showTime: string;
  studioId: string;
  seats: string[];
  totalPrice: number;
}

export default function MyBookingsPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<BookingInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const fetchBookings = async () => {
    try {
      const res = await fetch("/api/bookings/my");
      if (res.ok) {
        const data = await res.json();
        setBookings(data.bookings);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (id: string) => {
    if (!confirm("Are you sure you want to cancel this booking? This action cannot be undone.")) return;
    
    setCancellingId(id);
    try {
      const res = await fetch(`/api/bookings/${id}`, { method: "DELETE" });
      if (res.ok) {
        setBookings(prev => prev.filter(b => b.id !== id));
      } else {
        alert("Failed to cancel booking.");
      }
    } catch (err) {
      alert("An error occurred while cancelling.");
    } finally {
      setCancellingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">My Bookings</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage your active movie tickets.</p>
        </div>
      </div>

      {bookings.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {bookings.map((booking) => (
            <div key={booking.id} className="bg-card rounded-xl border border-border shadow-sm flex flex-col overflow-hidden transition-all hover:shadow-md">
              <div className="p-5 flex flex-col gap-4 flex-1">
                <div className="flex justify-between items-start gap-4">
                  <h3 className="font-bold text-lg text-foreground line-clamp-1">{booking.movieTitle}</h3>
                  <span className="shrink-0 bg-primary/10 text-primary px-2.5 py-1 rounded-md text-xs font-bold font-mono">
                    {booking.id.split('-')[1] || booking.id.slice(0, 8)}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 shrink-0" />
                    <span className="truncate">{booking.showDate !== "Unknown Date" ? format(parseISO(booking.showDate), "MMM d, yyyy") : "N/A"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 shrink-0" />
                    <span>{booking.showTime}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 shrink-0" />
                    <span>{booking.studioId.replace('-', ' ').toUpperCase()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Ticket className="h-4 w-4 shrink-0" />
                    <span>{booking.seats.length} Tickets</span>
                  </div>
                </div>

                <div className="mt-auto pt-4 flex flex-wrap gap-1.5">
                  {booking.seats.map(seat => (
                    <span key={seat} className="bg-muted text-muted-foreground px-2 py-0.5 rounded text-xs font-medium border border-border">
                      {seat}
                    </span>
                  ))}
                </div>
              </div>
              
              <div className="bg-muted/50 border-t border-border p-4 flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Total</span>
                  <span className="font-bold text-foreground">Rp {booking.totalPrice.toLocaleString()}</span>
                </div>
                <Button 
                  variant="destructive" 
                  size="sm" 
                  onClick={() => handleCancel(booking.id)}
                  disabled={cancellingId === booking.id}
                  className="gap-2"
                >
                  {cancellingId === booking.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                  Cancel
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-border p-12 text-center bg-card">
          <AlertCircle className="mb-4 h-12 w-12 text-muted-foreground/50" />
          <h3 className="text-lg font-medium text-foreground">No active bookings</h3>
          <p className="mt-1 text-sm text-muted-foreground">You haven't booked any movies yet.</p>
          <Button className="mt-6" onClick={() => router.push("/movies")}>
            Browse Movies
          </Button>
        </div>
      )}
    </div>
  );
}
