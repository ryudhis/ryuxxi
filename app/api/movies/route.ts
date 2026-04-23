import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const genre = searchParams.get("genre");
    const q = searchParams.get("q");

    let movies = db.movies;

    if (genre && genre !== "All") {
      movies = movies.filter(
        (m) => m.genre.toLowerCase() === genre.toLowerCase()
      );
    }

    if (q) {
      movies = movies.filter((m) =>
        m.title.toLowerCase().includes(q.toLowerCase())
      );
    }

    return NextResponse.json({ movies });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
