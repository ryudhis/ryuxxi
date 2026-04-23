"use client";

import { useEffect, useState } from "react";
import { Movie } from "@/lib/types";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Clock, Calendar, MapPin, ArrowLeft, Loader2, Info } from "lucide-react";
import Link from "next/link";
import { format, parseISO } from "date-fns";

export default function MovieDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        const res = await fetch(`/api/movies/${params.id}`);
        if (res.ok) {
          const data = await res.json();
          setMovie(data.movie);
        }
      } catch (error) {
        console.error("Failed to fetch movie details", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (params.id) fetchMovie();
  }, [params.id]);

  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center text-center px-4">
        <h1 className="text-2xl font-bold text-foreground">Movie not found</h1>
        <p className="mt-2 text-muted-foreground">The movie you are looking for does not exist or has been removed.</p>
        <Button className="mt-6" onClick={() => router.push("/movies")}>Back to Movies</Button>
      </div>
    );
  }

  // Group showtimes by date
  const showtimesByDate = movie.showtimes.reduce((acc, showtime) => {
    if (!acc[showtime.date]) {
      acc[showtime.date] = [];
    }
    acc[showtime.date].push(showtime);
    return acc;
  }, {} as Record<string, typeof movie.showtimes>);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/movies" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground mb-8 transition-colors">
        <ArrowLeft className="h-4 w-4" />
        Back to Movies
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column - Poster */}
        <div className="lg:col-span-4">
          <div className="aspect-[2/3] w-full rounded-2xl bg-muted overflow-hidden relative shadow-lg border border-border">
            <div className="absolute inset-0 bg-primary/10 flex flex-col items-center justify-center p-8 text-center">
              <h1 className="text-4xl font-bold text-primary/40 leading-tight">{movie.title}</h1>
            </div>
          </div>
        </div>

        {/* Right Column - Details & Showtimes */}
        <div className="lg:col-span-8 flex flex-col">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center rounded-full bg-accent px-3 py-1 text-sm font-semibold text-accent-foreground">
              {movie.genre}
            </span>
            <span className="inline-flex items-center rounded-full bg-muted px-3 py-1 text-sm font-medium text-muted-foreground border border-border">
              {movie.rating}
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground ml-auto">
              <Clock className="h-4 w-4" />
              {movie.duration} minutes
            </span>
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-foreground mb-6">{movie.title}</h1>
          
          <div className="prose prose-sm sm:prose-base text-muted-foreground mb-10 max-w-none">
            <h3 className="text-lg font-semibold text-foreground mb-2 flex items-center gap-2">
              <Info className="h-5 w-5" />
              Synopsis
            </h3>
            <p className="leading-relaxed">{movie.synopsis}</p>
          </div>

          <div className="mt-auto border-t border-border pt-8">
            <h2 className="text-2xl font-bold text-foreground mb-6">Select Showtime</h2>
            
            {Object.entries(showtimesByDate).length > 0 ? (
              <div className="space-y-8">
                {Object.entries(showtimesByDate)
                  .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
                  .map(([date, times]) => (
                  <div key={date} className="bg-card rounded-xl border border-border p-5 shadow-sm">
                    <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-primary" />
                      {format(parseISO(date), "EEEE, MMMM d, yyyy")}
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {times
                        .sort((a, b) => a.time.localeCompare(b.time))
                        .map((showtime) => (
                        <Link 
                          key={showtime.id} 
                          href={`/movies/${movie.id}/seat-selection/${showtime.id}`}
                          className="group relative flex flex-col items-center justify-center rounded-lg border border-border bg-background p-4 transition-all hover:border-primary hover:bg-primary/5 hover:shadow-sm"
                        >
                          <span className="text-xl font-bold text-foreground group-hover:text-primary transition-colors mb-1">{showtime.time}</span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1 font-medium">
                            <MapPin className="h-3 w-3" />
                            {showtime.studioId.replace('-', ' ').toUpperCase()}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground bg-muted p-4 rounded-lg text-center font-medium">No showtimes available for this movie.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
