import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { validateGapRule } from "@/lib/gapRule";
import { calculatePricing } from "@/lib/pricing";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("session_user_id")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { movieId, showtimeId, seatIds } = await request.json();

    if (!movieId || !showtimeId || !seatIds || !Array.isArray(seatIds) || seatIds.length === 0) {
      return NextResponse.json({ error: "Invalid booking data" }, { status: 400 });
    }

    const movie = db.movies.find((m) => m.id === movieId);
    if (!movie) return NextResponse.json({ error: "Movie not found" }, { status: 404 });

    const showtime = movie.showtimes.find((s) => s.id === showtimeId);
    if (!showtime) return NextResponse.json({ error: "Showtime not found" }, { status: 404 });

    const studio = db.studios[showtime.studioId];
    if (!studio) return NextResponse.json({ error: "Studio not found" }, { status: 404 });

    // Validate availability
    const selectedSeats = studio.seats.filter((s) => seatIds.includes(s.id));
    if (selectedSeats.length !== seatIds.length) {
      return NextResponse.json({ error: "Some seats are invalid" }, { status: 400 });
    }

    const alreadyBooked = selectedSeats.some((s) => s.status === "booked");
    if (alreadyBooked) {
      return NextResponse.json({ error: "One or more seats are already booked" }, { status: 400 });
    }

    // Validate Gap Rule
    const gapValidation = validateGapRule(studio.seats, seatIds);
    if (!gapValidation.isValid) {
      return NextResponse.json({ error: gapValidation.errorMessage }, { status: 400 });
    }

    // Calculate Final Price
    const pricing = calculatePricing(showtime, selectedSeats);

    // Create booking
    const newBooking = {
      id: `booking-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId,
      movieId,
      showtimeId,
      seats: seatIds,
      totalPrice: pricing.finalTotal,
      createdAt: new Date().toISOString(),
    };

    // Update in-memory state
    db.addBooking(newBooking);
    db.updateSeatStatus(showtime.studioId, seatIds, "booked");

    return NextResponse.json({ booking: newBooking, pricingBreakdown: pricing }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
