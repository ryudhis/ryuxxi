export interface User {
  id: string;
  name: string;
  username: string;
  password?: string;
  email: string;
  phone: string;
  avatarPlaceholder: string;
}

export interface Showtime {
  id: string;
  date: string;
  time: string;
  studioId: string;
  basePrice: number;
}

export interface Movie {
  id: string;
  title: string;
  genre: string;
  duration: number;
  synopsis: string;
  rating: string;
  posterPlaceholder: string;
  showtimes: Showtime[];
}

export interface Seat {
  id: string;
  row: string;
  number: number;
  status: "available" | "booked" | "selected"; // selected is for client-side only
}

export interface Studio {
  rows: number;
  seatsPerRow: number;
  seats: Seat[];
}

export interface Booking {
  id: string;
  userId: string;
  movieId: string;
  showtimeId: string;
  seats: string[];
  totalPrice: number;
  createdAt: string;
}

export interface PricingBreakdown {
  basePrice: number;
  zoneModifier: number; // percentage (-0.2 for -20%, 0.3 for +30%)
  weekendModifier: number; // +0.2 for Saturday/Sunday
  primeTimeModifier: number; // +0.15 for 17:00-21:00
  groupDiscount: number; // -0.1 for 4+ tickets
  finalPricePerSeat: number;
  totalBeforeDiscount: number;
  totalDiscountAmount: number;
  finalTotal: number;
}
