import { create } from "zustand";

export interface Offer {
  id: string;
  driverName: string;
  amount: number;
  message?: string;
  eta?: string;
  accepted?: boolean;
}

export interface Ride {
  id: string;
  pickup: string;
  dropoff: string;
  note?: string;
  price: number;
  status: "pending" | "accepted" | "completed";
  driverId?: string;
}

interface RideState {
  ride?: Ride;
  offers: Offer[];
  setRide: (ride: Ride) => void;
  clearRide: () => void;
  addOffer: (offer: Offer) => void;
  removeOffer: (id: string) => void;
  acceptOffer: (id: string) => void;
}

export const useRideStore = create<RideState>((set, get) => ({
  ride: undefined,
  offers: [],
  setRide: (ride) => set({ ride, offers: [] }),
  clearRide: () => set({ ride: undefined, offers: [] }),
  addOffer: (offer) => set({ offers: [offer, ...get().offers] }),
  removeOffer: (id) => set({ offers: get().offers.filter((offer) => offer.id !== id) }),
  acceptOffer: (id) =>
    set((state) => ({
      ride: state.ride ? { ...state.ride, status: "accepted", driverId: id } : state.ride,
      offers: state.offers.map((offer) => ({
        ...offer,
        accepted: offer.id === id
      }))
    }))
}));
