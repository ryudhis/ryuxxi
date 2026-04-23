import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("session_user_id")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { id } = await params;
    const booking = db.bookings.find((b) => b.id === id);

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (booking.userId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Find studio ID to release seats
    const movie = db.movies.find((m) => m.id === booking.movieId);
    const showtime = movie?.showtimes.find((s) => s.id === booking.showtimeId);

    if (showtime) {
      // Release seats
      db.updateSeatStatus(showtime.studioId, booking.seats, "available");
    }

    // Delete booking
    db.removeBooking(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
