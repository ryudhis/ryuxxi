import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("session_user_id")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const userBookings = db.bookings.filter((b) => b.userId === userId);

    // Enrich with movie and showtime data
    const enrichedBookings = userBookings.map(booking => {
      const movie = db.movies.find(m => m.id === booking.movieId);
      const showtime = movie?.showtimes.find(s => s.id === booking.showtimeId);
      
      return {
        ...booking,
        movieTitle: movie?.title || "Unknown Movie",
        moviePoster: movie?.posterPlaceholder,
        showDate: showtime?.date || "Unknown Date",
        showTime: showtime?.time || "Unknown Time",
        studioId: showtime?.studioId || "Unknown Studio"
      };
    });

    return NextResponse.json({ bookings: enrichedBookings });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
