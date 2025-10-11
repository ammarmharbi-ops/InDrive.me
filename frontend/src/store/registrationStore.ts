import { create } from "zustand";

export interface DriverRegistrationData {
  name: string;
  phone: string;
  city: string;
  idCard?: File;
  drivingLicense?: File;
  carDocs?: File;
}

interface DriverRegistrationState {
  data: DriverRegistrationData;
  update: (fields: Partial<DriverRegistrationData>) => void;
  reset: () => void;
}

const initialState: DriverRegistrationData = {
  name: "",
  phone: "",
  city: ""
};

export const useDriverRegistrationStore = create<DriverRegistrationState>((set) => ({
  data: initialState,
  update: (fields) =>
    set((state) => ({
      data: { ...state.data, ...fields }
    })),
  reset: () => set({ data: initialState })
}));
