import fs from "fs";
import path from "path";
import { User, Movie, Studio, Booking } from "./types";

interface DbState {
  users: User[];
  movies: Movie[];
  studios: Record<string, Studio>;
  bookings: Booking[];
  initialized: boolean;
}

declare global {
  // eslint-disable-next-line no-var
  var __dbState: DbState | undefined;
}

const getDb = (): DbState => {
  if (!global.__dbState) {
    global.__dbState = {
      users: [],
      movies: [],
      studios: {},
      bookings: [],
      initialized: false,
    };
  }

  if (!global.__dbState.initialized) {
    try {
      const usersPath = path.join(process.cwd(), "dummy", "users.json");
      const moviesPath = path.join(process.cwd(), "dummy", "movies.json");
      const seatsPath = path.join(process.cwd(), "dummy", "seats.json");

      global.__dbState.users = JSON.parse(fs.readFileSync(usersPath, "utf-8"));
      global.__dbState.movies = JSON.parse(fs.readFileSync(moviesPath, "utf-8"));
      global.__dbState.studios = JSON.parse(fs.readFileSync(seatsPath, "utf-8"));
      global.__dbState.bookings = []; // Start with no bookings
      global.__dbState.initialized = true;
    } catch (e) {
      console.error("Failed to load dummy data", e);
    }
  }

  return global.__dbState;
};

export const db = {
  get users() {
    return getDb().users;
  },
  get movies() {
    return getDb().movies;
  },
  get studios() {
    // Return a deep clone to prevent accidental mutations by readers
    return JSON.parse(JSON.stringify(getDb().studios)) as Record<string, Studio>;
  },
  get bookings() {
    return getDb().bookings;
  },
  addBooking(booking: Booking) {
    getDb().bookings.push(booking);
  },
  removeBooking(id: string) {
    const state = getDb();
    state.bookings = state.bookings.filter((b) => b.id !== id);
  },
  updateSeatStatus(studioId: string, seatIds: string[], status: "available" | "booked") {
    const state = getDb();
    const studio = state.studios[studioId];
    if (studio) {
      studio.seats.forEach((seat) => {
        if (seatIds.includes(seat.id)) {
          seat.status = status;
        }
      });
    }
  }
};
