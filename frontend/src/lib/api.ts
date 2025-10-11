import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || "http://localhost:3000/api/v1",
  headers: { "Content-Type": "application/json" }
});

export interface RidePayload {
  pickup: string;
  dropoff: string;
  note?: string;
  price: number;
}

export interface OfferPayload {
  rideId: string;
  amount: number;
  message?: string;
}

export const createRide = (payload: RidePayload) => api.post("/rides", payload);
export const createOffer = (payload: OfferPayload) => api.post("/offers", payload);
