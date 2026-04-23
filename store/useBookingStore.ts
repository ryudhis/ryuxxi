import { create } from "zustand";

interface BookingState {
  showtimeId: string | null;
  selectedSeatIds: string[];
  timerExpiresAt: number | null;
  setBookingData: (showtimeId: string, seatIds: string[], timerExpiresAt: number | null) => void;
  clearBookingData: () => void;
}

export const useBookingStore = create<BookingState>((set) => ({
  showtimeId: null,
  selectedSeatIds: [],
  timerExpiresAt: null,
  setBookingData: (showtimeId, selectedSeatIds, timerExpiresAt) =>
    set({ showtimeId, selectedSeatIds, timerExpiresAt }),
  clearBookingData: () =>
    set({ showtimeId: null, selectedSeatIds: [], timerExpiresAt: null }),
}));
