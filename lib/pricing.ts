import { Seat, Showtime, PricingBreakdown } from "./types";
import { getDay, parseISO, isWithinInterval, set } from "date-fns";

export function calculatePricing(showtime: Showtime, seats: Seat[]): PricingBreakdown {
  const basePrice = showtime.basePrice;
  const numSeats = seats.length;

  if (numSeats === 0) {
    return {
      basePrice,
      zoneModifier: 0,
      weekendModifier: 0,
      primeTimeModifier: 0,
      groupDiscount: 0,
      finalPricePerSeat: 0,
      totalBeforeDiscount: 0,
      totalDiscountAmount: 0,
      finalTotal: 0,
    };
  }

  // 1. Seat Zone modifier (we assume all selected seats are in same general zone pricing,
  // or we compute per seat. The PRD says "Calculate final price sequentially using these factors".
  // Wait, if users select seats from different zones, the total should sum each seat's individual price.
  // The PRD doesn't strictly say it must be identical, but normally tickets vary per seat.
  // Let's compute a total across all seats by iterating them.
  
  let totalBeforeDiscount = 0;

  // Modifiers tracking for breakdown (taking the first seat's modifier if mixed, or just returning a generic breakdown)
  // Actually, let's keep track of total modifiers.
  
  // Date Modifiers
  const showDate = parseISO(showtime.date);
  const dayOfWeek = getDay(showDate);
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6; // Sunday(0), Saturday(6)
  const weekendModifier = isWeekend ? 0.20 : 0;

  // Time Modifiers
  const [hours, minutes] = showtime.time.split(":").map(Number);
  const isPrimeTime = hours >= 17 && (hours < 21 || (hours === 21 && minutes === 0)); // 17:00 - 21:00
  const primeTimeModifier = isPrimeTime ? 0.15 : 0;

  seats.forEach(seat => {
    let zoneModifier = 0;
    if (seat.row === "A" || seat.row === "B") {
      zoneModifier = 0.30;
    } else if (seat.row === "G" || seat.row === "H") {
      zoneModifier = -0.20;
    } // C-F is 0

    // Step 1: Base + Zone
    let seatPrice = basePrice * (1 + zoneModifier);
    
    // Step 2: Weekend
    seatPrice = seatPrice * (1 + weekendModifier);
    
    // Step 3: Prime Time
    seatPrice = seatPrice * (1 + primeTimeModifier);

    totalBeforeDiscount += seatPrice;
  });

  // Group Discount
  const groupDiscountModifier = numSeats >= 4 ? 0.10 : 0;
  const totalDiscountAmount = totalBeforeDiscount * groupDiscountModifier;
  const finalTotal = totalBeforeDiscount - totalDiscountAmount;

  // For a generic breakdown of the first seat to show in UI per seat logic
  // If multiple seats, the UI will see the total anyway.
  let exampleZoneModifier = 0;
  if (seats.length > 0) {
    const seat = seats[0];
    if (seat.row === "A" || seat.row === "B") exampleZoneModifier = 0.30;
    else if (seat.row === "G" || seat.row === "H") exampleZoneModifier = -0.20;
  }

  let finalPricePerSeat = 0;
  if (seats.length > 0) {
    let seatPrice = basePrice * (1 + exampleZoneModifier);
    seatPrice = seatPrice * (1 + weekendModifier);
    seatPrice = seatPrice * (1 + primeTimeModifier);
    finalPricePerSeat = seatPrice;
  }

  return {
    basePrice,
    zoneModifier: exampleZoneModifier,
    weekendModifier,
    primeTimeModifier,
    groupDiscount: groupDiscountModifier,
    finalPricePerSeat,
    totalBeforeDiscount,
    totalDiscountAmount,
    finalTotal
  };
}
