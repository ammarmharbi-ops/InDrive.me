import { create } from "zustand";

export type DriverStatus = "offline" | "online" | "on_trip";
export type TripStep = "navigate" | "pickup" | "dropoff" | "completed";

interface DriverState {
  status: DriverStatus;
  currentTripStep: TripStep;
  setStatus: (status: DriverStatus) => void;
  advanceStep: () => void;
  reset: () => void;
}

const steps: TripStep[] = ["navigate", "pickup", "dropoff", "completed"];

export const useDriverStore = create<DriverState>((set, get) => ({
  status: "offline",
  currentTripStep: "navigate",
  setStatus: (status) => set({ status }),
  advanceStep: () => {
    const current = get().currentTripStep;
    const index = steps.indexOf(current);
    const next = steps[Math.min(index + 1, steps.length - 1)];
    set({ currentTripStep: next });
    if (next === "completed") {
      set({ status: "offline" });
    }
  },
  reset: () => set({ status: "offline", currentTripStep: "navigate" })
}));
