"use client";

import { useEffect, useState } from "react";
import { Movie } from "@/lib/types";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Search, Clock, Star, Film } from "lucide-react";
import Link from "next/link";

const GENRES = ["All", "Action", "Drama", "Sci-Fi", "Comedy", "Horror"];

export default function MoviesPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [search, setSearch] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMovies = async () => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams();
        if (search) params.append("q", search);
        if (selectedGenre !== "All") params.append("genre", selectedGenre);

        const res = await fetch(`/api/movies?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setMovies(data.movies);
        }
      } catch (error) {
        console.error("Failed to fetch movies", error);
      } finally {
        setIsLoading(false);
      }
    };

    // debounce search
    const delayDebounceFn = setTimeout(() => {
      fetchMovies();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [search, selectedGenre]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Now Showing</h1>
          <p className="mt-1 text-sm text-muted-foreground">Discover the latest movies and book your tickets.</p>
        </div>
        
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search movies..."
              className="pl-9 sm:w-[250px]"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="h-10 rounded-md border border-border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            value={selectedGenre}
            onChange={(e) => setSelectedGenre(e.target.value)}
          >
            {GENRES.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-[400px] animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : movies.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {movies.map((movie) => (
            <Link key={movie.id} href={`/movies/${movie.id}`} className="group flex flex-col overflow-hidden rounded-xl bg-card border border-border shadow-sm transition-all hover:shadow-md hover:-translate-y-1">
              <div className="relative aspect-[2/3] w-full bg-muted overflow-hidden">
                {/* Fallback poster background using primary color tint since we don't have real images */}
                <div className="absolute inset-0 bg-primary/10 flex items-center justify-center p-6 text-center">
                   <h3 className="text-2xl font-bold text-primary/40 leading-tight">{movie.title}</h3>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="inline-flex items-center rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
                    {movie.genre}
                  </span>
                  <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground border border-border">
                    {movie.rating}
                  </span>
                </div>
                <h3 className="mb-1 text-lg font-bold text-foreground line-clamp-1 group-hover:text-primary transition-colors">{movie.title}</h3>
                <div className="mt-auto flex items-center gap-4 text-sm text-muted-foreground pt-4">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{movie.duration} min</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <span>{movie.showtimes.length} shows</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-dashed border-border p-12 text-center">
          <Film className="mb-4 h-12 w-12 text-muted-foreground/50" />
          <h3 className="text-lg font-medium text-foreground">No movies found</h3>
          <p className="mt-1 text-sm text-muted-foreground">Try adjusting your search or filter to find what you're looking for.</p>
          <Button variant="outline" className="mt-6" onClick={() => { setSearch(""); setSelectedGenre("All"); }}>
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  );
}
