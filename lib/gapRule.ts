import { Seat } from "./types";

/**
 * Validates if the selected seats break the "Gap Rule" in the studio.
 * The Gap Rule: Prevent selections that leave exactly one empty seat 
 * trapped between occupied seats (booked or currently selected) in the same row.
 * 
 * @param allSeats All seats in the studio (including their current booked/available status)
 * @param selectedSeatIds The IDs of the seats the user is attempting to book
 * @returns { isValid: boolean, errorMessage?: string }
 */
export function validateGapRule(allSeats: Seat[], selectedSeatIds: string[]): { isValid: boolean; errorMessage?: string } {
  // Group seats by row
  const seatsByRow: Record<string, Seat[]> = {};
  
  allSeats.forEach(seat => {
    if (!seatsByRow[seat.row]) {
      seatsByRow[seat.row] = [];
    }
    seatsByRow[seat.row].push(seat);
  });

  for (const row in seatsByRow) {
    // Sort seats by number
    const rowSeats = seatsByRow[row].sort((a, b) => a.number - b.number);
    
    // Only check rows where the user has selected seats
    const hasSelectedSeatInRow = rowSeats.some(seat => selectedSeatIds.includes(seat.id));
    if (!hasSelectedSeatInRow) {
      continue;
    }
    
    // Create an array representing the final state of the row if this selection goes through
    // true = occupied (booked or selected), false = available
    const occupiedState = rowSeats.map(seat => {
      return seat.status === "booked" || selectedSeatIds.includes(seat.id);
    });

    // Check for gaps of exactly 1 seat
    // A gap of 1 seat is defined as: Occupied - Empty - Occupied
    // We also need to check the edges: 
    // Edge - Empty - Occupied (meaning seat 1 is empty, seat 2 is occupied)
    // Occupied - Empty - Edge (meaning seat N-1 is occupied, seat N is empty)
    
    for (let i = 0; i < occupiedState.length; i++) {
      const isCurrentEmpty = !occupiedState[i];
      if (isCurrentEmpty) {
        // Determine what is to the left and right
        const leftOccupied = i === 0 ? true : occupiedState[i - 1];
        const rightOccupied = i === occupiedState.length - 1 ? true : occupiedState[i + 1];

        if (leftOccupied && rightOccupied) {
          // It's a gap of exactly one!
          // Check if this gap was pre-existing (both left and right were already occupied before this selection)
          const leftWasBooked = i === 0 ? true : rowSeats[i - 1].status === "booked";
          const rightWasBooked = i === occupiedState.length - 1 ? true : rowSeats[i + 1].status === "booked";
          
          if (leftWasBooked && rightWasBooked) {
            // This gap existed before the current selection, ignore it
            continue;
          }

          const trappedSeat = rowSeats[i];
          return {
            isValid: false,
            errorMessage: `Selection leaves a single empty seat (${trappedSeat.id}) in row ${row}. Please select another seat to avoid leaving a 1-seat gap.`,
          };
        }
      }
    }
  }

  return { isValid: true };
}
