"use client";

import { useEffect, useState } from "react";
import { useBookingStore } from "@/store/useBookingStore";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { CheckCircle2, Ticket, MapPin, Calendar, Clock, Loader2 } from "lucide-react";
import { format, parseISO } from "date-fns";
import { Movie, Showtime } from "@/lib/types";

export default function ConfirmationPage() {
  const { showtimeId, selectedSeatIds, clearBookingData } = useBookingStore();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // We need to fetch movie and showtime info for display using the showtimeId
  const [movie, setMovie] = useState<Movie | null>(null);
  const [showtime, setShowtime] = useState<Showtime | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [successBookingId, setSuccessBookingId] = useState<string | null>(null);

  useEffect(() => {
    if (!showtimeId || selectedSeatIds.length === 0) {
      router.push("/movies");
      return;
    }

    const fetchDetails = async () => {
      try {
        // We fetch all movies to find the one with this showtime
        const res = await fetch("/api/movies");
        if (res.ok) {
          const data = await res.json();
          const movies: Movie[] = data.movies;
          
          let foundMovie = null;
          let foundShowtime = null;
          
          for (const m of movies) {
            const st = m.showtimes.find(s => s.id === showtimeId);
            if (st) {
              foundMovie = m;
              foundShowtime = st;
              break;
            }
          }

          if (foundMovie && foundShowtime) {
            setMovie(foundMovie);
            setShowtime(foundShowtime);
          } else {
            router.push("/movies");
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDetails();
  }, [showtimeId, selectedSeatIds, router]);

  const handleConfirm = async () => {
    if (!movie || !showtime) return;
    
    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          movieId: movie.id,
          showtimeId: showtime.id,
          seatIds: selectedSeatIds
        })
      });

      if (res.ok) {
        const data = await res.json();
        setSuccessBookingId(data.booking.id);
        clearBookingData();
      } else {
        const data = await res.json();
        setError(data.error || "Failed to confirm booking.");
      }
    } catch (err) {
      setError("An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    clearBookingData();
    router.back();
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (successBookingId) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center bg-background px-4">
        <div className="w-full max-w-md text-center space-y-6">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
            <CheckCircle2 className="h-10 w-10 text-emerald-600" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Booking Confirmed!</h1>
          <p className="text-muted-foreground">
            Your tickets for <strong className="text-foreground">{movie?.title}</strong> have been successfully booked.
          </p>
          <div className="bg-card border border-border rounded-xl p-4 text-sm font-mono text-muted-foreground">
            Booking ID: {successBookingId}
          </div>
          <Button className="w-full" onClick={() => router.push("/bookings/my")}>
            View My Bookings
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-foreground mb-8 text-center">Confirm Your Booking</h1>
      
      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row gap-6 mb-8">
            <div className="h-32 w-24 bg-muted rounded-lg shrink-0 border border-border flex items-center justify-center">
              <FilmIcon className="h-8 w-8 text-muted-foreground/50" />
            </div>
            <div className="flex flex-col justify-center">
              <h2 className="text-2xl font-bold text-foreground mb-2">{movie?.title}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6 text-sm text-muted-foreground">
                <span className="flex items-center gap-2"><Calendar className="h-4 w-4" /> {showtime ? format(parseISO(showtime.date), "MMM d, yyyy") : ""}</span>
                <span className="flex items-center gap-2"><Clock className="h-4 w-4" /> {showtime?.time}</span>
                <span className="flex items-center gap-2"><MapPin className="h-4 w-4" /> {showtime?.studioId.replace('-', ' ').toUpperCase()}</span>
                <span className="flex items-center gap-2"><Ticket className="h-4 w-4" /> {selectedSeatIds.length} Tickets</span>
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-6 mb-8">
            <h3 className="font-semibold text-foreground mb-4">Selected Seats</h3>
            <div className="flex flex-wrap gap-2">
              {selectedSeatIds.sort().map(id => (
                <span key={id} className="bg-primary/10 text-primary px-3 py-1.5 rounded-md text-sm font-bold border border-primary/20">
                  {id}
                </span>
              ))}
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm font-medium">
              {error}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 mt-8 pt-6 border-t border-border">
            <Button variant="outline" className="flex-1" onClick={handleCancel} disabled={isSubmitting}>
              Cancel Booking
            </Button>
            <Button className="flex-1" onClick={handleConfirm} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Confirm & Pay
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function FilmIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M7 3v18" />
      <path d="M3 7.5h4" />
      <path d="M3 12h18" />
      <path d="M3 16.5h4" />
      <path d="M17 3v18" />
      <path d="M17 7.5h4" />
      <path d="M17 16.5h4" />
    </svg>
  );
}
