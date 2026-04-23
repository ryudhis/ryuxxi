import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string; showtimeId: string }> }
) {
  try {
    const { id, showtimeId } = await params;
    const movie = db.movies.find((m) => m.id === id);

    if (!movie) {
      return NextResponse.json({ error: "Movie not found" }, { status: 404 });
    }

    const showtime = movie.showtimes.find((s) => s.id === showtimeId);

    if (!showtime) {
      return NextResponse.json({ error: "Showtime not found" }, { status: 404 });
    }

    const studio = db.studios[showtime.studioId];

    if (!studio) {
      return NextResponse.json({ error: "Studio not found" }, { status: 404 });
    }

    return NextResponse.json({ seats: studio.seats, showtime });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
