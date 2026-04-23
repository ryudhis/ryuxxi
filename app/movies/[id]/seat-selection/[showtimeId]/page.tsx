"use client";

import { useEffect, useState, useMemo } from "react";
import { Seat, Showtime, PricingBreakdown } from "@/lib/types";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { ArrowLeft, Loader2, Clock, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { calculatePricing } from "@/lib/pricing";
import { validateGapRule } from "@/lib/gapRule";
import { useBookingStore } from "@/store/useBookingStore";
import { cn } from "@/lib/utils";

export default function SeatSelectionPage() {
  const params = useParams();
  const router = useRouter();
  const { setBookingData, clearBookingData } = useBookingStore();
  
  const [seats, setSeats] = useState<Seat[]>([]);
  const [showtime, setShowtime] = useState<Showtime | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [gapError, setGapError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchSeats = async () => {
      try {
        const res = await fetch(`/api/movies/${params.id}/showtimes/${params.showtimeId}/seats`);
        if (res.ok) {
          const data = await res.json();
          setSeats(data.seats);
          setShowtime(data.showtime);
        } else {
          router.push(`/movies/${params.id}`);
        }
      } catch (error) {
        console.error("Failed to fetch seats", error);
      } finally {
        setIsLoading(false);
      }
    };
    if (params.id && params.showtimeId) fetchSeats();
  }, [params.id, params.showtimeId, router]);

  // Timer logic
  useEffect(() => {
    if (selectedSeatIds.length > 0 && timeLeft === null) {
      setTimeLeft(300); // 5 minutes
    }

    if (timeLeft === null) return;

    if (timeLeft <= 0) {
      alert("Session expired. Your selected seats have been released.");
      setSelectedSeatIds([]);
      setTimeLeft(null);
      clearBookingData();
      router.push(`/movies/${params.id}`);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);

    return () => clearInterval(timer);
  }, [selectedSeatIds.length, timeLeft, router, params.id, clearBookingData]);

  const toggleSeat = (seat: Seat) => {
    if (seat.status === "booked") return;
    
    setSelectedSeatIds((prev) => {
      let newSelection;
      if (prev.includes(seat.id)) {
        newSelection = prev.filter((id) => id !== seat.id);
      } else {
        newSelection = [...prev, seat.id];
      }
      return newSelection;
    });
  };

  // Group seats by row
  const seatsByRow = useMemo(() => {
    const grouped: Record<string, Seat[]> = {};
    seats.forEach((seat) => {
      if (!grouped[seat.row]) grouped[seat.row] = [];
      grouped[seat.row].push(seat);
    });
    // sort rows A-Z
    const sortedKeys = Object.keys(grouped).sort();
    return sortedKeys.map(key => ({
      row: key,
      seats: grouped[key].sort((a, b) => a.number - b.number)
    }));
  }, [seats]);

  // Live Pricing
  const pricing = useMemo(() => {
    if (!showtime || selectedSeatIds.length === 0) return null;
    const selectedSeatsObj = seats.filter(s => selectedSeatIds.includes(s.id));
    return calculatePricing(showtime, selectedSeatsObj);
  }, [showtime, seats, selectedSeatIds]);

  // Gap validation effect
  useEffect(() => {
    if (selectedSeatIds.length > 0) {
      const validation = validateGapRule(seats, selectedSeatIds);
      setGapError(validation.isValid ? null : validation.errorMessage || null);
    } else {
      setGapError(null);
    }
  }, [selectedSeatIds, seats]);

  const handleContinue = () => {
    if (gapError) return;
    if (selectedSeatIds.length === 0) return;
    
    // Validate gap rule one last time strictly
    const validation = validateGapRule(seats, selectedSeatIds);
    if (!validation.isValid) {
      setGapError(validation.errorMessage || "Invalid selection");
      return;
    }

    setBookingData(
      params.showtimeId as string,
      selectedSeatIds,
      Date.now() + (timeLeft || 300) * 1000
    );
    router.push("/booking/confirmation");
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <Link href={`/movies/${params.id}`} className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Back to Showtime
        </Link>
        {timeLeft !== null && (
          <div className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-full font-bold",
            timeLeft < 60 ? "bg-destructive/10 text-destructive animate-pulse" : "bg-primary/10 text-primary"
          )}>
            <Clock className="h-4 w-4" />
            {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, "0")}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column - Seat Map */}
        <div className="lg:col-span-8">
          <div className="bg-card rounded-2xl border border-border p-6 shadow-sm overflow-x-auto">
            <div className="min-w-[600px]">
              {/* Screen */}
              <div className="mb-12">
                <div className="h-2 w-full bg-primary/20 rounded-t-full shadow-[0_20px_50px_rgba(140,122,107,0.3)] mx-auto relative">
                  <div className="absolute top-4 left-1/2 -translate-x-1/2 text-sm font-semibold tracking-widest text-muted-foreground uppercase">Screen</div>
                </div>
              </div>

              {/* Seats Grid */}
              <div className="flex flex-col gap-3">
                {seatsByRow.map((row) => (
                  <div key={row.row} className="flex items-center justify-center gap-3">
                    <div className="w-6 text-center font-bold text-muted-foreground">{row.row}</div>
                    <div className="flex gap-2">
                      {row.seats.map((seat) => {
                        const isSelected = selectedSeatIds.includes(seat.id);
                        return (
                          <button
                            key={seat.id}
                            disabled={seat.status === "booked"}
                            onClick={() => toggleSeat(seat)}
                            className={cn(
                              "h-8 w-8 sm:h-10 sm:w-10 rounded-t-lg rounded-b-sm text-xs font-medium transition-all",
                              seat.status === "booked" 
                                ? "bg-muted text-muted-foreground/30 cursor-not-allowed border border-border/50" 
                                : isSelected
                                  ? "bg-primary text-primary-foreground shadow-md -translate-y-1"
                                  : "bg-background border border-border text-foreground hover:border-primary/50 hover:bg-primary/5"
                            )}
                          >
                            {seat.number}
                          </button>
                        );
                      })}
                    </div>
                    <div className="w-6 text-center font-bold text-muted-foreground">{row.row}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Legend */}
            <div className="mt-10 flex justify-center gap-6 border-t border-border pt-6">
              <div className="flex items-center gap-2">
                <div className="h-5 w-5 rounded-sm border border-border bg-background"></div>
                <span className="text-sm text-muted-foreground">Available</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-5 w-5 rounded-sm bg-primary shadow-sm"></div>
                <span className="text-sm text-muted-foreground">Selected</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-5 w-5 rounded-sm bg-muted border border-border/50"></div>
                <span className="text-sm text-muted-foreground">Booked</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Summary & Pricing */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-card rounded-2xl border border-border p-6 shadow-sm sticky top-6">
            <h2 className="text-xl font-bold text-foreground mb-4 border-b border-border pb-4">Booking Summary</h2>
            
            <div className="space-y-4 mb-6">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Seats selected</span>
                <span className="font-bold">{selectedSeatIds.length}</span>
              </div>
              
              {selectedSeatIds.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {selectedSeatIds.sort().map(id => (
                    <span key={id} className="bg-primary/10 text-primary px-2 py-1 rounded text-sm font-medium border border-primary/20">
                      {id}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {pricing && selectedSeatIds.length > 0 && (
              <div className="space-y-3 border-t border-border pt-4 mb-6 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Base Price</span>
                  <span>Rp {showtime!.basePrice.toLocaleString()}</span>
                </div>
                {pricing.weekendModifier > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Weekend (+20%)</span>
                    <span className="text-amber-600">Applied</span>
                  </div>
                )}
                {pricing.primeTimeModifier > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Prime Time (+15%)</span>
                    <span className="text-amber-600">Applied</span>
                  </div>
                )}
                {pricing.groupDiscount > 0 && (
                  <div className="flex justify-between font-medium text-emerald-600">
                    <span>Group Discount (-10%)</span>
                    <span>- Rp {pricing.totalDiscountAmount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between pt-3 border-t border-border mt-3 text-lg font-bold">
                  <span>Total Final</span>
                  <span>Rp {pricing.finalTotal.toLocaleString()}</span>
                </div>
              </div>
            )}

            {gapError && (
              <div className="mb-6 p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start gap-2 text-destructive text-sm">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                <p>{gapError}</p>
              </div>
            )}

            <Button 
              className="w-full h-12 text-lg" 
              disabled={selectedSeatIds.length === 0 || !!gapError}
              onClick={handleContinue}
            >
              Continue to Payment
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
